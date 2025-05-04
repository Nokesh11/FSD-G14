import { join } from 'path';
import { mkdir } from 'fs/promises';

export const PORT = 8000;

export const COOKIE_SESSION_KEYS = ['key1', 'key2'];
export const COOKIE_MAX_AGE = 1000 * 60 * 60 * 24 * 7;  // 1 week

export const TOKEN_CHAR_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const TOKEN_LENGTH = 256;

export const SALTING_ROUNDS = 10;
export const SALT = "The salt is salty";

// export const MONGO_URL = 'mongodb://127.0.0.1:27017';
export const MONGO_URL = 'mongodb+srv://FDFED:FDFED_430430@cluster0.fq19v.mongodb.net/';
export const SECRET = 'SECRET BLAH BLAH';

export const FILES_MASTER_PATH = join(process.cwd(), "DOC_VAULT");