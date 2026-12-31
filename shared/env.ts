// Core
import fs from 'fs';
import path from 'path';

// Libs
import type { SignOptions } from 'jsonwebtoken';

// Utils
import rootDir from '../utils/root-dir.ts';

// Load .env once for the whole app. On a hosting service there is no .env file:
// the variables come from the platform's environment, so the file is optional.
const envPath = path.join(rootDir, '.env');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

export const PORT = Number(process.env.PORT);
export const CORS_ORIGIN = process.env.CORS_ORIGIN;

export const MONGODB_URI = process.env.MONGODB_URI as string;

export const RESET_DB_ON_START = process.env.RESET_DB_ON_START === 'true';

export const JWT_TOKEN_SECRET = process.env.JWT_TOKEN_SECRET as string;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"] || '1h';
