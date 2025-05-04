import express from 'express';
import request from 'supertest';

// Mock dependencies before importing the router
jest.mock('../src/models/central_db.js', () => ({
  Central: { 
    getUser: jest.fn(), 
    getCol: jest.fn()
  }
}));

jest.mock('../src/models/tickets_db.js', () => ({
  TicketDB: {
    genTicketID: jest.fn(),
    getTicket: jest.fn(),
    changeTicketStatus: jest.fn()
  }
}));

jest.mock('../src/app.js', () => ({
  redisClient: { 
    get: jest.fn(), 
    del: jest.fn(), 
    setEx: jest.fn() 
  }
}));

import { app as ticketApp } from '../src/controllers/ticket_routes.js';
import { Central } from '../src/models/central_db.js';
import { TicketDB } from '../src/models/tickets_db.js';
import { redisClient } from '../src/app.js';
import { admin_type, debugEnum } from '../src/shared.js';

// Setup Express app for testing
const ticketServer = express();
ticketServer.use(express.json());

// Simple middleware to mock session data directly from headers
ticketServer.use((req, res, next) => {
  const sessionHeader = req.headers['x-session-data'];
  if (sessionHeader) {
    try {
      req.session = JSON.parse(sessionHeader);
    } catch (e) {
      console.error('Failed to parse session data:', e);
    }
  }
  next();
});

// Mount the routes
ticketServer.use('/ticket', ticketApp);

// Ticket Route Tests
describe('Ticket Routes', () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mock responses for common operations
    redisClient.get.mockResolvedValue(null);
    redisClient.del.mockResolvedValue(1);
    redisClient.setEx.mockResolvedValue('OK');
  });

  // Test data
  const studentSession = { 
    authenticated: true, 
    userID: 'student1', 
    type: 'student', 
    instID: 'inst1' 
  };
  
  const adminSession = { 
    authenticated: true, 
    userID: 'admin1', 
    type: admin_type, 
    instID: 'inst1' 
  };

  describe('POST /ticket/create-ticket', () => {
    const payload = { 
      title: 'Help Request', 
      body: 'Need assistance with assignment', 
      toID: 'admin1' 
    };

    test('returns 200 when student creates ticket successfully', async () => {
      // Mock Central.getUser for toID
      const fakeTicketCol = { insertOne: jest.fn().mockResolvedValue({ acknowledged: true }) };
      Central.getUser.mockResolvedValue({ 
        message: debugEnum.SUCCESS, 
        instDB: { ticket_col: fakeTicketCol } 
      });
      
      // Mock Central.getCol for updating lists
      const fakeUserCol = { updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }) };
      Central.getCol
        .mockResolvedValueOnce({ col: fakeUserCol })  // for student
        .mockResolvedValueOnce({ col: fakeUserCol }); // for admin
      
      TicketDB.genTicketID.mockReturnValue('ticket1');

      const response = await request(ticketServer)
        .post('/ticket/create-ticket')
        .set('X-Session-Data', JSON.stringify(studentSession))
        .send(payload);

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Ticket created successfully' });
      expect(Central.getUser).toHaveBeenCalledWith('admin1', admin_type, 'inst1');
      expect(TicketDB.genTicketID).toHaveBeenCalledWith('student1', 'admin1');
    });

    test('returns 401 when admin tries to create ticket', async () => {
      const response = await request(ticketServer)
        .post('/ticket/create-ticket')
        .set('X-Session-Data', JSON.stringify(adminSession))
        .send(payload);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'Admins cannot create tickets' });
    });

    test('returns 401 when toID is invalid', async () => {
      Central.getUser.mockResolvedValue({ message: 'FAIL' });
      
      const response = await request(ticketServer)
        .post('/ticket/create-ticket')
        .set('X-Session-Data', JSON.stringify(studentSession))
        .send(payload);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'ToID is not an admin or does not exist' });
    });
  });

  describe('GET /ticket/get-tickets', () => {
    test('returns 200 with active and resolved tickets', async () => {
      const fakeCol = { 
        findOne: jest.fn().mockResolvedValue({ 
          active_tickets: ['ticket1'], 
          resolved_tickets: ['ticket2'] 
        }) 
      };
      
      Central.getCol.mockResolvedValue({ col: fakeCol });
      
      const response = await request(ticketServer)
        .get('/ticket/get-tickets')
        .set('X-Session-Data', JSON.stringify(studentSession));
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ 
        active_tickets: ['ticket1'], 
        resolved_tickets: ['ticket2'] 
      });
      expect(Central.getCol).toHaveBeenCalledWith('inst1', 'student');
      expect(fakeCol.findOne).toHaveBeenCalledWith({ _id: 'student1' });
    });

  });

  describe('POST /ticket/get-ticket-details', () => {
    const payload = { ticketID: 'student1-admin1' };
    const cacheKey = 'ticket:inst1:student1-admin1';

    test('returns 200 with cached ticket', async () => {
      const cachedTicket = { 
        _id: 'student1-admin1', 
        title: 'Help Request', 
        body: 'Need assistance', 
        status: 'Open' 
      };
      
      redisClient.get.mockResolvedValue(JSON.stringify(cachedTicket));
      
      const response = await request(ticketServer)
        .post('/ticket/get-ticket-details')
        .set('X-Session-Data', JSON.stringify(studentSession))
        .send(payload);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ticket: cachedTicket, cached: true });
      expect(redisClient.get).toHaveBeenCalledWith(cacheKey);
      expect(TicketDB.getTicket).not.toHaveBeenCalled();
    });

    test('returns 200 with fresh ticket and sets cache', async () => {
      redisClient.get.mockResolvedValue(null);
      
      const ticketData = { 
        _id: 'student1-admin1', 
        title: 'Help Request', 
        body: 'Need assistance', 
        status: 'Open' 
      };
      
      TicketDB.getTicket.mockResolvedValue(ticketData);
      
      const response = await request(ticketServer)
        .post('/ticket/get-ticket-details')
        .set('X-Session-Data', JSON.stringify(studentSession))
        .send(payload);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ticket: ticketData, cached: false });
      expect(redisClient.get).toHaveBeenCalledWith(cacheKey);
      expect(TicketDB.getTicket).toHaveBeenCalledWith('student1-admin1', 'inst1');
      expect(redisClient.setEx).toHaveBeenCalledWith(
        cacheKey, 
        expect.any(Number), 
        JSON.stringify(ticketData)
      );
    });

    test('returns 401 when ticket not found', async () => {
      redisClient.get.mockResolvedValue(null);
      TicketDB.getTicket.mockResolvedValue(null);
      
      const response = await request(ticketServer)
        .post('/ticket/get-ticket-details')
        .set('X-Session-Data', JSON.stringify(studentSession))
        .send(payload);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'Ticket does not exist' });
    });
  });
});