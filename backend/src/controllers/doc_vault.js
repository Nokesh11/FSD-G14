import { Central } from './mmodels/central_db.js';
import { admin_type, debugEnum, powerType } from '../shared.js';
import { DocVaultDB } from './doc_vault_db.js';

app.post('/upload-file', async (req, res) => {
    // Idk :melt
});

app.post('/get-file', async (req, res) => {
    // Idk :melt
});

app.post('/get-structure', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const {userID} = req.body;
        const result = await DocVaultDB.getStructure(instID, userID);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Success', structure: result.structure });
        } else {
            return res.status(401).json({ message: result.message });
        }
    }
});


app.post('/create-folder', async (req, res) => {
    if (req.session.authenticated === True && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { folderName, userID, path } = req.body;
        const result = await DocVaultDB.createFolder(instID, userID, folderName, path);
        if (result === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Folder created successfully.' });
        } else {
            return res.status(401).json({ message: result });
        }
    }
});

// ------------ Front end incomplete ---------------
app.post('/rename-file', async (req, res) => {

});

app.post('/rename-folder', async (req, res) => {

});


app.post('/delete-file', async (req, res) => {

});

app.post('/delete-folder', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { path } = req.body;
        const result = await Central.deleteFolder(instID, path);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Folder deleted successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    }

});

module.exports = { app };

