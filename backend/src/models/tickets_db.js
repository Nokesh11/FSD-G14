import mongodb from 'mongodb';
import { Central } from './central_db.js';
import { admin_type, debugEnum, faculty_type, student_type } from '../shared.js';

const { ObjectId } = mongodb;

const CLOSED_TICKET_STATUS_STRING = "Closed";

function Ticket(fromID, from_userType, toID, tag, title, body, stages, curStage, department) {
    this.fromID = fromID;
    this.from_userType = from_userType;
    this.toID = toID;
    this.tag = tag;
    this.title = title;
    this.body = body;
    this.stages = stages;
    this.curStage = curStage;
    this.department = department;
}

export class TicketDB {
    static async createTicket(ticket, instID) {
        const data = await Central.getUser(ticket.fromID, ticket.from_userType, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            const instDB = data.instDB;
            const col = data.col;
            while (true) {
                const ticketID = this.genTicketID(ticket.fromID, ticket.toID);
                const ticketDoc = await instDB.ticket_col.findOne({ '_id': ticketID });
                if (ticketDoc === null) {
                    ticket._id = ticketID;
                    await instDB.ticket_col.insertOne(ticket);
                    let currentTickets = data.user.active_tickets;
                    currentTickets.push(ticketID);
                    await col.updateOne({ _id: ticket.fromID }, { $set: { active_tickets: currentTickets } });
                    return ticketID;
                }
            }
        }
    }

    static genTicketID(fromID, toID) {
        const now = new Date();
        const timeStamp = `${now.getMonth() + 1}.${now.getDate()}.${now.getFullYear()}-${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        return `${fromID}_${toID}-${timeStamp}`;
    }

    // static async changeStage(ticketID, stage, instID) {
    //     const instDB = await Central.getInstDB(instID);
    //     if (instDB == null) {
    //         return debugEnum.INVALID_INST_ID;
    //     }
    //     const ticket = await instDB.ticket_col.findOne({ '_id': ticketID });
    //     if (ticket === null) {
    //         return debugEnum.INVALID_TICKET_ID;
    //     }
    //     if (ticket.stages.includes(stage)) {
    //         await instDB.ticket_col.updateOne({ '_id': ticketID }, { $set: { curStage: stage } });
    //         if (stage === CLOSED_TICKET_STATUS_STRING) {
    //             const data = await Central.getUser(ticket.fromID, ticket.from_userType, instID);
    //             if (data.message === debugEnum.SUCCESS) {
    //                 const col = data.col;
    //                 let active_tickets = data.user.active_tickets;
    //                 let resolvedTickets = data.user.resolved_tickets;
    //                 resolvedTickets.push(ticketID);
    //                 const index = active_tickets.indexOf(ticketID);
    //                 active_tickets.splice(index, 1);
    //                 await col.updateOne({ '_id': ticket.fromID }, { $set: { active_tickets: active_tickets, resolved_tickets: resolvedTickets } });
    //                 return debugEnum.SUCCESS;
    //             } else {
    //                 return data.message;
    //             }
    //         }
    //     }
    //     return debugEnum.INVALID_TICKET_STAGE;
    // }

    static async changeTicketStatus(ticketID, stage, instID) {
        const fromID = ticketID.split('_')[0];
        const toID = ticketID.split('-')[0].split('_')[1];
        const instDB = await Central.getInstDB(instID);
        const ticket_col = instDB.ticket_col;
        await ticket_col.updateOne({ '_id': ticketID }, { $set: { status: stage } });
        if (stage === CLOSED_TICKET_STATUS_STRING) {
            var out = await Central.getUser(fromID, student_type, instID);
            if (out.message != debugEnum.SUCCESS){
                out = await Central.getUser(fromID, faculty_type, instID);
            } 
            var user = out.user;
            var col = out.col;
            let active_tickets = user.active_tickets;
            let resolvedTickets = user.resolved_tickets;
            resolvedTickets.push(ticketID);
            let index = active_tickets.indexOf(ticketID);
            active_tickets.splice(index, 1);
            await col.updateOne({ '_id': fromID }, { $set: { active_tickets: active_tickets, resolved_tickets: resolvedTickets } });

            out = await Central.getUser(toID, admin_type, instID);
            user = out.user;
            col = out.col;
            active_tickets = user.active_tickets;
            resolvedTickets = user.resolved_tickets;
            resolvedTickets.push(ticketID);
            index = active_tickets.indexOf(ticketID);
            active_tickets.splice(index, 1);
            await col.updateOne({ '_id': toID }, { $set: { active_tickets: active_tickets, resolved_tickets: resolvedTickets } });
        }
    }

    static async getTicket(ticketID, instID) {
        const instDB = await Central.getInstDB(instID);
        const ticket = await instDB?.ticket_col.findOne({ '_id': ticketID }) || null;
        return ticket;
    }

    static async getActiveTicketIDs(userID, type, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return null;
        } else {
            return data.user.active_tickets;
        }
    }

    static async getResolvedTicketIDs(userID, type, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return null;
        } else {
            return data.user.resolved_tickets;
        }
    }
}
