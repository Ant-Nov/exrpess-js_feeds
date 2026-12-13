// Libs
import { Server } from 'socket.io';

// Shared
import { CORS_ORIGIN } from '../shared/env.js';

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: CORS_ORIGIN }
  });

  return io;
}

export const getIO = () => {
  if (!io) throw new Error('Socket is not initialized.');

  return io;
}