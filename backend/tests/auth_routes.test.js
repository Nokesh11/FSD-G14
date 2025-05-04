// tests/auth_routes.test.js
import express from 'express';
import request from 'supertest';
import session from 'express-session';
import jwt from 'jsonwebtoken';

// Mock AuthDB before importing routes
jest.mock('../src/models/auth_db.js', () => ({
  AuthDB: {
    verifyCreds: jest.fn(),
    verifyToken: jest.fn(),
  }
}));

import { app as authApp } from '../src/controllers/auth_routes.js';
import { AuthDB } from '../src/models/auth_db.js';
import { debugEnum } from '../src/shared.js';

const TEST_SECRET = 'test-jwt-secret';
let server;

beforeAll(() => {
  process.env.JWT_SECRET = TEST_SECRET;

  server = express();
  server.use(express.json());
  server.use(session({ secret: TEST_SECRET, resave: false, saveUninitialized: false }));
  // Stub for session injection
  server.use((req, _res, next) => {
    const hdr = req.get('X-Session-Data');
    if (hdr) {
      try { req.session = JSON.parse(hdr); } catch {}    
    }
    next();
  });
  server.use('/auth', authApp);
});

afterAll(() => {
  delete process.env.JWT_SECRET;
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('POST /auth/verify-creds', () => {
  it('200 + token when credentials valid', async () => {
    const fakePowers = ['p1', 'p2'];
    const fakeToken = jwt.sign({ foo: 'bar' }, TEST_SECRET);
    // simulate success
    AuthDB.verifyCreds.mockResolvedValue({
      message: debugEnum.SUCCESS,
      token: fakeToken,
      powers: fakePowers
    });

    const res = await request(server)
      .post('/auth/verify-creds')
      .send({ userID: 'u1', password: 'pw', type: 'admin', instID: 'i1' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message', 'Credentials verified successfully.');
    expect(res.body).toHaveProperty('token', fakeToken);
    expect(res.body).toHaveProperty('powers', fakePowers);
    expect(AuthDB.verifyCreds).toHaveBeenCalledWith('u1', 'pw', 'admin', 'i1');
  });

  it('401 when credentials invalid', async () => {
    // simulate failure
    AuthDB.verifyCreds.mockResolvedValue({ message: 'FAIL' });

    const res = await request(server)
      .post('/auth/verify-creds')
      .send({ userID: 'u1', password: 'pw', type: 'admin', instID: 'i1' });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: 'Invalid credentials.' });
    expect(AuthDB.verifyCreds).toHaveBeenCalledWith('u1', 'pw', 'admin', 'i1');
  });
});

describe('POST /auth/verify-token', () => {
  it('200 + powers when token valid', async () => {
    const fakePowers = ['x', 'y'];
    // simulate valid token
    AuthDB.verifyToken.mockResolvedValue({ message: debugEnum.SUCCESS, powers: fakePowers });

    const res = await request(server)
      .post('/auth/verify-token')
      .send({ userID: 'u2', token: 'anytoken', type: 'admin', instID: 'i2' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message', 'Valid token');
    expect(res.body).toHaveProperty('powers', fakePowers);
    expect(AuthDB.verifyToken).toHaveBeenCalledWith('u2', 'anytoken', 'admin', 'i2');
  });

  it('401 when token invalid', async () => {
    AuthDB.verifyToken.mockResolvedValue({ message: 'FAIL' });

    const res = await request(server)
      .post('/auth/verify-token')
      .send({ userID: 'u2', token: 'bad', type: 'admin', instID: 'i2' });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: 'Invalid token' });
    expect(AuthDB.verifyToken).toHaveBeenCalledWith('u2', 'bad', 'admin', 'i2');
  });
});

// describe('GET /auth/logout', () => {
//   it('200 + logged out message', async () => {
//     const res = await request(server)
//       .get('/auth/logout')
//       .set('X-Session-Data', JSON.stringify({ authenticated: true }));

//     expect(res.statusCode).toBe(200);
//     expect(res.body).toEqual({ message: 'Logged out' });
//   });
// });
