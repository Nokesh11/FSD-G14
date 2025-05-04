import express from 'express';
import request from 'supertest';

// Mock Central before importing routes
jest.mock('../src/models/central_db.js', () => ({
  Central: { 
    getUser: jest.fn(),
    updateUser: jest.fn()
  }
}));

import { app as calendarApp } from '../src/controllers/calendar_routes.js';
import { Central } from '../src/models/central_db.js';
import { debugEnum } from '../src/shared.js';

// Setup Express app for testing
const calServer = express();
calServer.use(express.json());

// Simple middleware to mock session data directly from headers
calServer.use((req, res, next) => {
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
calServer.use('/calendar', calendarApp);

// Increase test timeout if needed
jest.setTimeout(10000);

// Calendar Route Tests
describe('Calendar Routes', () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const date = '2025-05-05';
  const events = ['E1'];

  describe('POST /calendar/edit-event', () => {
    test('returns 200 when authenticated and update succeeds', async () => {
      // Mock session data
      const mockSession = { 
        authenticated: true, 
        userID: 'u3', 
        type: 'student', 
        instID: 'i3' 
      };
      
      // Mock Central.getUser to return success with updateOne method
      Central.getUser.mockResolvedValue({ 
        message: debugEnum.SUCCESS, 
        col: { 
          updateOne: jest.fn().mockResolvedValue({ result: { ok: 1 }})
        }, 
        user: { tasks: {} } 
      });

      // Make the request with mocked session
      const response = await request(calServer)
        .post('/calendar/edit-event')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ date, events });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: debugEnum.SUCCESS });
      expect(Central.getUser).toHaveBeenCalledWith('u3', 'student', 'i3');
    });

    test('returns 401 when not authenticated', async () => {
      // Make request without session data
      const response = await request(calServer)
        .post('/calendar/edit-event')
        .send({ date, events });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'Unauthorized' });
      expect(Central.getUser).not.toHaveBeenCalled();
    });

    test('returns 401 when getUser fails', async () => {
      // Mock session data
      const mockSession = { 
        authenticated: true, 
        userID: 'u3', 
        type: 'student', 
        instID: 'i3' 
      };
      
      // Mock Central.getUser to return failure
      Central.getUser.mockResolvedValue({ message: 'NO_USER' });

      // Make the request with mocked session
      const response = await request(calServer)
        .post('/calendar/edit-event')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ date, events });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'NO_USER' });
      expect(Central.getUser).toHaveBeenCalledWith('u3', 'student', 'i3');
    });
  });

  describe('GET /calendar/get-events', () => {
    test('returns 200 with tasks when authenticated', async () => {
      // Mock session data
      const mockSession = { 
        authenticated: true, 
        userID: 'u4', 
        type: 'student', 
        instID: 'i4' 
      };
      
      // Mock tasks data
      const tasks = { '2025-05-05': ['EV'] };
      
      // Mock Central.getUser to return success with tasks
      Central.getUser.mockResolvedValue({ 
        message: debugEnum.SUCCESS, 
        user: { tasks } 
      });

      // Make the request with mocked session
      const response = await request(calServer)
        .get('/calendar/get-events')
        .set('X-Session-Data', JSON.stringify(mockSession));

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'success', tasks });
      expect(Central.getUser).toHaveBeenCalledWith('u4', 'student', 'i4');
    });

    test('returns 401 when not authenticated', async () => {
      // Make request without session data
      const response = await request(calServer)
        .get('/calendar/get-events');

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'Unauthorized' });
      expect(Central.getUser).not.toHaveBeenCalled();
    });

    test('returns 401 when getUser fails', async () => {
      // Mock session data
      const mockSession = { 
        authenticated: true, 
        userID: 'u4', 
        type: 'student', 
        instID: 'i4' 
      };
      
      // Mock Central.getUser to return failure
      Central.getUser.mockResolvedValue({ message: 'NO_USER' });

      // Make the request with mocked session
      const response = await request(calServer)
        .get('/calendar/get-events')
        .set('X-Session-Data', JSON.stringify(mockSession));

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'NO_USER' });
      expect(Central.getUser).toHaveBeenCalledWith('u4', 'student', 'i4');
    });
  });
});