// Libs
import jwt from 'jsonwebtoken';
import { GraphQLError } from 'graphql';

// Shared
import { JWT_TOKEN_SECRET } from '../shared/env.js';

export const createContext = async ({ req }) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { userId: null }; // resolvers that need the athentication will check for userId and throw an error
  }

  const token = authHeader?.split(' ')?.[1];

  if (!token) return { userId: null }; // resolvers that need the athentication will check for userId and throw an error

  try {
    const { userId } = jwt.verify(token, JWT_TOKEN_SECRET);

    return { userId };
  } catch (err) {
    throw new GraphQLError(err?.message, {
      extensions: { statusCode: 401 },
    });
  }
}