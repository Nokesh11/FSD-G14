import { Router } from "express";

export const app = Router();


/**
 * @swagger
 * /test/test-student-session:
 *   get:
 *     summary: Set up a test session
 *     tags:
 *       - Testing
 *     responses:
 *       200:
 *         description: Session set successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Session set!'
 */


app.get('/test-student-session', (req, res) => {
    req.session.authenticated = true;
    req.session.instID = 'IIITS';
    req.session.userID = '4545';
    req.session.cookie = {
        path: '/',
        _expires: "2025-08-11T18:00:28.882Z",
        originalMaxAge: 604800000,
        httpOnly: true,
        secure: false
    },
    req.session.powers = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; // All powers for testing
    req.session.type = 'student';  
  
    res.send('Session set!');
});

/**
 * @swagger
 * /test/test-faculty-session:
 *   get:
 *     summary: Set up a test session
 *     tags:
 *       - Testing
 *     responses:
 *       200:
 *         description: Session set successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Session set!'
 */
app.get('/test-faculty-session', (req, res) => {
    req.session.authenticated = true;
    req.session.instID = 'IIITS';
    req.session.userID = '1234';
    req.session.cookie = {
        path: '/',
        _expires: "2025-08-11T18:00:28.882Z",
        originalMaxAge: 604800000,
        httpOnly: true,
        secure: false
      },
    req.session.type = 'faculty';  
    req.session.powers = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; // All powers for testing
  
    res.send('Session set!');
});

/**
 * @swagger
 * /test/test-admin-session:
 *   get:
 *     summary: Set up a test session
 *     tags:
 *       - Testing
 *     responses:
 *       200:
 *         description: Session set successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Session set!'
 */
app.get('/test-admin-session', (req, res) => {
    req.session.authenticated = true;
    req.session.cookie = {
        path: '/',
        _expires: "2025-08-11T18:00:28.882Z",
        originalMaxAge: 604800000,
        httpOnly: true,
        secure: false
      },
    req.session.instID = 'IIITS';
    req.session.userID = '6969';
    req.session.type = 'admin';  
    req.session.powers = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; // All powers for testing
  
    res.send('Session set!');
});
