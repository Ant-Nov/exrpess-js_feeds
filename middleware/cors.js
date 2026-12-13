// Libs
import cors from 'cors'

// Shared
import { CORS_ORIGIN } from '../shared/env.js';

export const corsMiddleware = cors({
  origin: CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'OPTIONS', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
});