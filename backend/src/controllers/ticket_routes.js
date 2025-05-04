import express from 'express';
import { admin_type, debugEnum, powerType } from '../shared.js';
import { Central } from '../models/central_db.js';
import { TicketDB } from '../models/tickets_db.js';
import {redisClient} from "../app.js"

export const app = express.Router();

// Cache TTL (in seconds)
const TICKET_TTL = 60 * 5;  // 5 minutes

// Helper to build cache key
const ticketKey = (instID, ticketID) => `ticket:${instID}:${ticketID}`;
const ticketsListKey = (instID, userID) => `tickets:list:${instID}:${userID}`;
/**
 * @swagger
 * /ticket/create-ticket:
 *   post:
 *     summary: Create a new support ticket
 *     description: Creates a new support ticket for users, which is sent to an admin. Admins are not allowed to create tickets.
 *     tags:
 *       - Tickets
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - body
 *               - toID
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Issue with course registration"
 *                 description: The title or subject of the ticket.
 *               body:
 *                 type: string
 *                 example: "I'm unable to register for the new course."
 *                 description: Detailed description of the issue.
 *               toID:
 *                 type: string
 *                 example: "admin123"
 *                 description: The ID of the admin the ticket is being sent to.
 *     responses:
 *       200:
 *         description: Ticket created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket created successfully"
 *       401:
 *         description: Unauthorized or invalid recipient (e.g., if the user is not logged in or authenticated)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       403:
 *         description: Admins cannot create tickets
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Admins cannot create tickets"
 *       404:
 *         description: The recipient (toID) does not exist or is not an admin
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "ToID is not an admin or does not exist"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred. Please try again later."
 */


app.post('/create-ticket', async (req, res) => {
    if (req.session.authenticated === true) {
        const instID = req.session.instID;
        const userID = req.session.userID;
        const type = req.session.type;
        if (type !== admin_type) {
            const { body, title, toID } = req.body;

            const result = await Central.getUser(toID, admin_type, instID);
            if (result.message !== debugEnum.SUCCESS) {
                return res.status(401).send({ message: "ToID is not an admin or does not exist" });
            }

            const ticket_col = result.instDB.ticket_col;
            const ticketID = TicketDB.genTicketID(userID, toID);
            await ticket_col.insertOne({ _id: ticketID, body: body, title: title, status: 'Open' });

            let col = (await Central.getCol(instID, type)).col;
            await col.updateOne({ _id: userID }, { $push: { active_tickets: ticketID } });

            col = (await Central.getCol(instID, admin_type)).col;
            await col.updateOne({ _id: toID }, { $push: { active_tickets: ticketID } });

            // Invalidate cache for this ticket (probably none yet)
            await redisClient.del(ticketKey(instID, ticketID));

            // If you cache a listing like ticket:list:{instID}, invalidate that too:
            await redisClient.del(`ticket:list:${instID}`);

            return res.status(200).send({ message: "Ticket created successfully" });
        } else {
            return res.status(401).send({ message: "Admins cannot create tickets" });
        }
    }
    return res.status(401).send({ message: "Unauthorized" });
});

/**
 * @swagger
 * /ticket/update-ticket-status:
 *   post:
 *     summary: Update the status of a support ticket
 *     description: Allows a user to update the status of a support ticket they are assigned to. 
 *                  The user can only update tickets assigned to them and must be authenticated.
 *     tags:
 *       - Tickets
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ticketID
 *               - status
 *             properties:
 *               ticketID:
 *                 type: string
 *                 example: "user1234-admin5678"
 *                 description: The unique ID of the ticket being updated.
 *               status:
 *                 type: string
 *                 example: "Resolved"
 *                 description: The new status of the ticket. Valid statuses could be "Open", "In Progress", or "Resolved".
 *     responses:
 *       200:
 *         description: Ticket status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket status updated successfully"
 *       401:
 *         description: Unauthorized access (either user is not authenticated or ticket does not exist/assigned to the user)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket does not exist"  # Or "Ticket is not assigned to you" in other cases
 *       404:
 *         description: Ticket not found or invalid ticket ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket does not exist"
 *       403:
 *         description: Forbidden access (user trying to update a ticket not assigned to them)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket is not assigned to you"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred. Please try again later."
 */

app.post('/update-ticket-status', async (req, res) => {
    if (req.session.authenticated === true) {
        const { ticketID, status } = req.body;
        const instID = req.session.instID;
        const ticket = await TicketDB.getTicket(ticketID, instID);
        if (ticket == null) {
            return res.status(401).send({ message: "Ticket does not exist" });
        }
        else if (req.session.userID !== ticketID.split('_')[1].split('-')[0]) {
            return res.status(401).send({ message: "Ticket is not assigned to you" });
        }
        await TicketDB.changeTicketStatus(ticketID, status, instID);
        await redisClient.del(ticketKey(instID, ticketID));

        return res.status(200).send({ message: "Ticket status updated successfully" });
    }
    return res.status(401).send({ message: "Unauthorized" });
});


/**
 * @swagger
 * /ticket/get-tickets:
 *   get:
 *     summary: Get a user's active and resolved tickets
 *     description: Retrieves a list of active and resolved tickets for the authenticated user. The user must be logged in.
 *     tags:
 *       - Tickets
 *     responses:
 *       200:
 *         description: Successfully retrieved the user's active and resolved tickets
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 active_tickets:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "user1234-admin5678"
 *                   description: List of active ticket IDs assigned to the user.
 *                 resolved_tickets:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: "user1234-admin5678"
 *                   description: List of resolved ticket IDs for the user.
 *       401:
 *         description: Unauthorized access (user not authenticated)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred. Please try again later."
 */

app.get('/get-tickets', async (req, res) => {
    if (req.session.authenticated === true) {
        console.log("get-tickets is called");
        const instID = req.session.instID;
        const userID = req.session.userID;
        const type = req.session.type;
        const result = await Central.getCol(instID, type);
        if (result.col) {
            const user = await result.col.findOne({ _id: userID });
            return res.status(200).send({ active_tickets: user.active_tickets, resolved_tickets: user.resolved_tickets });
        }
        return res.status(401).send({ message: result.message });
    }
});

// Insecure, have to verifu if the ticket is assigned to the user who is requesting for it.
// Have to work on the security of this route.

/**
 * @swagger
 * /ticket/get-ticket-details:
 *   post:
 *     summary: Get details of a specific ticket
 *     tags:
 *       - Tickets
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ticketID
 *             properties:
 *               ticketID:
 *                 type: string
 *                 example: "ticket_12345-67890"
 *     responses:
 *       200:
 *         description: Ticket details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ticket:
 *                   type: object
 *                   description: The details of the requested ticket
 *                   example:
 *                     _id: "ticket_12345-67890"
 *                     title: "Issue with registration"
 *                     body: "I'm unable to register for the course."
 *                     status: "Open"
 *       401:
 *         description: Ticket does not exist or user is not authorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Ticket does not exist"
 *       403:
 *         description: Unauthorized access
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 */

app.post('/get-ticket-details', async (req, res) => {
    if (req.session.authenticated === true) {
        const ticketID = req.body.ticketID;
        const instID = req.session.instID;
        const key = ticketKey(instID, ticketID);
        const cached = await redisClient.get(key);

        if (cached) {
            // cache is a JSON string
            return res.status(200).json({ ticket: JSON.parse(cached), cached: true });
        }

        const ticket = await TicketDB.getTicket(ticketID, instID);
        if (ticket == null) {
            return res.status(401).send({ message: "Ticket does not exist" });
        }
        await redisClient.setEx(key, TICKET_TTL, JSON.stringify(ticket));
        return res.status(200).json({ ticket, cached: false });
    }
});
