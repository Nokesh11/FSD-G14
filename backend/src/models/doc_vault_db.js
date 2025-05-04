import { mkdir } from 'fs/promises';
import { join } from 'path';
import { FILES_MASTER_PATH } from '../config';
import { debugEnum } from '../shared';
import { readdir, rename } from 'fs/promises';
import { join, basename } from 'path';
import { unlink } from 'fs';

class Helper {

    static basePath = "some_base_path";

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
        const name = path == "" ? "Root" : basename(path);
        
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
              
                const folderStructure = await Helper.parseDir(relativePath, userID);
              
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

    MASTER_PATH = join(__dirname, '..', '..', 'doc_vault'); 

    static async createFolder(instID, userID, folderName, path) {
        const folderPath = join(FILES_MASTER_PATH, instID, userID, path);
        try {
            await mkdir(join(folderPath, folderName));
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }

    static async getStructure(instID, userID) {
        const folderPath = join(he, instID, userID);
        if (await Helper.folderExists(folderPath)) {
            return {"message" : debugEnum.SUCCESS, "structure" :  await Helper.parseDir("", userID, instID)};
        }
        else {
            return {"message" : debugEnum.PATH_DOES_NOT_EXIST};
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
        let newPath = join(FILES_MASTER_PATH, instID, userID, newFileName);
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