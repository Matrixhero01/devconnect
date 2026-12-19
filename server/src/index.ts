import http from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { initSocketServer } from './lib/socket.js';

const app = createApp();
const httpServer = http.createServer(app);

initSocketServer(httpServer);

httpServer.listen(env.port, () => {
  console.log(`DevConnect API + Socket.io running on http://localhost:${env.port}`);
});
