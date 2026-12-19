import type { NotificationDTO } from '@devconnect/shared';
import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/auth.js';

let io: SocketIOServer | null = null;

function parseCookies(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) result[key] = val;
  }
  return result;
}

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie);
      const token =
        cookies[AUTH_COOKIE_NAME] ||
        (typeof socket.handshake.auth?.token === 'string'
          ? socket.handshake.auth.token
          : '');

      if (!token) {
        next(new Error('Unauthorized'));
        return;
      }

      const payload = verifyAuthToken(token);
      socket.data.userId = payload.userId;
      next();
    } catch {
      next(new Error('Invalid session'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string | undefined;
    if (userId) {
      void socket.join(`user:${userId}`);
    }
  });

  return io;
}

export function emitNotificationToUser(
  recipientId: string,
  notification: NotificationDTO
): void {
  if (!io) return;
  io.to(`user:${recipientId}`).emit('notification:new', notification);
}
