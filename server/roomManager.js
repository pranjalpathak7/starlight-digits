import {
  DEFAULT_DIGITS,
  MAX_DIGITS,
  MIN_DIGITS,
  REVEAL_DURATION_MS,
  TURN_DURATION_MS,
  evaluateGuess,
  getEncouragement,
  isValidDigits,
  normalizeRoomId,
  normalizeUsername,
} from './gameLogic.js';

const STALE_ROOM_TTL_MS = 30 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

export class RoomManager {
  constructor({ onStateChange, onTurnTimeout } = {}) {
    this.rooms = new Map();
    this.socketToSession = new Map();
    this.onStateChange = onStateChange || onTurnTimeout || (() => {});

    this.cleanupTimer = setInterval(() => {
      this.cleanupStaleRooms();
    }, CLEANUP_INTERVAL_MS);
    if (typeof this.cleanupTimer.unref === 'function') {
      this.cleanupTimer.unref();
    }
  }

  cleanupStaleRooms() {
    const now = Date.now();
    for (const [roomId, room] of this.rooms.entries()) {
      const anyConnected = room.players.some((p) => p.connected);
      if (!anyConnected && now - room.lastActivityAt > STALE_ROOM_TTL_MS) {
        this.clearTurnTimer(room);
        this.clearRevealTimer(room);
        this.rooms.delete(roomId);
      }
    }
  }

  destroy() {
    clearInterval(this.cleanupTimer);
    for (const room of this.rooms.values()) {
      this.clearTurnTimer(room);
      this.clearRevealTimer(room);
    }
    this.rooms.clear();
    this.socketToSession.clear();
  }

  getRoomCount() {
    return this.rooms.size;
  }

  getSession(socketId) {
    const ref = this.socketToSession.get(socketId);
    if (!ref) return null;
    const room = this.rooms.get(ref.roomId);
    if (!room) return null;
    const player = room.players.find((p) => p.id === ref.playerId);
    if (!player) return null;
    return { room, player };
  }

  clearTurnTimer(room) {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = null;
    }
  }

  clearRevealTimer(room) {
    if (room.revealTimer) {
      clearTimeout(room.revealTimer);
      room.revealTimer = null;
    }
  }

  startTurnTimer(room, durationMs = TURN_DURATION_MS) {
    this.clearTurnTimer(room);
    const safeDuration = Math.max(250, durationMs);
    room.turnEndsAt = Date.now() + safeDuration;
    room.turnRemainingMs = null;

    room.turnTimer = setTimeout(() => {
      room.turnTimer = null;
      this.handleTurnTimeout(room);
    }, safeDuration);

    if (typeof room.turnTimer.unref === 'function') {
      room.turnTimer.unref();
    }
  }

  startRevealTimer(room, durationMs = REVEAL_DURATION_MS) {
    this.clearRevealTimer(room);
    const safeDuration = Math.max(250, durationMs);
    room.revealEndsAt = Date.now() + safeDuration;
    room.revealRemainingMs = null;

    room.revealTimer = setTimeout(() => {
      room.revealTimer = null;
      this.finishReveal(room);
    }, safeDuration);

    if (typeof room.revealTimer.unref === 'function') {
      room.revealTimer.unref();
    }
  }

  finishReveal(room) {
    if (room.phase !== 'playing' || room.paused || !room.revealEntry) return;
    this.clearRevealTimer(room);
    room.revealEntry = null;
    room.revealEndsAt = null;
    room.revealRemainingMs = null;
    room.liveDraft = '';
    room.currentTurnIndex = 1 - room.currentTurnIndex;
    room.lastActivityAt = Date.now();
    this.startTurnTimer(room, TURN_DURATION_MS);
    this.onStateChange(room);
  }

  handleTurnTimeout(room) {
    if (room.phase !== 'playing' || room.paused || room.revealEntry) return;
    if (room.currentTurnIndex === null || !room.players[room.currentTurnIndex]) return;

    const activePlayer = room.players[room.currentTurnIndex];
    room.guesses.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      roundNumber: room.roundNumber,
      guesserId: activePlayer.id,
      guesserName: activePlayer.username,
      guess: null,
      correctDigits: 0,
      correctPlace: 0,
      isWin: false,
      timedOut: true,
      closenessLevel: null,
      message: null,
      timestamp: Date.now(),
    });

    room.liveDraft = '';
    room.currentTurnIndex = 1 - room.currentTurnIndex;
    room.lastActivityAt = Date.now();
    this.startTurnTimer(room, TURN_DURATION_MS);
    this.onStateChange(room);
  }

  joinRoom(rawRoomId, rawUsername, socketId) {
    const roomId = normalizeRoomId(rawRoomId);
    const { username, usernameKey } = normalizeUsername(rawUsername);

    if (!roomId) {
      return { error: 'Please enter a valid Room ID (letters or numbers).' };
    }
    if (!username) {
      return { error: 'Please enter your name (up to 20 characters).' };
    }

    // If this socket was previously in another room, clean up old binding first
    if (this.socketToSession.has(socketId)) {
      this.markPlayerOffline(socketId);
    }

    let room = this.rooms.get(roomId);

    if (!room) {
      const adminPlayer = {
        id: usernameKey,
        username,
        socketId,
        isAdmin: true,
        connected: true,
        secret: null,
        secretLocked: false,
        score: 0,
      };
      room = {
        roomId,
        phase: 'lobby',
        digitCount: DEFAULT_DIGITS,
        players: [adminPlayer],
        currentTurnIndex: null,
        starterIndex: 0,
        turnEndsAt: null,
        turnRemainingMs: null,
        turnTimer: null,
        revealEntry: null,
        revealEndsAt: null,
        revealRemainingMs: null,
        revealTimer: null,
        paused: false,
        pausedReason: null,
        liveDraft: '',
        guesses: [],
        winnerId: null,
        roundNumber: 1,
        startedAt: null,
        finishedAt: null,
        lastActivityAt: Date.now(),
      };
      this.rooms.set(roomId, room);
      this.socketToSession.set(socketId, { roomId, playerId: adminPlayer.id });
      return { room, player: adminPlayer, reconnected: false };
    }

    room.lastActivityAt = Date.now();

    // Check if returning player matches by exact usernameKey
    const existing = room.players.find((p) => p.id === usernameKey);
    if (existing) {
      if (existing.connected) {
        return { error: 'That username is already active in this room.' };
      }

      existing.socketId = socketId;
      existing.connected = true;
      existing.username = username;
      this.socketToSession.set(socketId, { roomId, playerId: existing.id });

      const allConnected = room.players.every((p) => p.connected);
      if (room.paused && allConnected) {
        room.paused = false;
        room.pausedReason = null;
        if (room.phase === 'playing') {
          if (room.revealRemainingMs !== null) {
            this.startRevealTimer(room, room.revealRemainingMs);
          } else if (room.turnRemainingMs !== null) {
            this.startTurnTimer(room, room.turnRemainingMs);
          }
        }
      }

      return { room, player: existing, reconnected: true };
    }

    if (room.players.length >= 2) {
      const hasOfflinePlayer = room.players.some((p) => !p.connected);
      if (hasOfflinePlayer) {
        return {
          error:
            'This room is already occupied. Only the disconnected player can rejoin with their exact username.',
        };
      }
      return { error: 'This room is already full and occupied.' };
    }

    if (room.phase !== 'lobby') {
      return { error: 'This room is already occupied by an active game.' };
    }

    const secondPlayer = {
      id: usernameKey,
      username,
      socketId,
      isAdmin: false,
      connected: true,
      secret: null,
      secretLocked: false,
      score: 0,
    };
    room.players.push(secondPlayer);
    this.socketToSession.set(socketId, { roomId, playerId: secondPlayer.id });

    return { room, player: secondPlayer, reconnected: false };
  }

  /**
   * Mark a player offline on either socket disconnect or intentional leave.
   * Preserves all scores, guesses, secrets, and freezes active timers while
   * the other player remains connected. Deletes the room immediately if both
   * players are now offline.
   */
  markPlayerOffline(socketId) {
    const session = this.getSession(socketId);
    this.socketToSession.delete(socketId);
    if (!session) return null;

    const { room, player } = session;
    player.connected = false;
    player.socketId = null;
    room.lastActivityAt = Date.now();

    const anyConnected = room.players.some((p) => p.connected);
    if (!anyConnected) {
      this.clearTurnTimer(room);
      this.clearRevealTimer(room);
      this.rooms.delete(room.roomId);
      return { roomDeleted: true, roomId: room.roomId, player };
    }

    if (room.phase === 'setup' || room.phase === 'playing') {
      room.paused = true;
      room.pausedReason = `${player.username} is offline`;

      if (room.phase === 'playing') {
        if (room.revealEndsAt !== null) {
          room.revealRemainingMs = Math.max(0, room.revealEndsAt - Date.now());
          room.revealEndsAt = null;
          this.clearRevealTimer(room);
        } else if (room.turnEndsAt !== null) {
          room.turnRemainingMs = Math.max(0, room.turnEndsAt - Date.now());
          room.turnEndsAt = null;
          this.clearTurnTimer(room);
        }
      }
    }

    return { roomDeleted: false, room, player };
  }

  handleDisconnect(socketId) {
    return this.markPlayerOffline(socketId);
  }

  leaveRoom(socketId) {
    return this.markPlayerOffline(socketId);
  }

  setDigitCount(socketId, rawDigitCount) {
    const session = this.getSession(socketId);
    if (!session) return { error: 'Not in a room.' };

    const { room, player } = session;
    if (!player.isAdmin) {
      return { error: 'Only the room admin can change the digit count.' };
    }
    if (room.phase !== 'lobby' && room.phase !== 'finished') {
      return { error: 'Cannot change digit count while a round is active.' };
    }

    const digitCount = Number(rawDigitCount);
    if (!Number.isInteger(digitCount) || digitCount < MIN_DIGITS || digitCount > MAX_DIGITS) {
      return { error: `Digit count must be between ${MIN_DIGITS} and ${MAX_DIGITS}.` };
    }

    room.digitCount = digitCount;
    room.lastActivityAt = Date.now();
    return { room };
  }

  startGame(socketId) {
    const session = this.getSession(socketId);
    if (!session) return { error: 'Not in a room.' };

    const { room, player } = session;
    if (!player.isAdmin) {
      return { error: 'Only the room admin can start the game.' };
    }
    if (room.phase !== 'lobby' && room.phase !== 'finished') {
      return { error: 'Game is already in progress.' };
    }
    if (room.players.length < 2 || !room.players.every((p) => p.connected)) {
      return { error: 'Both players must be connected to start.' };
    }

    if (room.phase === 'finished') {
      room.roundNumber += 1;
    }

    this.clearTurnTimer(room);
    this.clearRevealTimer(room);
    for (const p of room.players) {
      p.secret = null;
      p.secretLocked = false;
    }

    room.phase = 'setup';
    room.currentTurnIndex = null;
    room.turnEndsAt = null;
    room.turnRemainingMs = null;
    room.revealEntry = null;
    room.revealEndsAt = null;
    room.revealRemainingMs = null;
    room.paused = false;
    room.pausedReason = null;
    room.liveDraft = '';
    room.guesses = [];
    room.winnerId = null;
    room.startedAt = null;
    room.finishedAt = null;
    room.lastActivityAt = Date.now();

    return { room };
  }

  submitSecret(socketId, secret) {
    const session = this.getSession(socketId);
    if (!session) return { error: 'Not in a room.' };

    const { room, player } = session;
    if (room.phase !== 'setup') {
      return { error: 'Not currently in secret setup phase.' };
    }
    if (room.paused) {
      return { error: 'Game is paused waiting for your partner to reconnect.' };
    }
    if (player.secretLocked) {
      return { error: 'Your secret number is already locked in.' };
    }

    const value = typeof secret === 'string' ? secret.trim() : '';
    if (!isValidDigits(value, room.digitCount)) {
      return { error: `Please enter a valid ${room.digitCount}-digit number.` };
    }

    player.secret = value;
    player.secretLocked = true;
    room.lastActivityAt = Date.now();

    const bothLocked = room.players.length === 2 && room.players.every((p) => p.secretLocked);
    if (bothLocked) {
      room.phase = 'playing';
      room.startedAt = Date.now();
      room.currentTurnIndex = room.starterIndex % room.players.length;
      room.starterIndex = 1 - (room.starterIndex % 2);
      room.liveDraft = '';
      this.startTurnTimer(room, TURN_DURATION_MS);
    }

    return { room, bothLocked };
  }

  updateLiveTyping(socketId, rawValue) {
    const session = this.getSession(socketId);
    if (!session) return null;

    const { room, player } = session;
    if (room.phase !== 'playing' || room.paused || room.revealEntry) return null;

    const activePlayer = room.players[room.currentTurnIndex];
    if (!activePlayer || activePlayer.id !== player.id) return null;

    const sanitized =
      typeof rawValue === 'string'
        ? rawValue.replace(/\D/g, '').slice(0, room.digitCount)
        : '';

    room.liveDraft = sanitized;
    room.lastActivityAt = Date.now();

    const opponent = room.players.find((p) => p.id !== player.id);
    return {
      room,
      player,
      opponent,
      value: sanitized,
    };
  }

  submitGuess(socketId, rawGuess) {
    const session = this.getSession(socketId);
    if (!session) return { error: 'Not in a room.' };

    const { room, player } = session;
    if (room.phase !== 'playing') {
      return { error: 'Game is not currently active.' };
    }
    if (room.paused) {
      return { error: 'Game is paused while waiting for reconnection.' };
    }
    if (room.revealEntry) {
      return { error: 'Please wait for the next turn to begin.' };
    }

    const activePlayer = room.players[room.currentTurnIndex];
    if (!activePlayer || activePlayer.id !== player.id) {
      return { error: 'Wait for your turn before guessing.' };
    }

    const guess = typeof rawGuess === 'string' ? rawGuess.trim() : '';
    if (!isValidDigits(guess, room.digitCount)) {
      return { error: `Guess must be exactly ${room.digitCount} digits.` };
    }

    const opponent = room.players.find((p) => p.id !== player.id);
    if (!opponent || !opponent.secret) {
      return { error: 'Opponent secret is unavailable.' };
    }

    const result = evaluateGuess(opponent.secret, guess);
    const { message, closenessLevel } = getEncouragement(
      room.digitCount,
      result.correctDigits,
      result.correctPlace,
      result.isWin
    );

    this.clearTurnTimer(room);
    room.liveDraft = '';
    room.lastActivityAt = Date.now();

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      roundNumber: room.roundNumber,
      guesserId: player.id,
      guesserName: player.username,
      nextTurnPlayerName: opponent.username,
      guess,
      correctDigits: result.correctDigits,
      correctPlace: result.correctPlace,
      isWin: result.isWin,
      timedOut: false,
      closenessLevel,
      message,
      timestamp: Date.now(),
    };
    room.guesses.push(entry);

    if (result.isWin) {
      this.clearRevealTimer(room);
      room.phase = 'finished';
      room.winnerId = player.id;
      player.score += 1;
      room.finishedAt = Date.now();
      room.turnEndsAt = null;
      room.turnRemainingMs = null;
      room.revealEntry = null;
      room.revealEndsAt = null;
      room.revealRemainingMs = null;
    } else {
      room.turnEndsAt = null;
      room.turnRemainingMs = null;
      room.revealEntry = entry;
      this.startRevealTimer(room, REVEAL_DURATION_MS);
    }

    return { room, entry, isWin: result.isWin };
  }

  serializeRoomForPlayer(room, playerId) {
    const me = room.players.find((p) => p.id === playerId) || null;
    const opponent = room.players.find((p) => p.id !== playerId) || null;
    const activePlayer =
      room.currentTurnIndex !== null ? room.players[room.currentTurnIndex] || null : null;

    const toPublicPlayer = (p) =>
      p
        ? {
            id: p.id,
            username: p.username,
            isAdmin: p.isAdmin,
            connected: p.connected,
            secretLocked: p.secretLocked,
            score: p.score,
            secret: room.phase === 'finished' ? p.secret : null,
          }
        : null;

    return {
      roomId: room.roomId,
      phase: room.phase,
      digitCount: room.digitCount,
      roundNumber: room.roundNumber,
      paused: room.paused,
      pausedReason: room.pausedReason,
      currentTurnPlayerId: activePlayer ? activePlayer.id : null,
      turnEndsAt: room.turnEndsAt,
      turnRemainingMs: room.turnRemainingMs,
      turnDurationMs: TURN_DURATION_MS,
      revealEntry: room.revealEntry,
      revealEndsAt: room.revealEndsAt,
      revealRemainingMs: room.revealRemainingMs,
      revealDurationMs: REVEAL_DURATION_MS,
      liveDraft: room.liveDraft,
      guesses: room.guesses,
      winnerId: room.winnerId,
      startedAt: room.startedAt,
      finishedAt: room.finishedAt,
      serverNow: Date.now(),
      me: toPublicPlayer(me),
      opponent: toPublicPlayer(opponent),
      mySecret: me ? me.secret : null,
    };
  }
}
