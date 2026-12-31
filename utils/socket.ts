// Core
import type { Server as HttpServer } from 'node:http';

// Libs
import { Server } from 'socket.io';

// Shared
import { CORS_ORIGIN } from '../shared/env.ts';

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: { origin: CORS_ORIGIN }
  });

  return io;
}

export const getIO = () => {
  if (!io) throw new Error('Socket is not initialized.');

  return io;
}