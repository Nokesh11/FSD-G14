import express from 'express';
import request from 'supertest';

// Mock modules before importing routes
jest.mock('../src/models/central_db.js', () => ({
  Central: {
    getUser: jest.fn(),
    getCol: jest.fn(),
    updateUser: jest.fn()
  }
}));

jest.mock('../src/models/course_db.js', () => ({
  CourseDB: {
    createCourse: jest.fn(),
    deleteCourse: jest.fn(),
    getAllCourseIDs: jest.fn(),
    get_All_QuizIDs_Given_CourseID: jest.fn(),
    get_All_AssignmentIDs_Given_CourseID: jest.fn(),
    get_All_ExamIDs_Given_CourseID: jest.fn(),
    get_All_Attendance_Dates_Given_CourseID: jest.fn(),
    get_Attendance_Of_All_Students_Given_Date: jest.fn(),
    get_Exam_Scores_Of_All_Students_Given_ExamID: jest.fn(),
    get_Assignment_Scores_Of_All_Students_Given_CourseID: jest.fn(),
    get_Quiz_Scores_Of_All_Students_Given_QuizID: jest.fn(),
    editAttendance: jest.fn(),
    editQuizScore: jest.fn(),
    editAssignmentScore: jest.fn(),
    editExamScore: jest.fn(),
    addAttendanceDate: jest.fn(),
    addQuiz: jest.fn(),
    addAssignment: jest.fn(),
    addExam: jest.fn()
  }
}));

import { app as courseApp } from '../src/controllers/course_routes.js';
import { Central } from '../src/models/central_db.js';
import { CourseDB } from '../src/models/course_db.js';
import { debugEnum, powerType } from '../src/shared.js';

// Setup Express app for testing
const courseServer = express();
courseServer.use(express.json());

// Simple middleware to mock session data directly from headers
courseServer.use((req, res, next) => {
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
courseServer.use('/course', courseApp);

// Increase test timeout if needed
jest.setTimeout(10000);

// Course Route Tests
describe('Course Routes', () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /course/add-course', () => {
    test('returns 200 when authenticated with proper permissions and course added successfully', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        powers: [powerType.ALL_COURSES_ACCESS],
        instID: 'i1',
        userID: 'u1'
      };

      // Mock CourseDB.createCourse to return success
      CourseDB.createCourse.mockResolvedValue(debugEnum.SUCCESS);

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/add-course')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseName: 'Math', section: 'A', year: '2025' });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Course added successfully.' });
      expect(CourseDB.createCourse).toHaveBeenCalledWith('Math-2025-A', 'i1');
    });

    test('returns 401 when missing permissions', async () => {
      // Mock session data without required permissions
      const mockSession = {
        authenticated: true,
        powers: [],
        instID: 'i1',
        userID: 'u1'
      };

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/add-course')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseName: 'Math', section: 'A', year: '2025' });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(CourseDB.createCourse).not.toHaveBeenCalled();
    });
  });

  describe('POST /course/delete-course', () => {
    test('returns 200 when authenticated with proper permissions and course deleted successfully', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        powers: [powerType.ALL_COURSES_ACCESS],
        instID: 'i1',
        userID: 'u1'
      };

      // Mock CourseDB.deleteCourse to return success
      CourseDB.deleteCourse.mockResolvedValue(debugEnum.SUCCESS);

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/delete-course')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID: 'Math-2025-A' });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Course deleted successfully.' });
      expect(CourseDB.deleteCourse).toHaveBeenCalledWith('Math-2025-A', 'i1');
    });
  });

  describe('GET /course/get-all-course-ids', () => {
    test('returns 200 with courses for admin users', async () => {
      // Mock session data for admin
      const mockSession = {
        authenticated: true,
        type: 'admin',
        instID: 'i1',
        userID: 'u1'
      };

      // Mock courses data
      const courses = ['Math-2025-A', 'Physics-2025-B'];

      // Mock CourseDB.getAllCourseIDs to return courses
      CourseDB.getAllCourseIDs.mockResolvedValue(courses);

      // Make the request with mocked session
      const response = await request(courseServer)
        .get('/course/get-all-course-ids')
        .set('X-Session-Data', JSON.stringify(mockSession));

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success', courses });
      expect(CourseDB.getAllCourseIDs).toHaveBeenCalledWith('i1');
    });

    test('returns 200 with courses for non-admin users', async () => {
      // Mock session data for student
      const mockSession = {
        authenticated: true,
        type: 'student',
        instID: 'i1',
        userID: 'u1'
      };

      // Mock user data with courses
      const userCourses = ['Math-2025-A'];

      // Mock Central.getUser to return user with courses
      Central.getUser.mockResolvedValue({
        user: { courses: userCourses }
      });

      // Make the request with mocked session
      const response = await request(courseServer)
        .get('/course/get-all-course-ids')
        .set('X-Session-Data', JSON.stringify(mockSession));

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success', courses: userCourses });
      expect(Central.getUser).toHaveBeenCalledWith('u1', 'student', 'i1');
    });
  });

  describe('POST /course/get-all-quiz-ids-of-a-course', () => {
    test('returns 200 with quizzes when authenticated and has access to course', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        type: 'student',
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';
      const quizzes = ['Quiz1', 'Quiz2'];

      // Mock Central.getUser to return user with access to course
      Central.getUser.mockResolvedValue({
        user: { courses: [courseID] }
      });

      // Mock CourseDB.get_All_QuizIDs_Given_CourseID to return quizzes
      CourseDB.get_All_QuizIDs_Given_CourseID.mockResolvedValue({
        message: debugEnum.SUCCESS,
        quizzes
      });

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-quiz-ids-of-a-course')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success', quizzes });
      expect(Central.getUser).toHaveBeenCalledWith('u1', 'student', 'i1');
      expect(CourseDB.get_All_QuizIDs_Given_CourseID).toHaveBeenCalledWith(courseID, 'i1');
    });

    test('returns 401 when not authenticated', async () => {
      // Make request without session data
      const response = await request(courseServer)
        .post('/course/get-all-quiz-ids-of-a-course')
        .send({ courseID: 'Math-2025-A' });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
    });

    test('returns 401 when user does not have access to course', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        type: 'student',
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';

      // Mock Central.getUser to return user without access to course
      Central.getUser.mockResolvedValue({
        user: { courses: ['Physics-2025-B'] }
      });

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-quiz-ids-of-a-course')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(Central.getUser).toHaveBeenCalledWith('u1', 'student', 'i1');
      expect(CourseDB.get_All_QuizIDs_Given_CourseID).not.toHaveBeenCalled();
    });
  });

  describe('POST /course/edit-quiz-scores', () => {
    test('returns 200 when authenticated with proper permissions and update succeeds', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        type: 'faculty',
        powers: [powerType.EDIT_QUIZ_SCORES],
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';
      const quizID = 'Quiz1';
      const studentID = 'student1';
      const score = 95;

      // Mock Central.getUser to return user with access to course
      Central.getUser.mockResolvedValue({
        user: { courses: [courseID] }
      });

      // Mock CourseDB.editQuizScore to return success
      CourseDB.editQuizScore.mockResolvedValue(debugEnum.SUCCESS);

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/edit-quiz-scores')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID, quizID, studentID, score });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success' });
      expect(Central.getUser).toHaveBeenCalledWith('u1', 'faculty', 'i1');
      expect(CourseDB.editQuizScore).toHaveBeenCalledWith(courseID, quizID, studentID, score, 'i1');
    });

    test('returns 401 when missing permissions', async () => {
      // Mock session data without required permissions
      const mockSession = {
        authenticated: true,
        type: 'faculty',
        powers: [],
        instID: 'i1',
        userID: 'u1'
      };

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/edit-quiz-scores')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID: 'Math-2025-A', quizID: 'Quiz1', studentID: 'student1', score: 95 });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(CourseDB.editQuizScore).not.toHaveBeenCalled();
    });
  });

  describe('POST /course/add-quiz', () => {
    test('returns 200 when authenticated with proper permissions and quiz added successfully', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        powers: [powerType.ADD_QUIZ],
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';
      const quizID = 'Quiz1';
      const maxScore = 100;

      // Mock Central.getUser to return user with access to course
      Central.getUser.mockResolvedValue({
        user: { courses: [courseID] }
      });

      // Mock CourseDB.addQuiz to return success
      CourseDB.addQuiz.mockResolvedValue(debugEnum.SUCCESS);

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/add-quiz')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID, quizID, maxScore });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success' });
      expect(Central.getUser).toHaveBeenCalledWith('u1', undefined, 'i1');
      expect(CourseDB.addQuiz).toHaveBeenCalledWith(courseID, quizID, maxScore, 'i1');
    });
  });

  describe('POST /course/get-all-attendance-given-date', () => {
    test('returns 200 with attendance data when authenticated as faculty', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        type: 'faculty',
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';
      const date = '2025-05-05';
      const attendanceData = { 'student1': true, 'student2': false };

      // Mock Central.getUser to return user with access to course
      Central.getUser.mockResolvedValue({
        user: { courses: [courseID] }
      });

      // Mock CourseDB.get_Attendance_Of_All_Students_Given_Date to return attendance data
      CourseDB.get_Attendance_Of_All_Students_Given_Date.mockResolvedValue(attendanceData);

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-attendance-given-date')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID, date });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success', attendance: attendanceData });
      expect(Central.getUser).toHaveBeenCalledWith('u1', 'faculty', 'i1');
      expect(CourseDB.get_Attendance_Of_All_Students_Given_Date).toHaveBeenCalledWith(courseID, date, 'i1');
    });

    test('returns 401 when not authenticated as faculty', async () => {
      // Mock session data for student
      const mockSession = {
        authenticated: true,
        type: 'student',
        instID: 'i1',
        userID: 'u1'
      };

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-attendance-given-date')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID: 'Math-2025-A', date: '2025-05-05' });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(CourseDB.get_Attendance_Of_All_Students_Given_Date).not.toHaveBeenCalled();
    });
  });

  describe('POST /course/get-all-course-data-student', () => {
    test('returns 200 with course data when authenticated as student', async () => {
      // Mock session data
      const mockSession = {
        authenticated: true,
        type: 'student',
        instID: 'i1',
        userID: 'u1'
      };

      const courseID = 'Math-2025-A';
      const studentData = {
        _id: 'u1',
        name: 'John Doe',
        quizzes: { 'Quiz1': 90 },
        assignments: { 'Assignment1': 85 },
        exams: { 'Midterm': 88 }
      };

      // Mock Central.getCol to return a collection with findOne method
      Central.getCol.mockResolvedValue({
        col: {
          findOne: jest.fn().mockResolvedValue(studentData)
        }
      });

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-course-data-student')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID });

      // Assertions
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Success', data: studentData });
      expect(Central.getCol).toHaveBeenCalledWith('i1', courseID);
    });

    test('returns 401 when not authenticated as student', async () => {
      // Mock session data for faculty
      const mockSession = {
        authenticated: true,
        type: 'faculty',
        instID: 'i1',
        userID: 'u1'
      };

      // Make the request with mocked session
      const response = await request(courseServer)
        .post('/course/get-all-course-data-student')
        .set('X-Session-Data', JSON.stringify(mockSession))
        .send({ courseID: 'Math-2025-A' });

      // Assertions
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'You do not have the required permissions.' });
      expect(Central.getCol).not.toHaveBeenCalled();
    });
  });
});