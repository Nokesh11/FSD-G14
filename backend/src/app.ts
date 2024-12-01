import express from 'express';
// import cookieSession from 'cookie-session';
import session from 'express-session';
import MongoClient from 'mongodb';
import cors from "cors";
import cookieParser from "cookie-parser";
import fs from "fs";


/*          Router imports                */
import { app as authRouter } from './controllers/auth_routes';
import { app as adminRouter } from './controllers/admin_routes';
import { app as courseRouter } from './controllers/course_routes';
import { app as ticketRouter } from './controllers/ticket_routes';
import { app as calendarRouter } from './controllers/calendar_routes';

import { Central } from './models/central_db';
import { COOKIE_MAX_AGE, COOKIE_SESSION_KEYS, PORT, SECRET } from './config';

// testiung 


import { AdminDB } from './models/admin_db';
import { admin_type, powerType, student_type } from './shared';

// Central.init().then(() => {
//   console.log("DB initialized");
// })

Central.init().then(async () => {
  // await Central.createInst("IIITS");
  // await AdminDB.createUser("6969", "420420", admin_type, "IIITS");
  // await AdminDB.givePowers("6969", admin_type, "IIITS", powerType.EDIT_POWERS);
  // await AdminDB.givePowers("6969", admin_type, "IIITS", powerType.VIEW_POWERS);
  // await AdminDB.givePowers("6969", admin_type, "IIITS", powerType.CREATE_USER);
  // await AdminDB.createUser('9696', '420420', student_type, 'IIITS');
})

const app = express();

/*              Middleware                */
app.use(cors({
  'origin' : "http://localhost:3000",
  'credentials' : true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
// app.use(cookieSession({
//   name: 'session',
//   keys: COOKIE_SESSION_KEYS,
//   maxAge: COOKIE_MAX_AGE,
// }));
app.use(cookieParser());
app.use(session({secret : SECRET, "saveUninitialized" : false, 
                "resave" : false,
                "cookie" : {
                  "secure" : false,
                  "maxAge" : COOKIE_MAX_AGE
              }}));

app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/course', courseRouter);
app.use('/calendar', calendarRouter);
app.use('/ticket', ticketRouter);

const FILE_PATH = './src/data/attendance.json';

// Helper function to read attendance data
const readAttendance = () => {
  if (!fs.existsSync(FILE_PATH)) {
    return [];
  }
  const data = fs.readFileSync(FILE_PATH, 'utf8');
  return JSON.parse(data);
};

// Helper function to write attendance data
const writeAttendance = (data) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
};

// GET /attendance
app.get('/attendance', (req, res) => {
  const data = readAttendance();
  res.json(data);
});

// POST /attendance
app.post('/attendance', (req, res) => {
  const data = req.body;
  writeAttendance(data);
  res.status(200).send('Attendance data saved.');
});

app.get('/', (req, res) => {
  res.send('Server is up and running');
});

app.listen(PORT || 3000, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});