import express from 'express';
import { admin_type, debugEnum, faculty_type, powerType } from '../shared.js';
import { AdminDB } from '../models/admin_db.js';
import { Central } from '../models/central_db.js';
import { Admin } from 'mongodb';

export const app = express.Router();

// edit user details including courses, sem etc..
/**
 * @swagger
 * /admin/create-user:
 *   post:
 *     summary: Create a new user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - password
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "faculty456"
 *               password:
 *                 type: string
 *                 example: "securePass123"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *     responses:
 *       200:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User created successfully."
 *       401:
 *         description: Unauthorized or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/create-user', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.CREATE_USER)) {
        const instID = req.session.instID;
        const { userID, password, type } = req.body;
        const result = await AdminDB.createUser(userID, password, type, instID);
        if (result === debugEnum.SUCCESS) {
            if (type === faculty_type)
            {
                await AdminDB.givePowers(userID, type, instID, powerType.EDIT_EXAM_SCORES);
                await AdminDB.givePowers(userID, type, instID, powerType.EDIT_ASSIGNMENT_SCORES);
                await AdminDB.givePowers(userID, type, instID, powerType.EDIT_QUIZ_SCORES);
                await AdminDB.givePowers(userID, type, instID, powerType.EDIT_ATTENDANCE);
                await AdminDB.givePowers(userID, type, instID, powerType.ADD_QUIZ);
                await AdminDB.givePowers(userID, type, instID, powerType.ADD_EXAM);
                await AdminDB.givePowers(userID, type, instID, powerType.ADD_ASSIGNMENT);
                await AdminDB.givePowers(userID, type, instID, powerType.DELETE_QUIZ);
                await AdminDB.givePowers(userID, type, instID, powerType.DELETE_EXAM);
                await AdminDB.givePowers(userID, type, instID, powerType.DELETE_ASSIGNMENT);
            }
            else if (type === admin_type) 
            {
                for (const [key, power] of Object.entries(powerType)) {
                    await AdminDB.givePowers(userID, type, instID, power);
                }  
            }
            return res.status(200).json({ message: 'User created successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/delete-user:
 *   post:
 *     summary: Delete a user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "student123"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "student"
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User deleted successfully."
 *       401:
 *         description: Unauthorized or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/delete-user', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.DELETE_USER)) {
        const instID = req.session.instID;
        const { userID, type } = req.body;
        const result = await AdminDB.deleteUser(userID, type, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'User deleted successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/change-password:
 *   post:
 *     summary: Change a user's password (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - password
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "faculty456"
 *               password:
 *                 type: string
 *                 example: "newSecurePassword"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Password changed successfully."
 *       401:
 *         description: Unauthorized or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/change-password', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.CHANGE_PASSWORD)) {
        const instID = req.session.instID;
        const { userID, password, type } = req.body;
        const result = await AdminDB.changePassword(userID, password, type, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Password changed successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/give-powers:
 *   post:
 *     summary: Grant a specific power to a user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *               - power
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "faculty456"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *               power:
 *                 type: string
 *                 example: "EDIT_QUIZ_SCORES"
 *     responses:
 *       200:
 *         description: Powers given successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Powers given successfully."
 *       401:
 *         description: Unauthorized or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/give-powers', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.EDIT_POWERS)) {
        const instID = req.session.instID;
        const { userID, type, power } = req.body;
        const result = await AdminDB.givePowers(userID, type, instID, power);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Powers given successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/remove-powers:
 *   post:
 *     summary: Remove a specific power from a user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *               - power
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "faculty456"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *               power:
 *                 type: string
 *                 example: "EDIT_QUIZ_SCORES"
 *     responses:
 *       200:
 *         description: Powers removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Powers removed successfully."
 *       401:
 *         description: Unauthorized or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */


app.post('/remove-powers', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.EDIT_POWERS)) {
        const instID = req.session.instID;
        const { userID, power, type } = req.body;
        const result = await AdminDB.removePowers(userID, type, power, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Powers removed successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/get-powers:
 *   post:
 *     summary: Retrieve all powers assigned to a specific user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "faculty456"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *     responses:
 *       200:
 *         description: User powers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 powers:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["EDIT_QUIZ_SCORES", "VIEW_GRADES"]
 *       401:
 *         description: Unauthorized access or invalid user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/get-powers', async (req, res) => {
    console.log("get-powers is called");
    console.log(req.session && req.session.powers);
    if (req.session && req.session.authenticated === true && req.session.powers.includes(powerType.VIEW_POWERS)) {
        const { userID, type } = req.body;
        const instID = req.session.instID;
        const result = await Central.getUser(userID, type, instID);
        if (result.message !== debugEnum.SUCCESS) {
            return res.status(401).json({ message: result.message });
        }
        // console.log("POWERS", result.user && result.user.powers);
        return res.status(200).json({ message: "Success", powers: result.user && result.user.powers });
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/get-all-users:
 *   post:
 *     summary: Retrieve all users of a specific type from the institution (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       userID:
 *                         type: string
 *                         example: "faculty001"
 *                       type:
 *                         type: string
 *                         example: "faculty"
 *                       powers:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: ["EDIT_EXAM_SCORES", "VIEW_GRADES"]
 *       401:
 *         description: Unauthorized access or error retrieving users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/get-all-users', async (req, res) => {
    if (req.session.authenticated === true && req.session.type === admin_type) {
        const instID = req.session.instID;
        const { type } = req.body
        const result = await Central.getCol(instID, type);
        if (result.message === debugEnum.SUCCESS) {
            const users = await result.col.find().toArray();
            return res.status(200).json({ message: "Success", users: users });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/get-user:
 *   post:
 *     summary: Retrieve a specific user's information (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "admin001"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "faculty"
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 user:
 *                   type: object
 *                   properties:
 *                     userID:
 *                       type: string
 *                       example: "faculty202"
 *                     type:
 *                       type: string
 *                       example: "faculty"
 *                     powers:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["EDIT_EXAM_SCORES", "VIEW_GRADES"]
 *       401:
 *         description: Unauthorized access or user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */

app.post('/get-user', async (req, res) => {
    if (req.session.authenticated === true && req.session.type === admin_type) {
        const instID = req.session.instID;
        const { userID, type } = req.body
        const result = await Central.getUser(userID, type, instID);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: "Success", user: result.user });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});

/**
 * @swagger
 * /admin/get-user:
 *   post:
 *     summary: Retrieve detailed information of a specific user (admin only)
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - type
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "student789"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "student"
 *     responses:
 *       200:
 *         description: User details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 user:
 *                   type: object
 *                   properties:
 *                     userID:
 *                       type: string
 *                       example: "student789"
 *                     type:
 *                       type: string
 *                       example: "student"
 *                     powers:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["VIEW_GRADES", "SUBMIT_ASSIGNMENT"]
 *       401:
 *         description: Unauthorized access or user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You do not have the required permissions."
 */


// Very very very bad code over here (in terms of functionality)
// this is just replacing the current courses with the new ones
// it isn't giving a fuck about deleting the user's scores in quizzes, assignments etc.
app.post('/assign-courses', async (req, res) => {
    if (req.session.authenticated === true && req.session.type === admin_type) {
        const instID = req.session.instID;
        const { userID, type, courses } = req.body;
        const result = await AdminDB.assignCoursesToUser(userID, type, courses, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Courses assigned successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    } else {
        return res.status(401).json({ message: 'You do not have the required permissions.' });
    }
});