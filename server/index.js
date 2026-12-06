import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { RoomManager } from './roomManager.js';

export function createGameServer() {
  const app = express();

  const rawOrigins = process.env.CLIENT_URL || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const corsOrigin =
    allowedOrigins.length > 0
      ? (origin, callback) => {
          const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
          if (!origin || allowedOrigins.includes(normalizedOrigin)) {
            callback(null, true);
          } else {
            callback(new Error(`Origin ${origin} not allowed by CORS`));
          }
        }
      : true;

  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json());

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: corsOrigin,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingInterval: 10000,
    pingTimeout: 15000,
  });

  const broadcastRoomState = (room) => {
    if (!room) return;
    for (const player of room.players) {
      if (player.connected && player.socketId) {
        io.to(player.socketId).emit('room:state', roomManager.serializeRoomForPlayer(room, player.id));
      }
    }
  };

  const roomManager = new RoomManager({
    onStateChange: (room) => {
      broadcastRoomState(room);
    },
  });

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      rooms: roomManager.getRoomCount(),
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  app.get('/', (_req, res) => {
    res.json({
      name: 'Starlight Digits Server',
      status: 'running',
    });
  });

  io.on('connection', (socket) => {
    socket.on('room:join', (payload = {}, ack) => {
      const result = roomManager.joinRoom(payload.roomId, payload.username, socket.id);
      if (result.error) {
        if (typeof ack === 'function') ack({ ok: false, error: result.error });
        return;
      }

      const { room, player, reconnected } = result;
      socket.join(room.roomId);

      const personalState = roomManager.serializeRoomForPlayer(room, player.id);
      if (typeof ack === 'function') {
        ack({ ok: true, reconnected, state: personalState });
      }

      broadcastRoomState(room);
    });

    socket.on('room:leave', (ack) => {
      const session = roomManager.getSession(socket.id);
      if (session) {
        socket.leave(session.room.roomId);
      }
      const res = roomManager.leaveRoom(socket.id);
      if (res && !res.roomDeleted && res.room) {
        broadcastRoomState(res.room);
      }
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('room:setDigits', (payload = {}, ack) => {
      const result = roomManager.setDigitCount(socket.id, payload.digitCount);
      if (result.error) {
        if (typeof ack === 'function') ack({ ok: false, error: result.error });
        return;
      }
      broadcastRoomState(result.room);
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('game:start', (ack) => {
      const result = roomManager.startGame(socket.id);
      if (result.error) {
        if (typeof ack === 'function') ack({ ok: false, error: result.error });
        return;
      }
      broadcastRoomState(result.room);
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('game:submitSecret', (payload = {}, ack) => {
      const result = roomManager.submitSecret(socket.id, payload.secret);
      if (result.error) {
        if (typeof ack === 'function') ack({ ok: false, error: result.error });
        return;
      }
      broadcastRoomState(result.room);
      if (typeof ack === 'function') ack({ ok: true, bothLocked: result.bothLocked });
    });

    socket.on('typing:update', (payload = {}) => {
      const result = roomManager.updateLiveTyping(socket.id, payload.value);
      if (!result) return;
      const { opponent, player, value } = result;
      if (opponent && opponent.connected && opponent.socketId) {
        io.to(opponent.socketId).emit('typing:live', {
          playerId: player.id,
          value,
        });
      }
    });

    socket.on('game:submitGuess', (payload = {}, ack) => {
      const result = roomManager.submitGuess(socket.id, payload.guess);
      if (result.error) {
        if (typeof ack === 'function') ack({ ok: false, error: result.error });
        return;
      }
      broadcastRoomState(result.room);
      if (typeof ack === 'function') {
        ack({ ok: true, entry: result.entry, isWin: result.isWin });
      }
    });

    socket.on('reaction:send', (payload = {}) => {
      const session = roomManager.getSession(socket.id);
      if (!session) return;
      const { room, player } = session;
      const allowedEmojis = ['❤️', '🤔', '🔥', '😱', '😂', '✨'];
      const emoji = allowedEmojis.includes(payload.emoji) ? payload.emoji : null;
      if (!emoji) return;

      io.to(room.roomId).emit('reaction:received', {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        emoji,
        fromId: player.id,
        fromName: player.username,
      });
    });

    socket.on('disconnect', () => {
      const result = roomManager.handleDisconnect(socket.id);
      if (result && !result.roomDeleted && result.room) {
        broadcastRoomState(result.room);
      }
    });
  });

  return { app, server, io, roomManager };
}

// Start server only when executed directly
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  const PORT = Number(process.env.PORT) || 3001;
  const { server } = createGameServer();
  server.listen(PORT, () => {
    console.log(`Starlight Digits server listening on port ${PORT}`);
  });
}
