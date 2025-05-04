import express from 'express';
import session from 'express-session';
import { Admin, MongoClient } from 'mongodb';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import fs from 'fs'; 
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import {createStream} from 'rotating-file-stream';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.js';
import { createClient } from 'redis';

/*          Router imports                */
import { app as authRouter } from './controllers/auth_routes.js';
import { app as adminRouter } from './controllers/admin_routes.js';
import { app as courseRouter } from './controllers/course_routes.js';
import { app as ticketRouter } from './controllers/ticket_routes.js';
import { app as calendarRouter } from './controllers/calendar_routes.js';
import { app as testRouter } from './controllers/test_routes.js';
import { app as docVaultRouter } from './controllers/doc_vault_routes.js';

import { Central } from './models/central_db.js';
import { COOKIE_MAX_AGE, PORT, SECRET } from './config.js';

// Testing
import { AdminDB } from './models/admin_db.js';
import { admin_type, faculty_type, powerType, student_type } from './shared.js';


// Initialize Central database
Central.init().then(async () => {
  // Example operations
  // await Central.createInst("IIITS");
  // await AdminDB.createUser("6969", "password", admin_type, "IIITS");
  // var userID = "6969";
  // var instID = "IIITS";
  // var type = admin_type;
  // for (const [key, power] of Object.entries(powerType)) {
  //     await AdminDB.givePowers(userID, type, instID, power);
  // }  

  // await AdminDB.createUser("9696", "password", student_type, "IIITS");
  
  // await AdminDB.createUser("1234", "password", faculty_type, "IIITS");
  // var userID = "1234";
  // type = faculty_type;
  // await AdminDB.givePowers(userID, type, instID, powerType.EDIT_EXAM_SCORES);
  // await AdminDB.givePowers(userID, type, instID, powerType.EDIT_ASSIGNMENT_SCORES);
  // await AdminDB.givePowers(userID, type, instID, powerType.EDIT_QUIZ_SCORES);
  // await AdminDB.givePowers(userID, type, instID, powerType.EDIT_ATTENDANCE);


});

// --- Initialize Redis ---
export const redisClient = createClient();            // defaults to localhost:6379
redisClient.connect()
    .then(() => console.log('Redis connected'))
    .catch(err => console.error('Redis error', err));

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logDirectory = path.join(__dirname, 'logs');
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory);
}

/*              Middleware                */
const allowedOrigins = [
  "https://fsd-g14.vercel.app",
  "https://61.1.175.163",
  "http://61.1.175.163",
];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: SECRET,
  saveUninitialized: false,
  resave: false,
  cookie: {
    secure: false,
    maxAge: COOKIE_MAX_AGE,
  },
}));
app.use(helmet());

const accessLogStream = createStream(`${new Date().toISOString().split('T')[0]}.log`, {
  interval: '1d',
  path: logDirectory,
});
app.use(morgan('combined', { stream: accessLogStream }));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/course', courseRouter);
app.use('/calendar', calendarRouter);
app.use('/ticket', ticketRouter);
app.use('/test', testRouter);
app.use('/doc-vault', docVaultRouter);

app.get('/', (req, res) => {
  res.send('Server is up and running');
});

app.listen(PORT || 3000, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Test commit comment to auto re-deoply the server on a commit 
