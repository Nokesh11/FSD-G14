import express from 'express';
import { AuthDB } from '../models/auth_db.js'
import { debugEnum } from '../shared.js';

export const app = express.Router();

/**
 * @swagger
 * /auth/verify-creds:
 *   post:
 *     summary: Verify user credentials and create a session
 *     tags:
 *       - Authentication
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
 *               - instID
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "student123"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "student"
 *               instID:
 *                 type: string
 *                 example: "IIITS"
 *     responses:
 *       200:
 *         description: Credentials verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Credentials verified successfully."
 *                 token:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 powers:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["createTicket", "viewGrades"]
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid credentials."
 */

app.post('/verify-creds', async (req, res) => {
    const { userID, password, type, instID } = req.body;
    const result = await AuthDB.verifyCreds(userID, password, type, instID);
    if (result.message === debugEnum.SUCCESS) {
        req.session.authenticated = true;
        req.session.type = type;
        req.session.instID = instID;
        req.session.userID = userID;
        req.session.powers = result.powers;
        return res.status(200).json({ 
            message: 'Credentials verified successfully.',
            token: result.token,
            powers: result.powers
        });
    } else {
        req.session.authenticated = false;
        return res.status(401).json({ message: 'Invalid credentials.' });
    }
});

/**
 * @swagger
 * /auth/verify-token:
 *   post:
 *     summary: Verify a user's authentication token and set session
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userID
 *               - token
 *               - type
 *               - instID
 *             properties:
 *               userID:
 *                 type: string
 *                 example: "student123"
 *               token:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *               type:
 *                 type: string
 *                 enum: [student, faculty, admin]
 *                 example: "student"
 *               instID:
 *                 type: string
 *                 example: "IIITS"
 *     responses:
 *       200:
 *         description: Valid token and session established
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Valid token"
 *                 powers:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["createTicket", "viewGrades"]
 *       401:
 *         description: Invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid token"
 */

app.post('/verify-token', async (req, res) => {
    console.log("BEFORE : " , req.session);
    const { userID, token, type, instID } = req.body;
    const result = await AuthDB.verifyToken(userID, token, type, instID);
    if (result.message === debugEnum.SUCCESS) {
        req.session.authenticated = true;
        req.session.type = type;
        req.session.instID = instID;
        req.session.userID = userID;
        req.session.powers = result.powers;
        console.log('token-veified', req.session);
        res.status(200).json({
            message: 'Valid token',
            powers: result.powers
        });
    } else {
        req.session.authenticated = false;
        res.status(401).json({ message: 'Invalid token' });
    }
});


/**
 * @swagger
 * /auth/logout:
 *   get:
 *     summary: Log out the current user by clearing session authentication
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Successfully logged out
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logged out"
 */

app.get('/logout', (req, res) => {
    req.session.authenticated = false;
    res.status(200).json({ message: 'Logged out' });
});