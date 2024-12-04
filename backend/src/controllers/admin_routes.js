import express from 'express';
import { admin_type, debugEnum, faculty_type, powerType } from '../shared.js';
import { AdminDB } from '../models/admin_db.js';
import { Central } from '../models/central_db.js';
import { Admin } from 'mongodb';

export const app = express.Router();

// edit user details including courses, sem etc..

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