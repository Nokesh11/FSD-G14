import { ObjectId } from 'mongodb';
import { Central } from './central_db.js';
import { debugEnum, powerType } from '../shared.js';
import { AuthDB } from './auth_db.js';

export class AdminDB {
    static async changePassword(userID, password, type, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            const col = data.col;
            const passHash = AuthDB.hash(password);
            await col.updateOne({ _id: userID }, { $set: { passHash: passHash } });
            return debugEnum.SUCCESS;
        }
    }

    static async createUser(userID, password, type, instID) {
        const data = await Central.getUser(userID, type, instID);

        if (data.message === debugEnum.INVALID_USER_ID) {
            const passHash = AuthDB.hash(password);
            await data.col.insertOne({
                _id: userID,
                passHash: passHash,
                powers: [],
                courses: [],
                curSem: 1,
                active_tickets: [],
                resolved_tickets: [],
                tasks: []
            });
            return debugEnum.SUCCESS;
        } else {
            if (data.message === debugEnum.SUCCESS) {
                return debugEnum.USER_ALREADY_EXISTS;
            } else {
                return data.message;
            }
        }
    }

    static async deleteUser(userID, type, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            await data.col.deleteOne({ _id: userID });
            return debugEnum.SUCCESS;
        }
    }

    static async deleteToken(token, instDB) {
        const res = await instDB.token_col.deleteOne({ _id: token });
        if (res.deletedCount === 0) {
            return debugEnum.INVALID_TOKEN;
        }
        return debugEnum.SUCCESS;
    }

    static async givePowers(userID, type, instID, power) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            let powers = data.user.powers;
            powers.push(power);
            await data.col.updateOne({ _id: userID }, { $set: { powers: powers } });
            return debugEnum.SUCCESS;
        }
    }

    static async removePowers(userID, type, power, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            let powers = data.user.powers;
            const index = powers.indexOf(power);
            if (index === -1) {
                return debugEnum.POWER_DOES_NOT_EXIST;
            }
            powers.splice(index, 1);
            await data.col.updateOne({ _id: userID }, { $set: { powers: powers } });
            return debugEnum.SUCCESS;
        }
    }

    static async assignCoursesToUser(userID, type, courses, instID) {
        const data = await Central.getUser(userID, type, instID);
        if (data.message !== debugEnum.SUCCESS) {
            return data.message;
        } else {
            await data.col.updateOne({ _id: userID }, { $set: { courses: courses } });
            // iterate through courses
            for (const course of courses) {
                // console.log("course", course);
                var col = (await Central.getCol(instID, course));
                console.log(col.message);
                col = col.col;
                var doc = await col.findOne({ _id: userID });
                if (doc === null){
                    await col.insertOne({ _id: userID, exams: [] , attendance: [] , quizzes : [], assignments : [] });
                }
            }
            return debugEnum.SUCCESS;
        }
    }

    // Uncomment and implement if needed
    // static async getPowers(userID, type, instID) {
    //     const data = await Central.getUser(userID, type, instID);
    //     if (data.message !== debugEnum.SUCCESS) {
    //         return data.message;
    //     } else {
    //         return data.user.powers;
    //     }
    // }
}
