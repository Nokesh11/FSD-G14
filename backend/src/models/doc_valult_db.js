import { mkdir } from 'fs/promises';
import { join } from 'path';
import { MASTER_FOLDER_PATH } from '../config';
import { debugEnum } from '../shared';
import { readdir } from 'fs/promises';
import { join, basename } from 'path';

class Helper {
    static async folderExists(path){
        try {
            await access(path, constants.F_OK); // Check if the path exists
            console.log('Path exists:', path);
            return true;
          } catch {
            console.log('Path does not exist:', path);
            return false;
          }
    }

    static async parseDir(path, userID){
        const entries = await readdir(dirPath, { withFileTypes: true });
        const childFolders = [];
        const childFiles = [];

        for (const entry of entries) {
            const entryPath = join(dirPath, entry.name);
            const relativePath = entryPath.replace(process.cwd() + "/", ""); // Get path relative to the current working directory
        
            if (entry.isDirectory()) {
              const folderStructure = await parseDirectory(entryPath, userId, baseUrl);
              childFolders.push({
                name: entry.name,
                path: relativePath,
                userId: userId,
                childFolders: folderStructure.childFolders,
                childFiles: folderStructure.childFiles,
              });
            } else if (entry.isFile()) {
              childFiles.push({
                fileName: entry.name,
                filePath: relativePath,
                fileUrl: `${baseUrl}/${relativePath}`,
              });
            }
          }
        
          return { childFolders, childFiles };

    }
}

export class DocVaultDB {

    MASTER_PATH = join(__dirname, '..', '..', 'doc_vault'); 

    static async createFolder(instID, userID, folderName, path) {
        const folderPath = join(MASTER_FOLDER_PATH, instID, userID, path);
        try {
            await mkdir(join(folderPath, folderName));
            return {"message" : debugEnum.SUCCESS};
        } catch (e) {
            return {"message" : e};
        }
    }

    static async getStructure(instID, userID) {
        const folderPath = join(MASTER_FOLDER_PATH, instID, userID);
        const entries = await readdir(folderPath, { withFileTypes: true });
        const data = [];
      
        for (const entry of entries) {
          if (entry.isDirectory()) {
            const entryPath = join(basePath, entry.name);
            const folderStructure = await Helper.parseDir(entryPath);
      
            data.push({
              name: entry.name,
              path: entry.name,
              userId: "abcd",
              childFolders: folderStructure.childFolders,
              childFiles: folderStructure.childFiles,
            });
          }
        }
      
        return data;
    }

    static async uploadFile(instID, path, file, userID) {
        // will work on this later
    }

    static async getFile(instID, path, userID) {
        // will work on this later
    }

    static async renameFile(instID, path, newFileName, userID) {
        // will work on this later
    }

    static async renameFolder(instID, path, newFolderName, userID) {
        // will work on this later
    }

    static async deleteFolder(instID, path, userID) {
        // will work on this later
    }

    static async deleteFile(instID, path, userID) {
        // will work on this later
    }
}