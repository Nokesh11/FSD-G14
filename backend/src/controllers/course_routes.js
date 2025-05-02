import express from 'express';
import { Router } from 'express';
import { debugEnum, powerType, student_type, admin_type, faculty_type } from '../shared.js';
import { CourseDB } from '../models/course_db.js';
import { Central } from '../models/central_db.js';

export const app = Router();
app.use(express.json());

/**
 * @swagger
 * /add-course:
 *   post:
 *     summary: Add a new course to the system
 *     tags:
 *       - Course Management
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - courseName
 *               - section
 *               - year
 *             properties:
 *               courseName:
 *                 type: string
 *                 example: "Computer Science"
 *               section:
 *                 type: string
 *                 example: "A"
 *               year:
 *                 type: string
 *                 example: "2025"
 *     responses:
 *       200:
 *         description: Course added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Course added successfully."
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while adding the course."
 */

app.post('/add-course', async (req, res) => {
    // console.log('add-course-session : ', req.session);
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ALL_COURSES_ACCESS)) {
        const instID = req.session.instID;
        const { courseName, section, year} = req.body;
        // console.log('add-course-body : ', req.body);
        const result = await CourseDB.createCourse(`${courseName}-${year}-${section}`, instID);
        // console.log("\n\n");
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Course added successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /delete-course:
 *   post:
 *     summary: Delete a course from the system
 *     tags:
 *       - Course Management
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - courseID
 *             properties:
 *               courseID:
 *                 type: string
 *                 example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Course deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Course deleted successfully."
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while deleting the course."
 */

app.post('/delete-course', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ALL_COURSES_ACCESS)) {
        const instID = req.session.instID;
        const { courseID } = req.body;
        const result = await CourseDB.deleteCourse(courseID, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Course deleted successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /get-all-course-ids:
 *   get:
 *     summary: Get all course IDs for the authenticated user
 *     tags:
 *       - Course Management
 *     responses:
 *       200:
 *         description: Successfully retrieved course IDs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 courses:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "CS101-2025-A"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving course IDs."
 */

app.get('/get-all-course-ids', async (req, res) => {  
    if (req.session.authenticated === true) {
        const instID = req.session.instID;
        if (req.session.type === admin_type) {
            const result = await CourseDB.getAllCourseIDs(instID);
            return res.status(200).json({ message: 'Success', courses: result });
        } else {
            const user = await Central.getUser(req.session.userID, req.session.type, instID);
            console.log("User Courses: ", user.user.courses);
            return res.status(200).json({ message: 'Success', courses: user.user.courses });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

// get all quiz ids of a particulat course
/**
 * @swagger
 * /get-all-quiz-ids-of-a-course:
 *   post:
 *     summary: Get all quiz IDs for a specific course
 *     tags:
 *       - Course Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to retrieve quizzes for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Successfully retrieved quiz IDs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 quizzes:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "quiz1"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving quiz IDs."
 */

app.post('/get-all-quiz-ids-of-a-course', async (req, res) => {
    if (req.session && req.session.authenticated == true) {
        const instID = req.session.instID;
        const { courseID } = req.body;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (req.session.type === admin_type || user.user.courses.includes(courseID)) {
            const result = await CourseDB.get_All_QuizIDs_Given_CourseID(courseID, instID);
            if (result.message === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success', quizzes: result.quizzes });
            } else {
                return res.status(401).json({ message: result.message });
            }
        } else {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

// get all quiz ids of a particulat course
/**
 * @swagger
 * /get-all-assignment-ids-of-a-course:
 *   post:
 *     summary: Get all assignment IDs for a specific course
 *     tags:
 *       - Course Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to retrieve assignments for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Successfully retrieved assignment IDs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 assignments:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "assignment1"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving assignment IDs."
 */

app.post('/get-all-assignment-ids-of-a-course', async (req, res) => {
    if (req.session && req.session.authenticated == true) {
        const instID = req.session.instID;
        const { courseID } = req.body;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (req.session.type === admin_type || user.user.courses.includes(courseID)) {
            const result = await CourseDB.get_All_AssignmentIDs_Given_CourseID(courseID, instID);
            if (result.message === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success', assignments: result.assignments });
            } else {
                return res.status(401).json({ message: result.message });
            }
        } else {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

// get all quiz ids of a particulat course
/**
 * @swagger
 * /get-all-exam-ids-of-a-course:
 *   post:
 *     summary: Get all exam IDs for a specific course
 *     tags:
 *       - Course Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to retrieve exams for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Successfully retrieved exam IDs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 exams:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "exam1"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving exam IDs."
 */

app.post('/get-all-exam-ids-of-a-course', async (req, res) => {
    if (req.session && req.session.authenticated == true) {
        const instID = req.session.instID;
        const { courseID } = req.body;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (req.session.type === admin_type || user.user.courses.includes(courseID)) {
            const result = await CourseDB.get_All_ExamIDs_Given_CourseID(courseID, instID);
            if (result.message === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success', exams: result.exams });
            } else {
                return res.status(401).json({ message: result.message });
            }
        } else {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /get-all-attendance-dates-of-a-course:
 *   post:
 *     summary: Get all attendance dates for a specific course
 *     tags:
 *       - Course Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to retrieve attendance dates for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Successfully retrieved attendance dates
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 dates:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "2025-05-01"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving attendance dates."
 */

app.post('/get-all-attendance-dates-of-a-course', async (req, res) => {
    if (req.session && req.session.authenticated == true) {
        const instID = req.session.instID;
        const { courseID } = req.body;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (req.session.type === admin_type || user.user.courses.includes(courseID)) {
            const result = await CourseDB.get_All_Attendance_Dates_Given_CourseID(courseID, instID);
            if (result.message === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success', dates: result.dates });
            } else {
                return res.status(401).json({ message: result.message });
            }
        } else {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /get-all-attendance-given-date:
 *   post:
 *     summary: Get all attendance records for a specific course on a given date
 *     tags:
 *       - Attendance Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to get attendance records for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             date:
 *               type: string
 *               example: "2025-05-01"
 *     responses:
 *       200:
 *         description: Successfully retrieved attendance records for the given date
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 attendance:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       studentID:
 *                         type: string
 *                         example: "S12345"
 *                       attendanceStatus:
 *                         type: string
 *                         example: "Present"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving attendance records."
 */

app.post('/get-all-attendance-given-date', async (req, res) => {
    if (req.session.authenticated === true) {
        const type = req.session.type;
        if (type !== faculty_type) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const courseID = req.body.courseID;
            const instID = req.session.instID;
            if (req.session.type === faculty_type) {
                const user = await Central.getUser(req.session.userID, req.session.type, instID);
                if (!user.user.courses.includes(courseID)) {
                    return res.status(401).json({ message: 'You do not have the required permissions.' });
                }
            }
            const date = req.body.date;
            const result = await CourseDB.get_Attendance_Of_All_Students_Given_Date(courseID, date, instID);
            return res.status(200).json({ message: 'Success', attendance: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }    
})

/**
 * @swagger
 * /get-all-exam-scores-given-exam-id:
 *   post:
 *     summary: Get all exam scores for a specific course and exam ID
 *     tags:
 *       - Exam Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to get exam scores for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             examID:
 *               type: string
 *               example: "EXAM12345"
 *     responses:
 *       200:
 *         description: Successfully retrieved exam scores for the given exam ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 scores:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       studentID:
 *                         type: string
 *                         example: "S12345"
 *                       score:
 *                         type: number
 *                         example: 85
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving exam scores."
 */

app.post('/get-all-exam-scores-given-exam-id', async (req, res) => {
    if (req.session.authenticated === true) {
        const type = req.session.type;
        if (type !== faculty_type) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const courseID = req.body.courseID;
            const instID = req.session.instID;
            if (req.session.type === faculty_type) {
                const user = await Central.getUser(req.session.userID, req.session.type, instID);
                if (!user.user.courses.includes(courseID)) {
                    return res.status(401).json({ message: 'You do not have the required permissions.' });
                }
            }
            const examID = req.body.examID;
            const result = await CourseDB.get_Exam_Scores_Of_All_Students_Given_ExamID(courseID, examID, instID);
            return res.status(200).json({ message: 'Success', scores: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /get-all-assignment-scores-given-assignment-id:
 *   post:
 *     summary: Get all assignment scores for a specific course and assignment ID
 *     tags:
 *       - Assignment Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to get assignment scores for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             assignmentID:
 *               type: string
 *               example: "ASSIGNMENT12345"
 *     responses:
 *       200:
 *         description: Successfully retrieved assignment scores for the given assignment ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 scores:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       studentID:
 *                         type: string
 *                         example: "S12345"
 *                       score:
 *                         type: number
 *                         example: 90
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving assignment scores."
 */

app.post('/get-all-assignment-scores-given-assignment-id', async (req, res) => {
    if (req.session.authenticated === true) {
        const type = req.session.type;
        if (type !== faculty_type) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const courseID = req.body.courseID;
            const instID = req.session.instID;
            if (req.session.type === faculty_type) {
                const user = await Central.getUser(req.session.userID, req.session.type, instID);
                if (!user.user.courses.includes(courseID)) {
                    return res.status(401).json({ message: 'You do not have the required permissions.' });
                }
            }
            const assignmentID = req.body.assignmentID;
            const result = await CourseDB.get_Assignment_Scores_Of_All_Students_Given_CourseID(courseID, assignmentID, instID);
            return res.status(200).json({ message: 'Success', scores: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /get-all-quiz-scores-given-quiz-id:
 *   post:
 *     summary: Get all quiz scores for a specific course and quiz ID
 *     tags:
 *       - Quiz Management
 *     parameters:
 *       - in: body
 *         name: courseID
 *         description: ID of the course to get quiz scores for
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             quizID:
 *               type: string
 *               example: "QUIZ12345"
 *     responses:
 *       200:
 *         description: Successfully retrieved quiz scores for the given quiz ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 scores:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       studentID:
 *                         type: string
 *                         example: "S12345"
 *                       score:
 *                         type: number
 *                         example: 85
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving quiz scores."
 */

app.post('/get-all-quiz-scores-given-quiz-id', async (req, res) => {
    if (req.session.authenticated === true) {
        const type = req.session.type;
        if (type !== faculty_type) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const courseID = req.body.courseID;
            const instID = req.session.instID;
            if (req.session.type === faculty_type) {
                const user = await Central.getUser(req.session.userID, req.session.type, instID);
                if (!user.user.courses.includes(courseID)) {
                    return res.status(401).json({ message: 'You do not have the required permissions.' });
                }
            }
            const quizID = req.body.quizID;
            const result = await CourseDB.get_Quiz_Scores_Of_All_Students_Given_QuizID(courseID, quizID, instID);
            return res.status(200).json({ message: 'Success', scores: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /edit-attendance:
 *   post:
 *     summary: Edit attendance for a student in a specific course
 *     tags:
 *       - Attendance Management
 *     parameters:
 *       - in: body
 *         name: attendanceData
 *         description: Data required to edit a student's attendance
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             studentID:
 *               type: string
 *               example: "S12345"
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             date:
 *               type: string
 *               format: date
 *               example: "2025-05-01"
 *             attendance:
 *               type: string
 *               enum: [present, absent, excused]
 *               example: "present"
 *     responses:
 *       200:
 *         description: Attendance successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while editing attendance."
 */

app.post('/edit-attendance', async (req, res) => {
    // let it be edit exam for now to give access for faculty
    if ( req.session.authenticated === true && req.session.powers.includes(powerType.EDIT_EXAM_SCORES)) {
        const { studentID, courseID, date, attendance } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.editAttendance(courseID, date, studentID, attendance, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /edit-quiz-scores:
 *   post:
 *     summary: Edit quiz scores for a student in a specific course
 *     tags:
 *       - Quiz Management
 *     parameters:
 *       - in: body
 *         name: quizScoreData
 *         description: Data required to edit a student's quiz score
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             studentID:
 *               type: string
 *               example: "S12345"
 *             score:
 *               type: number
 *               format: float
 *               example: 85.5
 *             quizID:
 *               type: string
 *               example: "QZ101"
 *     responses:
 *       200:
 *         description: Quiz score successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while editing quiz score."
 */

// Editing quiz, assignment, exam scores
app.post('/edit-quiz-scores', async (req, res) => {
    if ( req.session.authenticated === true && req.session.powers.includes(powerType.EDIT_QUIZ_SCORES)) {
        const {courseID, studentID, score, quizID } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.editQuizScore(courseID, quizID, studentID, score, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /edit-assignment-scores:
 *   post:
 *     summary: Edit assignment scores for a student in a specific course
 *     tags:
 *       - Assignment Management
 *     parameters:
 *       - in: body
 *         name: assignmentScoreData
 *         description: Data required to edit a student's assignment score
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             studentID:
 *               type: string
 *               example: "S12345"
 *             score:
 *               type: number
 *               format: float
 *               example: 90.0
 *             assignmentID:
 *               type: string
 *               example: "AS101"
 *     responses:
 *       200:
 *         description: Assignment score successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while editing assignment score."
 */

app.post('/edit-assignment-scores', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.EDIT_ASSIGNMENT_SCORES)) {
        const {courseID, studentID, score, assignmentID } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.editAssignmentScore(courseID, assignmentID, studentID, score, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /edit-exam-scores:
 *   post:
 *     summary: Edit exam scores for a student in a specific course
 *     tags:
 *       - Exam Management
 *     parameters:
 *       - in: body
 *         name: examScoreData
 *         description: Data required to edit a student's exam score
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             studentID:
 *               type: string
 *               example: "S12345"
 *             score:
 *               type: number
 *               format: float
 *               example: 85.0
 *             examID:
 *               type: string
 *               example: "EX101"
 *     responses:
 *       200:
 *         description: Exam score successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while editing exam score."
 */

app.post('/edit-exam-scores', async (req, res) => {
    if ( req.session.authenticated === true && req.session.powers.includes(powerType.EDIT_EXAM_SCORES)) {
        const {courseID, studentID, score, examID } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.editExamScore(courseID, examID, studentID, score, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

// Fetch quiz, assignment, exam scores
// app.get('/get-quiz-scores', async (req, res) => {
//     if (req.session.authenticated === true) {
//         const type = req.session.type;
//         if (type !== student_type) {
//             return res.status(401).json({ message: 'You do not have the required permissions.' });
//         }
//         const userID = req.session.userID;
//         const instID = req.session.instID;
//         let usersCourses = await CourseDB.getCourses(userID, instID, type);
//         if (usersCourses.message !== debugEnum.SUCCESS) {
//             return res.status(401).json({ message: usersCourses.message });
//         }
//         const courses = usersCourses.courses;
//         let outObj = {};
//         for (const courseID of courses) {
//             const data = await Central.getUser(userID, courseID, instID);
//             if (data.message !== debugEnum.SUCCESS) {
//                 outObj[courseID] = data.user.quizzes;
//             }
//         }
//         return res.status(200).json({ message: "Success", data: outObj });
//     }
//     return res.status(401).json({ message: 'You do not have the required permissions.' });
// });

// app.get('/get-assignment-scores', async (req, res) => {
//     if (req.session.authenticated === true) {
//         const type = req.session.type;
//         if (type !== student_type) {
//             return res.status(401).json({ message: 'You do not have the required permissions.' });
//         }
//         const userID = req.session.userID;
//         const instID = req.session.instID;
//         let usersCourses = await CourseDB.getCourses(userID, instID, type);
//         if (usersCourses.message !== debugEnum.SUCCESS) {
//             return res.status(401).json({ message: usersCourses.message });
//         }
//         const courses = usersCourses.courses;
//         let outObj = {};
//         for (const courseID of courses) {
//             const data = await Central.getUser(userID, courseID, instID);
//             if (data.message !== debugEnum.SUCCESS) {
//                 outObj[courseID] = data.user.assignmenmts;
//             }
//         }
//         return res.status(200).json({ message: "Success", data: outObj });
//     }
//     return res.status(401).json({ message: 'You do not have the required permissions.' });
// });

// app.get('/get-exam-scores', async (req, res) => {
//     if (req.session.authenticated === true) {
//         const type = req.session.type;
//         if (type !== student_type) {
//             return res.status(401).json({ message: 'You do not have the required permissions.' });
//         }
//         const userID = req.session.userID;
//         const instID = req.session.instID;
//         let usersCourses = await CourseDB.getCourses(userID, instID, type);
//         if (usersCourses.message !== debugEnum.SUCCESS) {
//             return res.status(401).json({ message: usersCourses.message });
//         }
//         const courses = usersCourses.courses;
//         let outObj = {};
//         for (const courseID of courses) {
//             const data = await Central.getUser(userID, courseID, instID);
//             if (data.message !== debugEnum.SUCCESS) {
//                 outObj[courseID] = data.user.exams;
//             }
//         }
//         return res.status(200).json({ message: "Success", data: outObj });
//     }
//     return res.status(401).json({ message: 'You do not have the required permissions.' });
// });

// Adding new quiz, assignment, exam

/**
 * @swagger
 * /add-attendance-date:
 *   post:
 *     summary: Add an attendance date for a specific course
 *     tags:
 *       - Attendance Management
 *     parameters:
 *       - in: body
 *         name: attendanceDateData
 *         description: Data required to add an attendance date for a course
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             date:
 *               type: string
 *               format: date
 *               example: "2025-05-10"
 *     responses:
 *       200:
 *         description: Attendance date successfully added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while adding the attendance date."
 */

app.post('/add-attendance-date', async (req, res) => { 
    // let it be add exam fow now, to give access for faculty
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ADD_EXAM)) {
        const { courseID, date } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.addAttendanceDate(courseID, date, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /add-quiz:
 *   post:
 *     summary: Add a quiz to a specific course
 *     tags:
 *       - Quiz Management
 *     parameters:
 *       - in: body
 *         name: quizData
 *         description: Data required to add a quiz to a course
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             quizID:
 *               type: string
 *               example: "Quiz1"
 *             maxScore:
 *               type: number
 *               format: float
 *               example: 100
 *     responses:
 *       200:
 *         description: Quiz successfully added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while adding the quiz."
 */

app.post('/add-quiz', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ADD_QUIZ)) {
        const { courseID, quizID, maxScore } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.addQuiz(courseID, quizID, maxScore, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /add-assignment:
 *   post:
 *     summary: Add an assignment to a specific course
 *     tags:
 *       - Assignment Management
 *     parameters:
 *       - in: body
 *         name: assignmentData
 *         description: Data required to add an assignment to a course
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             assignmentID:
 *               type: string
 *               example: "Assignment1"
 *             maxScore:
 *               type: number
 *               format: float
 *               example: 100
 *     responses:
 *       200:
 *         description: Assignment successfully added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while adding the assignment."
 */

app.post('/add-assignment', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ADD_ASSIGNMENT)) {
        const { courseID, assignmentID, maxScore } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.addAssignment(courseID, assignmentID, maxScore, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /add-exam:
 *   post:
 *     summary: Add an exam to a specific course
 *     tags:
 *       - Exam Management
 *     parameters:
 *       - in: body
 *         name: examData
 *         description: Data required to add an exam to a course
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *             examID:
 *               type: string
 *               example: "FinalExam"
 *             maxScore:
 *               type: number
 *               format: float
 *               example: 100
 *     responses:
 *       200:
 *         description: Exam successfully added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized - Missing or invalid permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An error occurred while adding the exam."
 */

app.post('/add-exam', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.ADD_EXAM)) {
        const { courseID, examID, maxScore } = req.body;
        const instID = req.session.instID;
        const user = await Central.getUser(req.session.userID, req.session.type, instID);
        if (!user.user.courses.includes(courseID)) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        } else {
            const result = await CourseDB.addExam(courseID, examID, maxScore, instID);
            if (result === debugEnum.SUCCESS) {
                return res.status(200).json({ message: 'Success' });
            } else {
                return res.status(401).json({ message: result });
            }
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

// get for all the stuff
/**
 * @swagger
 * /get-all-course-data-student:
 *   post:
 *     summary: Retrieve all course data for a student
 *     tags:
 *       - Student Data
 *     parameters:
 *       - in: body
 *         name: courseData
 *         description: Data required to fetch all course data for the student
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             courseID:
 *               type: string
 *               example: "CS101-2025-A"
 *     responses:
 *       200:
 *         description: Successfully retrieved course data for the student
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 data:
 *                   type: object
 *                   description: The course data for the student
 *                   additionalProperties: true
 *       401:
 *         description: Unauthorized - The user is not authenticated or does not have permission
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 *       404:
 *         description: Not Found - No data found for the given student and course
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No course data found for this student."
 */

app.post('/get-all-course-data-student', async (req, res) => {
    if (req.session && req.session.authenticated === true) {
        if (req.session.type !== student_type) {
            return res.status(401).json({ message: 'You do not have the required permissions.' });
        }
        const { courseID } = req.body;
        const instID = req.session.instID;
        const col = (await Central.getCol(instID, courseID)).col;
        const result = await col.findOne({ _id: req.session.userID });
        return res.status(200).json({ message: 'Success', data: result });
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});
