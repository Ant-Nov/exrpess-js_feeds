// Libs
import jwt from 'jsonwebtoken';

// Shared
import { JWT_TOKEN_SECRET } from '../shared/env.ts';
import type { RequestHandler } from 'express';

export const isAuth: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Not authenticated." });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Not authenticated." });
  }

  try {
    const decodedToken = jwt.verify(token, JWT_TOKEN_SECRET) as jwt.JwtPayload;

    req.userId = decodedToken.userId;

    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        message: err?.message,
      });
    }

    throw err;
  }
}