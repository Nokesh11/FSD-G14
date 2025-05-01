import { Router } from 'express';
import { debugEnum } from '../shared.js';
import { Central } from '../models/central_db.js';

export const app = Router();

/**
 * @swagger
 * /calendar/edit-event:
 *   post:
 *     summary: Edit or update events for a specific date
 *     tags:
 *       - Calendar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - events
 *               - date
 *             properties:
 *               events:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Exam Preparation", "Assignment Submission"]
 *               date:
 *                 type: string
 *                 example: "2025-05-05"
 *     responses:
 *       200:
 *         description: Events updated successfully for the specified date
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Success"
 *       401:
 *         description: Unauthorized or invalid user/session
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       404:
 *         description: User not found or invalid date format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
 */

app.post('/edit-event', async (req, res) => {
    if (req.session && req.session.authenticated === true) {
        const instID = req.session.instID;
        const { events, date } = req.body;
        console.log(events, date);
        const userID = req.session.userID;
        const type = req.session.type;
        const result = await Central.getUser(userID, type, instID);
        if (result.message !== debugEnum.SUCCESS) {
            return res.status(401).json({ message: result.message });
        }
        const col = result.col;
        let tasks = result.user.tasks;
        tasks[date] = events;
        if (tasks[date].length === 0) {
            delete tasks[date];
        }
        console.log(tasks);
        await col.updateOne({ _id: userID }, { $set: { tasks: tasks } });
        return res.status(200).json({ message: result.message });
    }
    return res.status(401).json({ message: "Unauthorized" });
});

/**
 * @swagger
 * /calendar/get-events:
 *   get:
 *     summary: Retrieve the events or tasks for the authenticated user
 *     tags:
 *       - Calendar
 *     responses:
 *       200:
 *         description: Events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "success"
 *                 tasks:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       type: string
 *                   example:
 *                     "2025-05-05": ["Exam Preparation", "Assignment Submission"]
 *       401:
 *         description: Unauthorized or invalid user/session
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
 */

app.get('/get-events', async (req, res) => {
    if (req.session && req.session.authenticated === true) {
        const instID = req.session.instID;
        const userID = req.session.userID;
        const type = req.session.type;
        const result = await Central.getUser(userID, type, instID);
        if (result.message !== debugEnum.SUCCESS) {
            return res.status(401).json({ message: result.message });
        }
        const user = result.user;
        const tasks = user.tasks;
        console.log("authorized - get-events");
        console.log(tasks);
        return res.status(200).json({ message: "success", tasks: tasks });
    }
    console.log("Unauthorized - get-events");
    return res.status(401).json({ message: "Unauthorized" });
});

