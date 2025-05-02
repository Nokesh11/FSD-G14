import express from 'express';
import { Router } from 'express';
import { debugEnum, powerType, student_type, admin_type, faculty_type } from '../shared.js';
import { CourseDB } from '../models/course_db.js';
import { Central } from '../models/central_db.js';

export const app = Router();
app.use(express.json());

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
