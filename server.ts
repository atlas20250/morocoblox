import crypto from 'crypto';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { getMegaQuestions, getQuestionsForWorld } from './src/data/questions.ts';
import type {
  AvatarConfig,
  BottomStyle,
  ExpressionStyle,
  HairStyle,
  HatStyle,
  Question,
  WorldId,
} from './src/types/game.ts';
import { SAFE_REACTIONS } from './src/types/multiplayer.ts';
import type {
  ClientToServerMessage,
  OnlinePhase,
  OnlinePlayerView,
  OnlineReactionEvent,
  OnlineRoomSettings,
  OnlineRoomSnapshot,
  SafeReactionId,
  ServerToClientMessage,
} from './src/types/multiplayer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_ROOMS = 200;
const MAX_PLAYERS_PER_ROOM = 8;
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_CODE_REGEX = /^[A-Z0-9]{4,8}$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const ALLOWED_HATS = new Set<HatStyle>(['tarbouche', 'tagelmust', 'cap', 'crown', 'headband', 'none']);
const ALLOWED_HAIR = new Set<HairStyle>(['none', 'long_blonde_stripes', 'bob', 'short']);
const ALLOWED_BOTTOMS = new Set<BottomStyle>(['pants', 'skirt']);
const ALLOWED_EXPRESSIONS = new Set<ExpressionStyle>(['smile', 'excited', 'shades', 'wink']);
const ALLOWED_WORLDS = new Set<WorldId | 'mega'>([
  'mega',
  'marrakech',
  'chefchaouen',
  'sahara',
  'fes_casa',
  'culture_feast',
]);
const REACTION_MAP = new Map<SafeReactionId, string>(SAFE_REACTIONS.map((r) => [r.id, r.label]));

interface ServerPlayer {
  id: string;
  reconnectToken: string;
  name: string;
  avatar: AvatarConfig;
  score: number;
  correctCount: number;
  streak: number;
  bestStreak: number;
  progressStep: number;
  connected: boolean;
  socket: WebSocket | null;
  selectedOption: number | null;
  answeredAt: number | null;
  lastAnswerCorrect: boolean | null;
  lastPointsGained: number;
  lastReactionAt: number;
}

interface ServerRoom {
  code: string;
  phase: OnlinePhase;
  hostId: string;
  settings: OnlineRoomSettings;
  players: Map<string, ServerPlayer>;
  questions: Question[];
  questionIndex: number;
  questionEndsAt: number | null;
  revealEndsAt: number | null;
  reactions: OnlineReactionEvent[];
  phaseTimer: NodeJS.Timeout | null;
  createdAt: number;
  lastActivityAt: number;
}

interface SocketMeta {
  roomCode: string | null;
  playerId: string | null;
  isAlive: boolean;
}

const rooms = new Map<string, ServerRoom>();
const socketMeta = new WeakMap<WebSocket, SocketMeta>();

function sanitizeName(raw: unknown, fallback = 'Explorer'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 16);
  return cleaned || fallback;
}

function sanitizeColor(raw: unknown, fallback: string): string {
  if (typeof raw === 'string' && HEX_COLOR_REGEX.test(raw)) return raw;
  return fallback;
}

function sanitizeAvatar(raw: unknown, fallbackName: string): AvatarConfig {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const hat = typeof obj.hat === 'string' && ALLOWED_HATS.has(obj.hat as HatStyle)
    ? (obj.hat as HatStyle)
    : 'tarbouche';
  const expression =
    typeof obj.expression === 'string' && ALLOWED_EXPRESSIONS.has(obj.expression as ExpressionStyle)
      ? (obj.expression as ExpressionStyle)
      : 'smile';
  const hairStyle =
    typeof obj.hairStyle === 'string' && ALLOWED_HAIR.has(obj.hairStyle as HairStyle)
      ? (obj.hairStyle as HairStyle)
      : 'none';
  const bottomStyle =
    typeof obj.bottomStyle === 'string' && ALLOWED_BOTTOMS.has(obj.bottomStyle as BottomStyle)
      ? (obj.bottomStyle as BottomStyle)
      : 'pants';

  return {
    name: sanitizeName(obj.name, fallbackName),
    skinColor: sanitizeColor(obj.skinColor, '#E5B28A'),
    outfitColor: sanitizeColor(obj.outfitColor, '#059669'),
    pantsColor: sanitizeColor(obj.pantsColor, '#1E3A5F'),
    hat,
    hatColor: sanitizeColor(obj.hatColor, '#DC2626'),
    expression,
    hairStyle,
    bottomStyle,
  };
}

function sanitizeSettings(raw: unknown, base: OnlineRoomSettings): OnlineRoomSettings {
  if (typeof raw !== 'object' || raw === null) return base;
  const obj = raw as Record<string, unknown>;
  const worldId =
    typeof obj.worldId === 'string' && ALLOWED_WORLDS.has(obj.worldId as WorldId | 'mega')
      ? (obj.worldId as WorldId | 'mega')
      : base.worldId;
  const rawCount = typeof obj.questionCount === 'number' ? Math.round(obj.questionCount) : base.questionCount;
  const questionCount = [5, 7, 10].includes(rawCount) ? rawCount : base.questionCount;
  const rawSecs =
    typeof obj.secondsPerQuestion === 'number'
      ? Math.round(obj.secondsPerQuestion)
      : base.secondsPerQuestion;
  const secondsPerQuestion = [15, 20, 30].includes(rawSecs) ? rawSecs : base.secondsPerQuestion;
  return { worldId, questionCount, secondsPerQuestion };
}

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const bytes = crypto.randomBytes(5);
    let code = '';
    for (let i = 0; i < 5; i += 1) {
      code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function safeTokenEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sendJson(socket: WebSocket | null, payload: ServerToClientMessage): void {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  try {
    socket.send(JSON.stringify(payload));
  } catch {
    // Ignore closed socket writes
  }
}

function buildSnapshot(room: ServerRoom, viewerId: string): OnlineRoomSnapshot {
  const q = room.questions[room.questionIndex] ?? null;
  const includeAnswer = room.phase === 'REVEAL' || room.phase === 'FINISHED';
  const currentQuestion = q
    ? {
        id: q.id,
        worldId: q.worldId,
        topic: q.topic,
        prompt: q.prompt,
        options: q.options,
        ...(includeAnswer ? { correctIndex: q.correctIndex, funFact: q.funFact } : {}),
      }
    : null;

  const players: OnlinePlayerView[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    correctCount: p.correctCount,
    streak: p.streak,
    bestStreak: p.bestStreak,
    progressStep: p.progressStep,
    connected: p.connected,
    isHost: p.id === room.hostId,
    hasAnswered: p.selectedOption !== null,
    lastAnswerCorrect: includeAnswer ? p.lastAnswerCorrect : null,
    lastPointsGained: includeAnswer ? p.lastPointsGained : 0,
  }));

  const viewer = room.players.get(viewerId);
  return {
    code: room.code,
    phase: room.phase,
    hostId: room.hostId,
    settings: room.settings,
    players,
    questionIndex: room.questionIndex,
    totalQuestions: room.questions.length,
    currentQuestion: room.phase === 'LOBBY' || room.phase === 'FINISHED' ? null : currentQuestion,
    questionEndsAt: room.questionEndsAt,
    revealEndsAt: room.revealEndsAt,
    mySelectedOption: viewer?.selectedOption ?? null,
    reactions: room.reactions.slice(-6),
  };
}

function broadcastRoom(room: ServerRoom, tokenTargetId?: string): void {
  room.lastActivityAt = Date.now();
  for (const player of room.players.values()) {
    if (!player.socket || player.socket.readyState !== WebSocket.OPEN) continue;
    sendJson(player.socket, {
      type: 'room:state',
      room: buildSnapshot(room, player.id),
      youId: player.id,
      ...(tokenTargetId === player.id ? { reconnectToken: player.reconnectToken } : {}),
    });
  }
}

function clearRoomTimer(room: ServerRoom): void {
  if (room.phaseTimer) {
    clearTimeout(room.phaseTimer);
    room.phaseTimer = null;
  }
}

function pickQuestions(settings: OnlineRoomSettings): Question[] {
  if (settings.worldId === 'mega') {
    return getMegaQuestions(settings.questionCount);
  }
  const worldQuestions = getQuestionsForWorld(settings.worldId, settings.questionCount);
  if (worldQuestions.length >= settings.questionCount) {
    return worldQuestions;
  }
  const extra = getMegaQuestions(settings.questionCount).filter(
    (q) => !worldQuestions.some((existing) => existing.id === q.id)
  );
  return [...worldQuestions, ...extra].slice(0, settings.questionCount);
}

function startQuestionPhase(room: ServerRoom): void {
  clearRoomTimer(room);
  room.phase = 'QUESTION';
  room.questionEndsAt = Date.now() + room.settings.secondsPerQuestion * 1000;
  room.revealEndsAt = null;
  for (const p of room.players.values()) {
    p.selectedOption = null;
    p.answeredAt = null;
    p.lastAnswerCorrect = null;
    p.lastPointsGained = 0;
  }
  broadcastRoom(room);

  room.phaseTimer = setTimeout(() => {
    revealCurrentQuestion(room);
  }, room.settings.secondsPerQuestion * 1000 + 200);
}

function revealCurrentQuestion(room: ServerRoom): void {
  if (room.phase !== 'QUESTION') return;
  clearRoomTimer(room);

  const q = room.questions[room.questionIndex];
  if (!q) {
    room.phase = 'FINISHED';
    room.questionEndsAt = null;
    room.revealEndsAt = null;
    broadcastRoom(room);
    return;
  }

  for (const p of room.players.values()) {
    const isCorrect = p.selectedOption === q.correctIndex;
    if (isCorrect) {
      const nextStreak = p.streak + 1;
      const msLeft = Math.max(0, (room.questionEndsAt ?? Date.now()) - (p.answeredAt ?? Date.now()));
      const speedBonus = Math.round((msLeft / (room.settings.secondsPerQuestion * 1000)) * 60);
      const streakBonus = Math.min(nextStreak, 5) * 15;
      const gained = 100 + speedBonus + streakBonus;

      p.streak = nextStreak;
      p.bestStreak = Math.max(p.bestStreak, nextStreak);
      p.correctCount += 1;
      p.score += gained;
      p.progressStep = Math.min(room.questions.length, p.progressStep + 1);
      p.lastAnswerCorrect = true;
      p.lastPointsGained = gained;
    } else {
      p.streak = 0;
      p.lastAnswerCorrect = false;
      p.lastPointsGained = 0;
    }
  }

  room.phase = 'REVEAL';
  room.questionEndsAt = null;
  room.revealEndsAt = Date.now() + 6500;
  broadcastRoom(room);

  room.phaseTimer = setTimeout(() => {
    advanceAfterReveal(room);
  }, 6500);
}

function advanceAfterReveal(room: ServerRoom): void {
  if (room.phase !== 'REVEAL') return;
  clearRoomTimer(room);

  if (room.questionIndex + 1 >= room.questions.length) {
    room.phase = 'FINISHED';
    room.questionEndsAt = null;
    room.revealEndsAt = null;
    broadcastRoom(room);
    return;
  }

  room.questionIndex += 1;
  startQuestionPhase(room);
}

function removePlayerExplicitly(ws: WebSocket): void {
  const meta = socketMeta.get(ws);
  if (!meta?.roomCode || !meta.playerId) {
    sendJson(ws, { type: 'room:left' });
    return;
  }
  const { roomCode, playerId } = meta;
  const room = rooms.get(roomCode);
  meta.roomCode = null;
  meta.playerId = null;

  if (room) {
    room.players.delete(playerId);
    if (room.players.size === 0) {
      clearRoomTimer(room);
      rooms.delete(roomCode);
    } else {
      if (room.hostId === playerId) {
        const next = Array.from(room.players.values()).find((p) => p.connected) ?? Array.from(room.players.values())[0];
        if (next) room.hostId = next.id;
      }
      broadcastRoom(room);
    }
  }
  sendJson(ws, { type: 'room:left' });
}

function handleMessage(ws: WebSocket, rawText: string): void {
  let msg: ClientToServerMessage;
  try {
    msg = JSON.parse(rawText) as ClientToServerMessage;
  } catch {
    sendJson(ws, { type: 'error', message: 'Invalid message format.' });
    return;
  }

  if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
    sendJson(ws, { type: 'error', message: 'Invalid request.' });
    return;
  }

  const meta = socketMeta.get(ws) ?? { roomCode: null, playerId: null, isAlive: true };
  socketMeta.set(ws, meta);

  switch (msg.type) {
    case 'room:create': {
      if (meta.roomCode) {
        removePlayerExplicitly(ws);
      }
      if (rooms.size >= MAX_ROOMS) {
        sendJson(ws, { type: 'error', message: 'Server rooms are busy right now. Try again in a moment.' });
        return;
      }
      const code = generateRoomCode();
      const playerId = crypto.randomBytes(10).toString('hex');
      const reconnectToken = crypto.randomBytes(18).toString('hex');
      const name = sanitizeName(msg.name, 'Explorer');
      const avatar = sanitizeAvatar(msg.avatar, name);
      const settings = sanitizeSettings(msg.settings, {
        worldId: 'mega',
        questionCount: 7,
        secondsPerQuestion: 20,
      });

      const player: ServerPlayer = {
        id: playerId,
        reconnectToken,
        name,
        avatar,
        score: 0,
        correctCount: 0,
        streak: 0,
        bestStreak: 0,
        progressStep: 0,
        connected: true,
        socket: ws,
        selectedOption: null,
        answeredAt: null,
        lastAnswerCorrect: null,
        lastPointsGained: 0,
        lastReactionAt: 0,
      };

      const room: ServerRoom = {
        code,
        phase: 'LOBBY',
        hostId: playerId,
        settings,
        players: new Map([[playerId, player]]),
        questions: [],
        questionIndex: 0,
        questionEndsAt: null,
        revealEndsAt: null,
        reactions: [],
        phaseTimer: null,
        createdAt: Date.now(),
        lastActivityAt: Date.now(),
      };

      rooms.set(code, room);
      meta.roomCode = code;
      meta.playerId = playerId;
      broadcastRoom(room, playerId);
      return;
    }

    case 'room:join': {
      if (meta.roomCode) {
        removePlayerExplicitly(ws);
      }
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
      if (!ROOM_CODE_REGEX.test(code)) {
        sendJson(ws, { type: 'error', message: 'Please enter a valid room code.' });
        return;
      }
      const room = rooms.get(code);
      if (!room) {
        sendJson(ws, { type: 'error', message: `Room ${code} was not found. Double-check the code!` });
        return;
      }
      if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
        sendJson(ws, { type: 'error', message: 'That room is full (max 8 players).' });
        return;
      }
      if (room.phase !== 'LOBBY') {
        sendJson(ws, { type: 'error', message: 'That match already started. Wait for the next round!' });
        return;
      }

      const playerId = crypto.randomBytes(10).toString('hex');
      const reconnectToken = crypto.randomBytes(18).toString('hex');
      const name = sanitizeName(msg.name, `Player ${room.players.size + 1}`);
      const avatar = sanitizeAvatar(msg.avatar, name);

      room.players.set(playerId, {
        id: playerId,
        reconnectToken,
        name,
        avatar,
        score: 0,
        correctCount: 0,
        streak: 0,
        bestStreak: 0,
        progressStep: 0,
        connected: true,
        socket: ws,
        selectedOption: null,
        answeredAt: null,
        lastAnswerCorrect: null,
        lastPointsGained: 0,
        lastReactionAt: 0,
      });

      meta.roomCode = code;
      meta.playerId = playerId;
      broadcastRoom(room, playerId);
      return;
    }

    case 'room:rejoin': {
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
      const playerId = typeof msg.playerId === 'string' ? msg.playerId : '';
      const token = typeof msg.reconnectToken === 'string' ? msg.reconnectToken : '';
      if (!ROOM_CODE_REGEX.test(code) || !playerId || !token) {
        sendJson(ws, { type: 'error', message: 'Could not rejoin room.' });
        return;
      }
      const room = rooms.get(code);
      const player = room?.players.get(playerId);
      if (!room || !player || !safeTokenEquals(player.reconnectToken, token)) {
        sendJson(ws, { type: 'room:left' });
        return;
      }
      player.socket = ws;
      player.connected = true;
      meta.roomCode = code;
      meta.playerId = playerId;
      broadcastRoom(room, playerId);
      return;
    }

    case 'room:leave': {
      removePlayerExplicitly(ws);
      return;
    }

    case 'room:update_settings': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      if (!room || room.hostId !== meta.playerId || room.phase !== 'LOBBY') return;
      room.settings = sanitizeSettings(msg.settings, room.settings);
      broadcastRoom(room);
      return;
    }

    case 'room:update_avatar': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      const player = room?.players.get(meta.playerId);
      if (!room || !player) return;
      player.name = sanitizeName(msg.name, player.name);
      player.avatar = sanitizeAvatar(msg.avatar, player.name);
      broadcastRoom(room);
      return;
    }

    case 'room:start': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      if (!room || room.hostId !== meta.playerId || room.phase !== 'LOBBY') return;
      room.questions = pickQuestions(room.settings);
      room.questionIndex = 0;
      for (const p of room.players.values()) {
        p.score = 0;
        p.correctCount = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.progressStep = 0;
      }
      startQuestionPhase(room);
      return;
    }

    case 'game:answer': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      const player = room?.players.get(meta.playerId);
      if (!room || !player || room.phase !== 'QUESTION') return;
      if (player.selectedOption !== null) return;
      const opt = msg.optionIndex;
      if (typeof opt !== 'number' || !Number.isInteger(opt) || opt < 0 || opt > 3) return;

      player.selectedOption = opt;
      player.answeredAt = Date.now();

      // If every connected player answered, reveal immediately!
      const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
      const allAnswered =
        connectedPlayers.length > 0 && connectedPlayers.every((p) => p.selectedOption !== null);

      if (allAnswered) {
        revealCurrentQuestion(room);
      } else {
        broadcastRoom(room);
      }
      return;
    }

    case 'game:next': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      if (!room || room.hostId !== meta.playerId || room.phase !== 'REVEAL') return;
      advanceAfterReveal(room);
      return;
    }

    case 'game:play_again': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      if (!room || room.hostId !== meta.playerId) return;
      clearRoomTimer(room);
      room.phase = 'LOBBY';
      room.questions = [];
      room.questionIndex = 0;
      room.questionEndsAt = null;
      room.revealEndsAt = null;
      for (const p of room.players.values()) {
        p.score = 0;
        p.correctCount = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.progressStep = 0;
        p.selectedOption = null;
        p.answeredAt = null;
        p.lastAnswerCorrect = null;
        p.lastPointsGained = 0;
      }
      broadcastRoom(room);
      return;
    }

    case 'game:reaction': {
      if (!meta.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      const player = room?.players.get(meta.playerId);
      if (!room || !player) return;
      const now = Date.now();
      if (now - player.lastReactionAt < 900) return;
      const label = REACTION_MAP.get(msg.reactionId);
      if (!label) return;
      player.lastReactionAt = now;

      const reaction: OnlineReactionEvent = {
        id: crypto.randomBytes(6).toString('hex'),
        playerId: player.id,
        playerName: player.name,
        reactionId: msg.reactionId,
        label,
        createdAt: now,
      };
      room.reactions = [...room.reactions.slice(-5), reaction];
      room.lastActivityAt = now;

      for (const p of room.players.values()) {
        sendJson(p.socket, { type: 'room:reaction', reaction });
      }
      return;
    }
  }
}

async function bootstrap() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!ROOM_CODE_REGEX.test(code)) {
      res.status(400).json({ exists: false, error: 'Invalid room code format.' });
      return;
    }
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      phase: room.phase,
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS_PER_ROOM,
      worldId: room.settings.worldId,
    });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: 8192,
  });

  wss.on('connection', (ws) => {
    socketMeta.set(ws, { roomCode: null, playerId: null, isAlive: true });

    ws.on('pong', () => {
      const m = socketMeta.get(ws);
      if (m) m.isAlive = true;
    });

    ws.on('message', (data) => {
      handleMessage(ws, data.toString('utf8'));
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (!meta?.roomCode || !meta.playerId) return;
      const room = rooms.get(meta.roomCode);
      const player = room?.players.get(meta.playerId);
      if (room && player && player.socket === ws) {
        player.socket = null;
        player.connected = false;
        broadcastRoom(room);
      }
    });

    ws.on('error', () => {
      // Handled gracefully by close listener
    });
  });

  // Heartbeat keeps Cloud Run WebSocket proxies alive & cleans stale sockets
  const heartbeat = setInterval(() => {
    wss.clients.forEach((client) => {
      const m = socketMeta.get(client);
      if (!m) return;
      if (!m.isAlive) {
        client.terminate();
        return;
      }
      m.isAlive = false;
      client.ping();
    });

    // Prune rooms idle for > 45 minutes with no connected players
    const cutoff = Date.now() - 45 * 60 * 1000;
    for (const [code, room] of rooms.entries()) {
      const anyConnected = Array.from(room.players.values()).some((p) => p.connected);
      if (!anyConnected && room.lastActivityAt < cutoff) {
        clearRoomTimer(room);
        rooms.delete(code);
      }
    }
  }, 25000);

  wss.on('close', () => clearInterval(heartbeat));

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`MarocBlox server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start MarocBlox server:', err);
  process.exit(1);
});
