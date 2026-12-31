// Libs
import jwt from 'jsonwebtoken';
import { GraphQLError } from 'graphql';
import type { ExpressContextFunctionArgument } from '@as-integrations/express5';

// Shared
import { JWT_TOKEN_SECRET } from '../shared/env.ts';

export interface GraphQLContext {
  userId: string | null;
}

export const createContext = async ({ req }: ExpressContextFunctionArgument): Promise<GraphQLContext> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { userId: null }; // resolvers that need the athentication will check for userId and throw an error
  }

  const token = authHeader?.split(' ')?.[1];

  if (!token) return { userId: null }; // resolvers that need the athentication will check for userId and throw an error

  try {
    const { userId } = jwt.verify(token, JWT_TOKEN_SECRET) as jwt.JwtPayload;

    return { userId };
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      throw new GraphQLError(err.message, {
        extensions: { statusCode: 401 },
      });
    }

    throw err;
  }
}