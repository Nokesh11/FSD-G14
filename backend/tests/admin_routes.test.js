import { app } from '../src/controllers/admin_routes.js';
import { AdminDB } from '../src/models/admin_db.js';
import { Central } from '../src/models/central_db.js';
import { powerType, debugEnum, faculty_type, admin_type } from '../src/shared.js';
import express from 'express';
import request from 'supertest';
import { jest } from '@jest/globals';

// Mock dependencies
jest.mock('../src/models/admin_db.js');
jest.mock('../src/models/central_db.js');

// Setup Express app for testing
const testApp = express();
testApp.use(express.json());

// Add middleware to inject session data for testing
testApp.use((req, res, next) => {
  // Get session data from a custom header if available
  const sessionHeader = req.headers['x-mock-session'];
  if (sessionHeader) {
    req.session = JSON.parse(sessionHeader);
  }
  next();
});

// Mount the routes
testApp.use('/', app);

// Test timeout - increase if necessary
jest.setTimeout(10000);

describe('Admin Routes', () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test for /create-user endpoint
  describe('POST /create-user', () => {
    test('should create a user successfully when admin has required permissions', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        powers: [powerType.CREATE_USER],
        instID: 'inst123',
        type: admin_type
      };
      
      // Mock request data
      const userData = {
        userID: 'faculty456',
        password: 'securePass123',
        type: faculty_type
      };
      
      // Mock the database functions with explicit resolved promises
      AdminDB.createUser.mockResolvedValue(debugEnum.SUCCESS);
      AdminDB.givePowers.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/create-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'User created successfully.' });
      expect(AdminDB.createUser).toHaveBeenCalledWith(
        userData.userID, 
        userData.password, 
        userData.type, 
        mockSession.instID
      );
      
      // Verify faculty permissions were granted
      expect(AdminDB.givePowers).toHaveBeenCalled();
    });
    
    test('should return 401 when user lacks required permissions', async () => {
      // Mock session without required permissions
      const mockSession = {
        authenticated: true,
        powers: [], // No CREATE_USER permission
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'faculty456',
        password: 'securePass123',
        type: faculty_type
      };
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/create-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(AdminDB.createUser).not.toHaveBeenCalled();
    });
    
    test('should return 401 when database operation fails', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.CREATE_USER],
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'faculty456',
        password: 'securePass123',
        type: faculty_type
      };
      
      // Mock the AdminDB.createUser function to return an error
      AdminDB.createUser.mockResolvedValue('User already exists');
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/create-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'User already exists' });
    });
    
    test('should grant all powers when creating an admin user', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.CREATE_USER],
        instID: 'inst123',
        type: admin_type
      };
      
      // Mock request data
      const userData = {
        userID: 'admin789',
        password: 'adminPass123',
        type: admin_type
      };
      
      // Mock the AdminDB functions
      AdminDB.createUser.mockResolvedValue(debugEnum.SUCCESS);
      AdminDB.givePowers.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/create-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'User created successfully.' });
      
      // Verify that powers were granted
      expect(AdminDB.givePowers).toHaveBeenCalled();
    });
  });

  // Test for /delete-user endpoint
  describe('POST /delete-user', () => {
    test('should delete a user successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.DELETE_USER],
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'student123',
        type: 'student'
      };
      
      // Mock the AdminDB.deleteUser function to return success
      AdminDB.deleteUser.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/delete-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'User deleted successfully.' });
      expect(AdminDB.deleteUser).toHaveBeenCalledWith(
        userData.userID,
        userData.type,
        mockSession.instID
      );
    });
    
    test('should return 401 when user lacks required permissions', async () => {
      // Mock session without required permissions
      const mockSession = {
        authenticated: true,
        powers: [], // No DELETE_USER permission
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'student123',
        type: 'student'
      };
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/delete-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(AdminDB.deleteUser).not.toHaveBeenCalled();
    });
    
    test('should return 401 when database operation fails', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.DELETE_USER],
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'student123',
        type: 'student'
      };
      
      // Mock the AdminDB.deleteUser function to return an error
      AdminDB.deleteUser.mockResolvedValue('User not found');
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/delete-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'User not found' });
    });
  });

  // Test for /change-password endpoint
  describe('POST /change-password', () => {
    test('should change password successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.CHANGE_PASSWORD],
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'faculty456',
        password: 'newSecurePassword',
        type: 'faculty'
      };
      
      // Mock the AdminDB.changePassword function to return success
      AdminDB.changePassword.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/change-password')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Password changed successfully.' });
      expect(AdminDB.changePassword).toHaveBeenCalledWith(
        userData.userID,
        userData.password,
        userData.type,
        mockSession.instID
      );
    });
  });

  // Test for /give-powers endpoint
  describe('POST /give-powers', () => {
    test('should give powers successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.EDIT_POWERS],
        instID: 'inst123'
      };
      
      // Mock request data
      const powerData = {
        userID: 'faculty456',
        type: 'faculty',
        power: powerType.EDIT_QUIZ_SCORES
      };
      
      // Mock the AdminDB.givePowers function to return success
      AdminDB.givePowers.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/give-powers')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(powerData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Powers given successfully.' });
      expect(AdminDB.givePowers).toHaveBeenCalledWith(
        powerData.userID,
        powerData.type, 
        mockSession.instID,
        powerData.power
      );
    });
  });

  // Test for /remove-powers endpoint
  describe('POST /remove-powers', () => {
    test('should remove powers successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        powers: [powerType.EDIT_POWERS],
        instID: 'inst123'
      };
      
      // Mock request data
      const powerData = {
        userID: 'faculty456',
        type: 'faculty',
        power: powerType.EDIT_QUIZ_SCORES
      };
      
      // Mock the AdminDB.removePowers function to return success
      AdminDB.removePowers.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/remove-powers')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(powerData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Powers removed successfully.' });
      expect(AdminDB.removePowers).toHaveBeenCalledWith(
        powerData.userID,
        powerData.type,
        powerData.power,
        mockSession.instID
      );
    });
  });

//   // Test for /get-powers endpoint
//   describe('POST /get-powers', () => {
//     test('should get powers successfully when user has required permissions', async () => {
//       // Mock session
//       const mockSession = {
//         authenticated: true,
//         powers: [powerType.VIEW_POWERS],
//         instID: 'inst123'
//       };
      
//       // Mock request data
//       const userData = {
//         userID: 'faculty456',
//         type: 'faculty'
//       };
      
//       // Mock the Central.getUser function with an explicit resolved promise
//       Central.getUser.mockResolvedValue({
//         message: debugEnum.SUCCESS,
//         user: {
//           userID: 'faculty456',
//           type: 'faculty',
//           powers: [powerType.EDIT_QUIZ_SCORES, powerType.VIEW_GRADES]
//         }
//       });
      
//       // Make the request with mocked session
//       const response = await request(testApp)
//         .post('/get-powers')
//         .set('X-Mock-Session', JSON.stringify(mockSession))
//         .send(userData);
      
//       // Assertions
//       expect(response.status).toBe(200);
//       expect(response.body).toEqual({
//         message: 'Success',
//         powers: [powerType.EDIT_QUIZ_SCORES, powerType.VIEW_GRADES]
//       });
//       expect(Central.getUser).toHaveBeenCalledWith(
//         userData.userID,
//         userData.type,
//         mockSession.instID
//       );
//     });
//   });

//   // Test for /get-all-users endpoint
//   describe('POST /get-all-users', () => {
//     test('should get all users successfully when admin has required permissions', async () => {
//       // Mock session
//       const mockSession = {
//         authenticated: true,
//         type: admin_type,
//         instID: 'inst123'
//       };
      
//       // Mock request data
//       const requestData = {
//         type: 'faculty'
//       };
      
//       // Mock users
//       const mockUsers = [
//         {
//           userID: 'faculty001',
//           type: 'faculty',
//           powers: [powerType.EDIT_EXAM_SCORES]
//         },
//         {
//           userID: 'faculty002',
//           type: 'faculty',
//           powers: [powerType.VIEW_GRADES]
//         }
//       ];
      
//       // Mock the Central.getCol function with a properly structured resolved promise
//       Central.getCol.mockResolvedValue({
//         message: debugEnum.SUCCESS,
//         col: {
//           find: jest.fn().mockReturnValue({
//             toArray: jest.fn().mockResolvedValue(mockUsers)
//           })
//         }
//       });
      
//       // Make the request with mocked session
//       const response = await request(testApp)
//         .post('/get-all-users')
//         .set('X-Mock-Session', JSON.stringify(mockSession))
//         .send(requestData);
      
//       // Assertions
//       expect(response.status).toBe(200);
//       expect(response.body).toEqual({
//         message: 'Success',
//         users: mockUsers
//       });
//       expect(Central.getCol).toHaveBeenCalledWith(
//         mockSession.instID,
//         requestData.type
//       );
//     });
    
//     test('should return 401 when user is not admin', async () => {
//       // Mock session
//       const mockSession = {
//         authenticated: true,
//         type: 'faculty', // Not admin
//         instID: 'inst123'
//       };
      
//       // Mock request data
//       const requestData = {
//         type: 'faculty'
//       };
      
//       // Make the request with mocked session
//       const response = await request(testApp)
//         .post('/get-all-users')
//         .set('X-Mock-Session', JSON.stringify(mockSession))
//         .send(requestData);
      
//       // Assertions
//       expect(response.status).toBe(401);
//       expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
//       expect(Central.getCol).not.toHaveBeenCalled();
//     });
//   });

  // Test for /get-user endpoint
  describe('POST /get-user', () => {
    test('should get user details successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        type: admin_type,
        instID: 'inst123'
      };
      
      // Mock request data
      const userData = {
        userID: 'faculty456',
        type: 'faculty'
      };
      
      // Mock the Central.getUser function with an explicit resolved promise
      Central.getUser.mockResolvedValue({
        message: debugEnum.SUCCESS,
        user: {
          userID: 'faculty456',
          type: 'faculty',
          powers: [powerType.EDIT_QUIZ_SCORES]
        }
      });
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/get-user')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(userData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: 'Success',
        user: {
          userID: 'faculty456',
          type: 'faculty',
          powers: [powerType.EDIT_QUIZ_SCORES]
        }
      });
      expect(Central.getUser).toHaveBeenCalledWith(
        userData.userID,
        userData.type,
        mockSession.instID
      );
    });
  });

  // Test for /assign-courses endpoint
  describe('POST /assign-courses', () => {
    test('should assign courses successfully when admin has required permissions', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        type: admin_type,
        instID: 'inst123'
      };
      
      // Mock request data
      const courseData = {
        userID: 'student123',
        type: 'student',
        courses: ['MATH101', 'CS201']
      };
      
      // Mock the AdminDB.assignCoursesToUser function
      AdminDB.assignCoursesToUser.mockResolvedValue(debugEnum.SUCCESS);
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/assign-courses')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(courseData);
      
      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Courses assigned successfully.' });
      expect(AdminDB.assignCoursesToUser).toHaveBeenCalledWith(
        courseData.userID,
        courseData.type,
        courseData.courses,
        mockSession.instID
      );
    });
    
    test('should return 401 when user is not admin', async () => {
      // Mock session
      const mockSession = {
        authenticated: true,
        type: 'faculty', // Not admin
        instID: 'inst123'
      };
      
      // Mock request data
      const courseData = {
        userID: 'student123',
        type: 'student',
        courses: ['MATH101', 'CS201']
      };
      
      // Make the request with mocked session
      const response = await request(testApp)
        .post('/assign-courses')
        .set('X-Mock-Session', JSON.stringify(mockSession))
        .send(courseData);
      
      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(AdminDB.assignCoursesToUser).not.toHaveBeenCalled();
    });
  });
});