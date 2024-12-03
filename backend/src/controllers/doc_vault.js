import { Central } from './mmodels/central_db.js';
import { admin_type, debugEnum, powerType } from '../shared.js';

app.post('/create-folder', async (req, res) => {
    if (req.session && req.session.powers.includes(powerType.FILE_EDIT_ACCESS)) {
        const instID = req.session.instID;
        const { folderName, userID, path } = req.body;
        const result = await CentralDB.get
        const result = await Central.createFolder(instID, folderName, path);
        if (result.message === debugEnum.SUCCESS) {
            return res.status(200).json({ message: 'Folder created successfully.' });
        } else {
            return res.status(401).json({ message: result.message });
        }
    }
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

app.post('/upload-file', async (req, res) => {

});

app.post('/delete-file', async (req, res) => {

});

app.post('/get-file', async (req, res) => {

});

app.post('/get-structure', async (req, res) => {

});

app.post('/rename-file', async (req, res) => {

});

app.post('/rename-folder', async (req, res) => {

});

module.exports = { app };

