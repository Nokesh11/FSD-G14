import mongodb from 'mongodb';
import { Central } from './central_db.js';
import { admin_type, debugEnum } from '../shared.js';

const { ObjectId } = mongodb;

const COURSE_HEADER_ID = "__MAIN__";

export class CourseDB {

    static async getCourses_given_userID(userId, instID, type) {
        let returnObj = {};
        const data = await Central.getUser(userId, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            returnObj.message = data.message;
            return returnObj;
        }
        const user = data.user;
        returnObj.message = debugEnum.SUCCESS;
        
        if (type === admin_type) {
            returnObj.courses = user.courses;
            return returnObj;
        } else {
            returnObj.courses = user.courses[user.curSem];
            return returnObj;
        }
    }

    static async getAllCourseIDs(instID) {
        const collections = await Central.mongoClient.db(instID).listCollections().toArray();
        const courseNames = collections.map(col => col.name).filter(name => name.includes("-"));
        return courseNames;
    }

    static async createCourse(courseID, instID) {

        const res = await Central.getCol(instID, courseID);
        if (res.message === debugEnum.COL_DOES_NOT_EXIST) {
            const col = Central.mongoClient.db(instID).collection(courseID);
            await col.insertOne({
                _id: COURSE_HEADER_ID,
                teaching_faculty_id: "",
                quizzes: [],
                assignments: [],
                exams: [],
                attendance: [],
            });
            await Central.mongoClient.db(instID).createCollection(courseID);
            return debugEnum.SUCCESS;
        } else {
            return res;
        }
    }

    // is just dropping the collection, not deleting the course from the user's courses - Bad functionality, very bad functionality
    static async deleteCourse(courseID, instID) {
        const res = await Central.getCol(instID, courseID);
        if (res.message === debugEnum.SUCCESS) {
            await Central.mongoClient.db(instID).dropCollection(courseID);
            return debugEnum.SUCCESS;
        } else {
            return res;
        }
    }

    static async assignTeachingFaculty(courseID, facultyID, instID) {
        let res;
        res = await Central.getUser(facultyID, admin_type, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }

        res = await Central.getCol(instID, courseID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        await col.updateOne({ _id: COURSE_HEADER_ID }, { $set: { teaching_faculty_id: facultyID } });
        return debugEnum.SUCCESS;
    }

    static async addStudentToCourse(courseID, studentID, instID) {

        const res = await Central.getCol(instID, courseID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const student = await Central.getUser(studentID, "students", instID);
        if (student.message !== debugEnum.SUCCESS) {
            return student.message;
        }
        await col.insertOne({
            _id: studentID,
            quizzes: [],
            assignments: [],
            exams: [],
            attendance: [],
        });

        student.updateOne({ $push: { courses: courseID } });
        // there's an issue over here ..
        // what if the student is added to the course, after quizzes, 
        // assignments, exams are added to the course


        return debugEnum.SUCCESS;
    }

    static async addAttendanceDate(courseID, date, instID) {
        const headerID = COURSE_HEADER_ID;
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);

        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }

        // const headerDoc = res.user;
        const col = res.col;

        // if (headerDoc.attendance.some(quiz => quiz.name === date)) {
        //     return debugEnum.ATTENDANCE_DATE_ALREADY_EXISTS;
        // }

        await col.updateOne(
            { _id: headerID },
            { $push: { attendance: { date : date } } }
        );

        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $push: { attendance: { date : date, present : 0 } } }
                )
            );

        await Promise.all(updatePromises);

        return debugEnum.SUCCESS;           
    }

    static async addQuiz(courseID, quizID, maxMarks, instID) {

        const headerID = COURSE_HEADER_ID;
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);

        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }

        const headerDoc = res.user;
        const col = res.col;

        if (headerDoc.quizzes.some(quiz => quiz.name === quizID)) {
            return debugEnum.QUIZ_ALREADY_EXISTS;
        }

        await col.updateOne(
            { _id: headerID },
            { $push: { quizzes: { name: quizID, maxMarks: maxMarks } } }
        );

        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $push: { quizzes: { name: quizID, marks: 0 } } }
                )
            );

        await Promise.all(updatePromises);

        return debugEnum.SUCCESS;
    }

    static async addAssignment(courseID, assignmentID, maxMarks, instID) {

        const headerID = COURSE_HEADER_ID;
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);

        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }

        const headerDoc = res.user;
        const col = res.col;

        if (headerDoc.assignments.some(assignment => assignment.name === assignmentID)) {
            return debugEnum.ASSIGNMENT_ALREADY_EXISTS;
        }

        await col.updateOne(
            { _id: headerID },
            { $push: { assignments: { name: assignmentID, maxMarks: maxMarks } } }
        );

        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $push: { assignments: { name: assignmentID, marks: 0 } } }
                )
            );

        await Promise.all(updatePromises);

        return debugEnum.SUCCESS;
    }

    static async addExam(courseID, examID, maxMarks, instID) {
        const headerID = COURSE_HEADER_ID;
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);

        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }

        const headerDoc = res.user;
        const col = res.col;

        if (headerDoc.exams.some(exam => exam.name === examID)) {
            return debugEnum.EXAM_ALREADY_EXISTS;
        }

        await col.updateOne(
            { _id: headerID },
            { $push: { exams: { name: examID, maxMarks: maxMarks } } }
        );

        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $push: { exams: { name: examID, marks: 0 } } }
                )
            );

        await Promise.all(updatePromises);

        return debugEnum.SUCCESS;
    }

    static async deleteExam(courseID, examID, instID) {

        const headerID = COURSE_HEADER_ID;
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const updatedCount = await col.updateOne({ _id: headerID }, { $pull: { exams: { name: examID } } });
        if (updatedCount.modifiedCount === 0) {
            return debugEnum.EXAM_DOES_NOT_EXIST;
        }
        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $pull: { exams: { name: examID } } }
                )
            );
        await Promise.all(updatePromises);
        return debugEnum.SUCCESS;
    }

    static async deleteQuiz(courseID, quizID, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        const headerID = COURSE_HEADER_ID;
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const updatedCount = await col.updateOne({ _id: headerID }, { $pull: { quizzes: { name: quizID } } });
        if (updatedCount.modifiedCount === 0) {
            return debugEnum.QUIZ_DOES_NOT_EXIST;
        }

        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $pull: { quizzes: { name: quizID } } }
                )
            );
        await Promise.all(updatePromises);
        return debugEnum.SUCCESS;
    }

    static async deleteAssignment(courseID, assignmentID, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        const headerID = COURSE_HEADER_ID;
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const updatedCount = await col.updateOne({ _id: headerID }, { $pull: { assignments: { name: assignmentID } } });
        if (updatedCount.modifiedCount === 0) {
            return debugEnum.ASSIGNMENT_DOES_NOT_EXIST;
        }
        const studentDocs = await col.find().toArray();
        const updatePromises = studentDocs
            .filter(doc => doc._id !== headerID)
            .map(doc =>
                col.updateOne(
                    { _id: doc._id },
                    { $pull: { assignments: { name: assignmentID } } }
                )
            );
        await Promise.all(updatePromises);
        return debugEnum.SUCCESS;
    }





    static async editAttendance(courseID, date, studentID, present, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const headerDoc = res.user;
        const attendanceIndex = headerDoc.attendance.findIndex(attendance => attendance.date === date);
        if (attendanceIndex === -1) {
            return debugEnum.ATTENDANCE_DATE_DOES_NOT_EXIST;
        }
        const data = await Central.getUser(studentID, courseID, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        }
        const student = data.user;
        let attendance = student.attendance;
        attendance[attendanceIndex].present = present;
        await col.updateOne({ _id: studentID }, { $set: { attendance: attendance } });
        return debugEnum.SUCCESS;
    }

    static async editQuizScore(courseID, quizID, studentID, score, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const headerDoc = res.user;
        const quizIndex = headerDoc.quizzes.findIndex(quiz => quiz.name === quizID);
        if (quizIndex === -1) {
            return debugEnum.QUIZ_DOES_NOT_EXIST;
        }

        const data = await Central.getUser(studentID, courseID, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        }
        const student = data.user;
        let quizzes = student.quizzes;
        quizzes[quizIndex].marks = score;
        await col.updateOne({ _id: studentID }, { $set: { quizzes: quizzes } });
        return debugEnum.SUCCESS;
    }

    static async editAssignmentScore(courseID, assignmentID, studentID, score, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const headerDoc = res.user;
        const assignmentIndex = headerDoc.assignments.findIndex(assignment => assignment.name === assignmentID);
        if (assignmentIndex === -1) {
            return debugEnum.ASSIGNMENT_DOES_NOT_EXIST;
        }
        const data = await Central.getUser(studentID, courseID, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        }
        const student = data.user;
        let assignments = student.assignments;
        assignments[assignmentIndex].marks = score;
        await col.updateOne({ _id: studentID }, { $set: { assignments: assignments } });
        return debugEnum.SUCCESS;
    }

    static async editExamScore(courseID, examID, studentID, score, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        const col = res.col;
        const headerDoc = res.user;
        const examIndex = headerDoc.exams.findIndex(exam => exam.name === examID);
        if (examIndex === -1) {
            return debugEnum.EXAM_DOES_NOT_EXIST;
        }
        const data = await Central.getUser(studentID, courseID, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        }
        const student = data.user;
        let exams = student.exams;
        exams[examIndex].marks = score;
        await col.updateOne({ _id: studentID }, { $set: { exams: exams } });
        return debugEnum.SUCCESS;
    }







    // get all the quiz ids of a particular course
    static async get_All_QuizIDs_Given_CourseID(courseID, instID) {
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res;
        }
        const headerDoc = res.user;
        // return {message : debugEnum.SUCCESS, quizzes : headerDoc.quizzes.map(quiz => quiz.name)};
        return {message : debugEnum.SUCCESS, quizzes : headerDoc.quizzes};
    }


    static async get_All_AssignmentIDs_Given_CourseID(courseID, instID) {

        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res;
        }
        const headerDoc = res.user;
        // return headerDoc.assignments.map(assignment => assignment.name);
        return {message : debugEnum.SUCCESS, assignments : headerDoc.assignments};
    }

    static async get_All_ExamIDs_Given_CourseID(courseID, instID) {

        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res;
        }
        const headerDoc = res.user;
        return {message : debugEnum.SUCCESS, exams : headerDoc.exams};
    }

    static async get_All_Attendance_Dates_Given_CourseID(courseID, instID) {
 
        const res = await Central.getUser(COURSE_HEADER_ID, courseID, instID);
        if (res.message !== debugEnum.SUCCESS) {
            return res;
        }
        const headerDoc = res.user;
        return {message : debugEnum.SUCCESS, dates : headerDoc.attendance};       
    }





    // get quiz score of all the studens of a particular quiz
    static async get_Quiz_Scores_Of_All_Students_Given_QuizID(courseID, quizID, instID) {

        const res = await Central.getCol(instID, courseID);
        const col = res.col;
        const students = (await col.find().toArray()).filter(student => student._id !== COURSE_HEADER_ID);

        const quizScores = students.map(student => {
            const quizIndex = student.quizzes.findIndex(quiz => quiz.name === quizID);
            return { studentID: student._id, score: student.quizzes[quizIndex] };
        });
        return quizScores;
    }

    // get all the assignment scores of a particular assignment
    static async get_Assignment_Scores_Of_All_Students_Given_AssignmentID(courseID, assignmentID, instID) {

        const res = await Central.getCol(instID, courseID);
        const col = res.col;
        const students = (await col.find().toArray()).filter(student => student._id !== COURSE_HEADER_ID);

        const assignmentScores = students.map(student => {
            const assignmentIndex = student.assignments.findIndex(assignment => assignment.name === assignmentID);
            return { studentID: student._id, score: student.assignments[assignmentIndex] };
        });
        return assignmentScores;
    }

    static async get_Exam_Scores_Of_All_Students_Given_ExamID(courseID, examID, instID) {
        const res = await Central.getCol(instID, courseID);
        const col = res.col;
        const students = (await col.find().toArray()).filter(student => student._id !== COURSE_HEADER_ID);

        const examScores = students.map(student => {
            const examIndex = student.exams.findIndex(exam => exam.name === examID);
            return { studentID: student._id, score: student.exams[examIndex] };
        });
        return examScores;
    }

    static async get_Attendance_Of_All_Students_Given_Date(courseID, date, instID) {
        const res = await Central.getCol(instID, courseID);
        const col = res.col;
        const students = (await col.find().toArray()).filter(student => student._id !== COURSE_HEADER_ID);

        const examScores = students.map(student => {
            const dateIndex = student.attendance.findIndex(attendance => attendance.name === date);
            return { studentID: student._id, attendance: student.attendance[dateIndex] };
        });
        return examScores;        
    }

    static async get_All_Course_Data_of_One_student(courseID, studentID, instID) {

        const res = await Central.getCol(instID, courseID);
        if (res.message !== debugEnum.SUCCESS) {
            return res;
        }
        const col = res.col;
        const student = await col.findOne({ _id: studentID });
        return student;
    }
}
