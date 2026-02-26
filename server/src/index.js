import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { registerHandlers } from './socket/handlers.js';

const app = express();
const httpServer = createServer(app);

const PROD = process.env.NODE_ENV === 'production';

// Allowed origins: Vercel frontend URL in prod, localhost in dev
const allowedOrigins = PROD
  ? [process.env.CLIENT_URL, 'https://bullsandcows.vercel.app'].filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000'];

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);
  registerHandlers(io, socket);
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🐂 Bulls & Cows server running on port ${PORT} [${PROD ? 'production' : 'development'}]`);
});