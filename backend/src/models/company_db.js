import mongodb from 'mongodb';
import { debugEnum } from "../shared";
import { Central } from "./central_db";
import { AuthDB } from "./auth_db";

const { Collection, ObjectId } = mongodb;

const INST_MAIN_HEADER = "__MAIN__";

class Company {
    static authCol = null;

    static async init() {
        const res = await Central.getCol(INST_MAIN_HEADER, "auth");
        if (res.message !== debugEnum.SUCCESS) {
            return res.message;
        }
        Company.authCol = res.col;
        return debugEnum.SUCCESS;
    }

    static async addInst(mail, password, instID) {
        // Currently TTL set to 1 day by default
        const res = await Central.createInst(instID);
        if (res !== debugEnum.SUCCESS) {
            return res;
        }
        Company.authCol.insertOne({ _id: new ObjectId(instID), passHash: AuthDB.hash(password) });
        return debugEnum.SUCCESS;
    }
}

module.exports = { Company };
