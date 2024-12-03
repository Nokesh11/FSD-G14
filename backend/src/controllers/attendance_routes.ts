import { Router } from "express";
import fs from "fs";

export const app = Router();

const DATA_FILE = '../backend/src/data/attendance.json';

// Load existing data or initialize empty
const loadData = () => {
    if (fs.existsSync(DATA_FILE)) {
        const fileContents = fs.readFileSync(DATA_FILE, 'utf-8').trim();
        if (fileContents) {
            try {
                return JSON.parse(fileContents);
            } catch (error) {
                console.error("Invalid JSON format in file:", error);
                return { students: [], classes: [], attendance: {} }; // Return default structure
            }
        }
    }
    // Return default structure if file doesn't exist or is empty
    return { students: [], classes: [], attendance: {} };
};


const saveData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// API Routes
app.get("/", (req, res) => {
    const data = loadData();
    res.json(data);
});

app.post("/", (req, res) => {
    const data = req.body;
    saveData(data);
    res.json({ message: "Data saved successfully!" });
});