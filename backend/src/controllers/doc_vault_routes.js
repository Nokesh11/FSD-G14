import { admin_type, debugEnum, powerType } from '../shared.js';
import { DocVaultDB } from '../models/doc_vault_db.js';
import express from 'express';
import multer from 'multer';


// Should have applied middleware to check if the user 
// is authenticated and has the required powers
// instead of checking in each route

export const app = express.Router();
app.use(express.json());

const storage = multer.diskStorage({
    destination: async function (req, file, cb) {
      try {
        const { userID, targetPath } = req.body;
        const instID = req.session?.instID;
        const fullDir = path.join(FILES_MASTER_PATH, instID, userID, targetPath || '');
  
        if (!(await Helper.folderExists(fullDir))) {
          return cb(new Error("Target path does not exist"), null);
        }
  
        const fullFilePath = path.join(fullDir, file.originalname);
  
        if (await Helper.fileExists(fullFilePath)) {
          return cb(new Error("File already exists"), null);
        }
  
        cb(null, fullDir);
      } catch (err) {
        cb(err, null);
      }
    },
    filename: function (req, file, cb) {
      cb(null, file.originalname);
    }
  });
  
  const upload = multer({ storage });
  
  app.post('/upload-file', upload.single('file'), async (req, res) => {
    const { userID, targetPath } = req.body;
    const instID = req.session?.instID;
  
    if (!req.file) {
      return res.status(400).json({ message: "File upload failed or rejected" });
    }
  
    // Confirm logic in DB or log file info
    const result = await DocVaultDB.uploadFile(instID, targetPath, req.file.originalname, userID);
  
    if (result.message !== debugEnum.SUCCESS) {
      return res.status(409).json({ message: result.message });
    } else {
      return res.status(200).json({ message: 'File uploaded successfully.', filePath: result.filePath });
    }
  });

app.post('/get-file', async (req, res) => {
    instID = req.session.instID;
    const {userID, filePath} = req.body;
    const result = await DocVaultDB.getFile(instID, userID, filePath);
    if (result.message !== debugEnum.SUCCESS) {
        return res.status(401).json({ message: result.message });
    } else {
        res.sendFile(result.filePath).status(200).json({ message: 'Success' });
    }
});

app.post('/get-structure', async (req, res) => {
    if (req.session.authenticated === true) {
        const instID = req.session.instID;
        const {userID} = req.body;
        const result = await DocVaultDB.getStructure(instID, userID);
        console.log("RESULT", result);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Success', structure: result.structure });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'Unauthorized access.' });
    }
});


app.post('/create-folder', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { folderName, userID, path } = req.body;
        const result = await DocVaultDB.createFolder(instID, userID, folderName, path);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Folder created successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'Unauthorized access.' });
    }
});

// ------------ Front end incomplete ---------------
app.post('/rename', async (req, res) => {
    if (req.session.authenticated === true && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { path, userID, newName } = req.body;
        const result = await DocVaultDB.rename(instID, path, newName, userID);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'File renamed successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'Unauthorized access.' });
    }
});

app.post('/delete-file', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { path, userID } = req.body;
        const result = await DocVaultDB.deleteFile(instID, path, userID);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'File deleted successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {
        return res.status(401).json({ message: 'Unauthorized access.' });
    }

});

app.post('/delete-folder', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { path, userID } = req.body;
        const result = await DocVaultDB.deleteFolder(instID, path, userID);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Folder deleted successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    } else {    
        return res.status(401).json({ message: 'Unauthorized access.' });
    }

});



