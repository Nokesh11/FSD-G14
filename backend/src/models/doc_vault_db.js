import { FILES_MASTER_PATH } from '../config.js';
import { debugEnum } from '../shared.js';
import { readdir, rename, mkdir, rm } from 'fs/promises';
import { join, basename } from 'path';
import { unlink } from 'fs';
import { access, constants } from 'fs/promises';

class Helper {

    static async folderExists(path){
        try {
            await access(path, constants.F_OK); // Check if the path exists
            return true;
        } catch {
            return false;
        }
    }

    static async parseDir(path, userID, instID){
        
        const realPath = join(FILES_MASTER_PATH, instID, userID, path);
        const entries = await readdir(realPath, { withFileTypes: true });
        const name = !path ? "Root" : basename(path);
        
        const folderData = {
            name: name,
            path: path,
            userId: userID,
            childFolders: [],
            childFiles: [],
        };

        for (const entry of entries) {

            const relativePath = join(path, entry.name);

            if (entry.isDirectory()) {
              
                const folderStructure = await Helper.parseDir(relativePath, userID, instID);
              
                folderData.childFolders.push({
                    name: entry.name,
                    path: relativePath,
                    userId: userID,
                    childFolders: folderStructure.childFolders,
                    childFiles: folderStructure.childFiles,
                });

            } else if (entry.isFile()) {
              
                folderData.childFiles.push({
                    fileName: entry.name,
                    filePath: relativePath,
                });
            }
        }

        return folderData;
    }
}

export class DocVaultDB {

    static async createFolder(instID, userID, folderName, path) {
        const folderPath = join(FILES_MASTER_PATH, instID, userID, path);

        try {
            await mkdir(join(folderPath, folderName), { recursive: true });
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }

    static async getStructure(instID, userID) {
        const folderPath = join(FILES_MASTER_PATH, instID, userID);
        if (await Helper.folderExists(folderPath)) {
            return {"message" : debugEnum.SUCCESS, "structure" :  await Helper.parseDir("", userID, instID)};
        }
        else {
            return {"message" : debugEnum.SUCCESS, "structure" : {}};
        }
    }

    static async uploadFile(instID, path, file, userID) {
        // will work on this later
    }

    static async getFile(instID, path, userID) {
        // will work on this later
    }

    static async rename(instID, path, newName, userID) {
        let realPath = join(FILES_MASTER_PATH, instID, userID, path);
        let newPath = join(FILES_MASTER_PATH, instID, userID, newName);
        try {
            await rename(realPath, newPath);
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }


    static async deleteFolder(instID, path, userID) {
        let realPath = join(FILES_MASTER_PATH, instID, userID, path);
        try {
            await rm(realPath, { recursive: true, force: true });
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }

    static async deleteFile(instID, path, userID) {
        let realPath = join(FILES_MASTER_PATH, instID, userID, path);
        try {
            unlink(realPath);
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }
}

if (await Helper.folderExists(FILES_MASTER_PATH) === false){
    await mkdir(FILES_MASTER_PATH);
}