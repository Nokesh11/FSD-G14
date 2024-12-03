import { MongoClient, ObjectId } from 'mongodb';
import { MONGO_URL } from '../config.js';
import { debugEnum } from '../shared.js';

export class UserTree {
    constructor() {
        this.user = null;
        this.col = null;
        this.instDB = null;
        this.message = debugEnum.INVALID_INST_ID;
    }
}

export class ColTree {
    constructor() {
        this.col = null;
        this.instDB = null;
        this.message = debugEnum.INVALID_INST_ID;
    }
}

export function isUserTree(obj) {
    return obj.user !== undefined && obj.col !== undefined && obj.instDB !== undefined;
}

export class Central {
    static mongoClient;
    db;
    student_col;
    admin_col;
    ticket_col;
    token_col;
    config_col;
    config_doc;
    cluster_col;
    courses_col;

    constructor(db) {
        this.db = db;
        this.student_col = db.collection('student');
        this.admin_col = db.collection('admin');
        this.ticket_col = db.collection('ticket');
        this.token_col = db.collection('token');
        this.config_col = db.collection('config');
        this.config_doc = db.collection('config_doc');
        this.cluster_col = db.collection('cluster');
        this.courses_col = db.collection('courses');
    }

    static async init() {
        Central.mongoClient = new MongoClient(MONGO_URL);
        await Central.mongoClient.connect();
        console.log("DB connected");
    }

    static async getInstDB(instID) {
        const databasesList = await Central.mongoClient.db().admin().listDatabases();

        if (databasesList.databases.some(db => db.name === instID)) {
            return new Central(Central.mongoClient.db(instID));
        } else {
            return null;
        }
    }

    static async getCol(instID, colName) {
        let returnObj = new ColTree();
        const instDB = await Central.getInstDB(instID);
        if (instDB === null) {
            return returnObj;
        }
        returnObj.instDB = instDB;
        const colList = await instDB.db.listCollections().toArray();
        if (colList.some(col => col.name === colName)) {
            returnObj.col = instDB.db.collection(colName);
            returnObj.message = debugEnum.SUCCESS;
            return returnObj;
        }
        returnObj.message = debugEnum.COL_DOES_NOT_EXIST;
        return returnObj;
    }

    static async getUser(userID, userType, instID) {
        let returnObj = new UserTree();
        const data = await Central.getCol(instID, userType);
        returnObj.message = data.message;
        returnObj.instDB = data.instDB;
        returnObj.col = data.col;
        if (data.message !== debugEnum.SUCCESS) {
            return returnObj;
        } else {
            const user = await data.col.findOne({ _id: userID });
            if (user === null) {
                returnObj.message = debugEnum.INVALID_USER_ID;
                return returnObj;
            }
            returnObj.user = user;
            returnObj.message = debugEnum.SUCCESS;
            return returnObj;
        }
    }

    static async createInst(instID) {
        const databasesList = await Central.mongoClient.db().admin().listDatabases();
        if (!databasesList.databases.some(db => db.name === instID)) {
            const db = Central.mongoClient.db(instID);
            await Promise.all([
                db.createCollection('student'),
                db.createCollection('admin'),
                db.createCollection('ticket'),
                db.createCollection('token'),
                db.createCollection('config'),
                db.createCollection('cluster'),
                db.createCollection('courses')
            ]);

            const token_col = db.collection('token');
            await token_col.createIndex({ "createdAt": 1 }, { expireAfterSeconds: 3600 * 24 });
            return debugEnum.SUCCESS;
        } else {
            return debugEnum.INST_ID_ALREADY_EXISTS;
        }
    }
}