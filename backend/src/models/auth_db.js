import crypto from 'crypto';
import { powerType, debugEnum } from '../shared.js';
import { TOKEN_CHAR_SET, TOKEN_LENGTH, SALT, SALTING_ROUNDS } from '../config.js';
import mongodb from 'mongodb';
import { Central } from './central_db.js';

const { ObjectId, Condition } = mongodb;
export class VerifyRes {
    constructor(message, token = null, powers = null) {
        this.token = token;
        this.message = message;
        this.powers = powers;
    }
}

export class setTokenRes {
    constructor(token = null, message) {
        this.token = token;
        this.message = message;
    }
}

export class AuthDB {
    static async verifyCreds(userID, password, type, instID) {
        const returnObj = new VerifyRes(debugEnum.SUCCESS, null, null);
        const data = await Central.getCol(instID, type);
        if (data.message !== debugEnum.SUCCESS) {
            returnObj.message = data.message;
            return returnObj;
        }
        const col = data.col;
        const passHash = AuthDB.hash(password);
        const user = await col.findOne({ _id: userID, passHash: passHash });

        if (user === null) {
            returnObj.message = debugEnum.INVALID_CREDENTIALS;
            return returnObj;
        }
        const tokenSetRes = await AuthDB.setToken(userID, type, instID);
        if (tokenSetRes.message !== debugEnum.SUCCESS) {
            returnObj.message = tokenSetRes.message;
            return returnObj;
        }
        returnObj.powers = user.powers;
        returnObj.token = tokenSetRes.token;
        return returnObj;
    }

    static async verifyToken(userID, token, type, instID) {
        const returnObj = new VerifyRes(debugEnum.SUCCESS, null, null);
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            returnObj.message = data.message;
            return returnObj;
        }
        const instDB = data.instDB;
        const tokenHash = AuthDB.hash(token);
        const tokenDoc = await instDB.token_col.findOne({ _id: tokenHash, userID: userID });

        if (tokenDoc === null) {
            returnObj.message = debugEnum.INVALID_TOKEN;
            return returnObj;
        }

        returnObj.powers = data.user.powers;
        console.log(returnObj.powers);
        return returnObj;
    }

    static genToken() {
        let token = "";
        for (let i = 0; i < TOKEN_LENGTH; i++) {
            token += TOKEN_CHAR_SET.charAt(Math.floor(Math.random() * TOKEN_CHAR_SET.length));
        }
        return token;
    }

    static async setToken(userID, type, instID) {
        const returnObj = new setTokenRes(null, debugEnum.SUCCESS);
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            returnObj.message = data.message;
            return returnObj;
        } else {
            while (true) {
                const token = AuthDB.genToken();
                const tokenHash = AuthDB.hash(token);
                const tokenDoc = await data.instDB.token_col.findOne({ _id: tokenHash });
                if (tokenDoc === null) {
                    // Automatically delete this document after a certain time.
                    await data.instDB.token_col.insertOne({
                        _id: tokenHash,
                        userID: userID,
                        createdAt: new Date()
                    });
                    returnObj.token = token;
                    return returnObj;
                }
            }
        }
    }

    static hash(input) {
        return crypto.pbkdf2Sync(input, SALT, SALTING_ROUNDS, 64, 'sha512').toString('hex');
    }
}