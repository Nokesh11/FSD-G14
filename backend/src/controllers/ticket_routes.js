import express from 'express';
import { admin_type, debugEnum, powerType } from '../shared.js';
import { Central } from '../models/central_db.js';
import { TicketDB } from '../models/tickets_db.js';

export const app = express.Router();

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
            await ticket_col.insertOne({ _id: ticketID, body: body, title: title, status : 'Open' });

            let col = (await Central.getCol(instID, type)).col;
            await col.updateOne({ _id: userID }, { $push: { active_tickets: ticketID } });

            col = (await Central.getCol(instID, admin_type)).col;
            await col.updateOne({ _id: toID }, { $push: { active_tickets: ticketID } });

            return res.status(200).send({ message: "Ticket created successfully" });
        } else {
            return res.status(401).send({ message: "Admins cannot create tickets" });
        }
    }
    return res.status(401).send({ message: "Unauthorized" });
});

app.post('/update-ticket-status', async(req, res) => {
    if (req.session.authenticated === true)
    {
        const instID = req.body.instID;
        const ticketID = req.body.ticketID;
        const status = req.body.status;
        const ticket = await Central.getTicket(ticketID, instID);
        if (ticket == null) {
            return res.status(401).send({ message: "Ticket does not exist" });
        }
        else if (req.session.userID !== ticketID.split('_')[1].split('-')[0])
        {
            return res.status(401).send({ message: "Ticket is not assigned to you" });
        }
        const result = await TicketDB.changeStage(ticketID, status, instID);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).send({ message: "Ticket status updated successfully" });
        }
        return res.status(401).send({ message: result });
    }
});

app.get('/get-tickets', async(req, res) => {
    if (req.session.authenticated === true)
    {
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
app.post('/get-ticket-details', async(req, res) => {
    if (req.session.authenticated === true)
    {
        const ticketID = req.body.ticketID;
        const instID = req.body.instID;
        const ticket = await TicketDB.getTicket(ticketID, instID);
        if (ticket == null) {
            return res.status(401).send({ message: "Ticket does not exist" });
        }
        return res.status(200).send({ ticket: ticket });
    }
});
