import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { connectToDatabase } from './utils/db.js';
import { createApplicationsRouter } from './routes/applications.js';

const port = process.env.PORT || 4000;
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

async function startServer() {
  await connectToDatabase();

  const app = express();
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: clientOrigin,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      credentials: true,
    },
  });

  app.use(cors({ origin: clientOrigin, credentials: true }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/applications', createApplicationsRouter(io));

  io.on('connection', (socket) => {
    // console.log('Client connected', socket.id);
    socket.on('disconnect', () => {
      // console.log('Client disconnected', socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});


