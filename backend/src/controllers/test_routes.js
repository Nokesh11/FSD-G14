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
    req.session.userID = '12345';
    req.session.type = 'faculty';  
  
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
    req.session.instID = 'IIITS';
    req.session.userID = '6969';
    req.session.type = 'admin';  
  
    res.send('Session set!');
});
