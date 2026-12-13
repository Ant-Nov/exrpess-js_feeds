// Core
import fs from 'fs';
import path from 'path';

// Utils
import rootDir from '../utils/root-dir.js';

// Load .env once for the whole app. On a hosting service there is no .env file:
// the variables come from the platform's environment, so the file is optional.
const envPath = path.join(rootDir, '.env');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = Number(process.env.PORT);
export const CORS_ORIGIN = process.env.CORS_ORIGIN;

export const MONGODB_URI = process.env.MONGODB_URI;

export const RESET_DB_ON_START = process.env.RESET_DB_ON_START === 'true';

export const JWT_TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
