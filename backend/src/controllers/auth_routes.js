import express from 'express';
import { AuthDB } from '../models/auth_db.js'
import { debugEnum } from '../shared.js';

export const app = express.Router();

app.post('/verify-creds', async (req, res) => {
    const { userID, password, type, instID } = req.body;
    const result = await AuthDB.verifyCreds(userID, password, type, instID);
    if (result.message === debugEnum.SUCCESS) {
        req.session.authenticated = true;
        req.session.type = type;
        req.session.instID = instID;
        req.session.userID = userID;
        req.session.powers = result.powers;
        console.log("Authenticated", req.session.authenticated);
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

app.post('/verify-token', async (req, res) => {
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

app.get('/logout', (req, res) => {
    req.session.authenticated = false;
    res.status(200).json({ message: 'Logged out' });
});