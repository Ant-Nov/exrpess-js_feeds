// Libs
import jwt from 'jsonwebtoken';

// Shared
import { JWT_TOKEN_SECRET } from '../shared/env.js';

export const isAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Not authenticated." });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Not authenticated." });
  }

  try {
    const decodedToken = jwt.verify(token, JWT_TOKEN_SECRET);

    req.userId = decodedToken.userId;

    next();
  } catch (err) {
    return res.status(401).json({
      message: err?.message,
    });
  }
}