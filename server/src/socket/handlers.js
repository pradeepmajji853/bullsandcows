import { EVENTS } from '../utils/events.js';
import { validateNumber, calculateBullsAndCows, calculateScore } from '../utils/gameLogic.js';
import roomManager from '../game/RoomManager.js';

const TURN_TIME = 30; // seconds

function startTurnTimer(io, room) {
  if (room.turnTimer) clearTimeout(room.turnTimer);

  let timeLeft = TURN_TIME;

  // Send initial tick
  io.to(room.code).emit(EVENTS.TIMER_TICK, { timeLeft });

  const interval = setInterval(() => {
    timeLeft--;
    io.to(room.code).emit(EVENTS.TIMER_TICK, { timeLeft });

    if (timeLeft <= 0) {
      clearInterval(interval);
      // Current player loses their turn
      handleTurnTimeout(io, room);
    }
  }, 1000);

  // Store interval reference for cleanup
  room.turnTimer = interval;
}

function handleTurnTimeout(io, room) {
  if (room.state !== 'playing') return;

  const currentPlayer = room.players.find(p => p.id === room.currentTurn);
  if (!currentPlayer) return;

  // Add a timeout entry to their guess history
  currentPlayer.guessHistory.push({
    guess: '----',
    bulls: 0,
    cows: 0,
    score: 0,
    timedOut: true,
  });

  // Switch turn
  advanceTurn(io, room);
}

function advanceTurn(io, room) {
  const currentIdx = room.players.findIndex(p => p.id === room.currentTurn);
  const nextIdx = (currentIdx + 1) % 2;
  room.currentTurn = room.players[nextIdx].id;
  room.turnCount++;

  // Round increments every 2 turns (after both players had a turn)
  room.round = Math.floor(room.turnCount / 2) + 1;

  // Send updated game state
  emitGameState(io, room);

  // Start new timer
  startTurnTimer(io, room);
}

function emitGameState(io, room) {
  for (const player of room.players) {
    const opponent = room.players.find(p => p.id !== player.id);
    const state = {
      roomCode: room.code,
      state: room.state,
      currentTurn: room.currentTurn,
      round: room.round,
      digitLength: room.digitLength,
      you: {
        id: player.id,
        name: player.name,
        score: player.score,
        guessHistory: player.guessHistory,
        ready: player.ready,
        hasSecret: !!player.secretNumber,
      },
      opponent: opponent ? {
        id: opponent.id,
        name: opponent.name,
        score: opponent.score,
        guessHistory: opponent.guessHistory,
        ready: opponent.ready,
        hasSecret: !!opponent.secretNumber,
      } : null,
    };
    io.to(player.id).emit(EVENTS.TURN_CHANGE, state);
  }
}

function sanitizedRoomState(room, socketId) {
  const player = room.players.find(p => p.id === socketId);
  const opponent = room.players.find(p => p.id !== socketId);
  return {
    roomCode: room.code,
    state: room.state,
    currentTurn: room.currentTurn,
    round: room.round,
    digitLength: room.digitLength,
    playerCount: room.players.length,
    you: player ? {
      id: player.id,
      name: player.name,
      score: player.score,
      guessHistory: player.guessHistory,
      ready: player.ready,
      hasSecret: !!player.secretNumber,
    } : null,
    opponent: opponent ? {
      id: opponent.id,
      name: opponent.name,
      score: opponent.score,
      guessHistory: opponent.guessHistory,
      ready: opponent.ready,
      hasSecret: !!opponent.secretNumber,
    } : null,
  };
}

export function registerHandlers(io, socket) {
  // ---- CREATE ROOM ----
  socket.on(EVENTS.CREATE_ROOM, ({ playerName, digitLength }) => {
    const room = roomManager.createRoom(playerName);
    room.digitLength = digitLength === 3 ? 3 : 4;
    room.state = 'waiting';

    const result = roomManager.addPlayer(room.code, socket.id, playerName);
    if (result.error) {
      socket.emit(EVENTS.ROOM_ERROR, { message: result.error });
      return;
    }

    socket.join(room.code);
    socket.emit(EVENTS.ROOM_CREATED, sanitizedRoomState(room, socket.id));
  });

  // ---- JOIN ROOM ----
  socket.on(EVENTS.JOIN_ROOM, ({ roomCode, playerName }) => {
    const code = roomCode.toUpperCase().trim();
    const room = roomManager.getRoom(code);

    if (!room) {
      socket.emit(EVENTS.ROOM_ERROR, { message: 'Room not found' });
      return;
    }

    const result = roomManager.addPlayer(code, socket.id, playerName);
    if (result.error) {
      socket.emit(EVENTS.ROOM_ERROR, { message: result.error });
      return;
    }

    room.state = 'selecting';
    socket.join(code);

    // Notify joining player
    socket.emit(EVENTS.ROOM_JOINED, sanitizedRoomState(room, socket.id));

    // Notify other player
    const opponent = roomManager.getOpponent(code, socket.id);
    if (opponent) {
      io.to(opponent.id).emit(EVENTS.PLAYER_JOINED, sanitizedRoomState(room, opponent.id));
    }
  });

  // ---- SET SECRET NUMBER ----
  socket.on(EVENTS.SET_SECRET_NUMBER, ({ roomCode, number }) => {
    const room = roomManager.getRoom(roomCode);
    if (!room) {
      socket.emit(EVENTS.ROOM_ERROR, { message: 'Room not found' });
      return;
    }

    if (!validateNumber(number) || number.length !== room.digitLength) {
      socket.emit(EVENTS.ROOM_ERROR, { message: `Invalid number. Must be ${room.digitLength} unique digits (1-9).` });
      return;
    }

    const { allReady } = roomManager.setSecretNumber(roomCode, socket.id, number);

    // Confirm lock to the player
    socket.emit(EVENTS.NUMBER_LOCKED, { locked: true });

    // Tell opponent this player is ready
    const opponent = roomManager.getOpponent(roomCode, socket.id);
    if (opponent) {
      io.to(opponent.id).emit(EVENTS.NUMBER_LOCKED, {
        opponentReady: true,
      });
    }

    if (allReady) {
      // Both ready – start the game
      io.to(roomCode).emit(EVENTS.BOTH_READY, { digitLength: room.digitLength });
      emitGameState(io, room);
      startTurnTimer(io, room);
    }
  });

  // ---- MAKE GUESS ----
  socket.on(EVENTS.MAKE_GUESS, ({ roomCode, guess }) => {
    const room = roomManager.getRoom(roomCode);
    if (!room || room.state !== 'playing') {
      socket.emit(EVENTS.ROOM_ERROR, { message: 'Game is not in progress' });
      return;
    }

    if (room.currentTurn !== socket.id) {
      socket.emit(EVENTS.ROOM_ERROR, { message: 'Not your turn' });
      return;
    }

    if (!validateNumber(guess) || guess.length !== room.digitLength) {
      socket.emit(EVENTS.ROOM_ERROR, { message: `Invalid guess. Must be ${room.digitLength} unique digits (1-9).` });
      return;
    }

    const opponent = roomManager.getOpponent(roomCode, socket.id);
    if (!opponent || !opponent.secretNumber) {
      socket.emit(EVENTS.ROOM_ERROR, { message: 'Opponent not ready' });
      return;
    }

    const { bulls, cows } = calculateBullsAndCows(opponent.secretNumber, guess);
    const score = calculateScore(bulls, cows, room.round);

    const player = roomManager.getPlayer(roomCode, socket.id);
    player.score += score;

    player.guessHistory.push({
      guess,
      bulls,
      cows,
      score,
      round: room.round,
    });

    // Send result to guessing player
    socket.emit(EVENTS.GUESS_RESULT, {
      guess,
      bulls,
      cows,
      score,
      totalScore: player.score,
      round: room.round,
    });

    // Send score update to both
    io.to(roomCode).emit(EVENTS.SCORE_UPDATE, {
      scores: room.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    });

    // Check for win
    if (bulls === room.digitLength) {
      // Winner!
      room.state = 'finished';
      if (room.turnTimer) {
        clearInterval(room.turnTimer);
        room.turnTimer = null;
      }

      // Bonus points for winning early
      const winBonus = Math.max(0, (10 - room.round) * 5);
      player.score += winBonus;

      io.to(roomCode).emit(EVENTS.GAME_OVER, {
        winner: { id: player.id, name: player.name, score: player.score },
        loser: { id: opponent.id, name: opponent.name, score: opponent.score },
        winBonus,
        secretNumbers: {
          [player.id]: player.secretNumber,
          [opponent.id]: opponent.secretNumber,
        },
      });
      return;
    }

    // Advance turn
    advanceTurn(io, room);
  });

  // ---- REMATCH ----
  socket.on(EVENTS.REQUEST_REMATCH, ({ roomCode }) => {
    const room = roomManager.getRoom(roomCode);
    if (!room) return;

    room.rematchVotes.add(socket.id);

    if (room.rematchVotes.size === 2) {
      roomManager.resetRoom(room);
      io.to(roomCode).emit(EVENTS.REMATCH_START, sanitizedRoomState(room, room.players[0]?.id));
    } else {
      const opponent = roomManager.getOpponent(roomCode, socket.id);
      if (opponent) {
        io.to(opponent.id).emit(EVENTS.REMATCH_REQUESTED, { from: socket.id });
      }
    }
  });

  // ---- DISCONNECT ----
  socket.on(EVENTS.DISCONNECT, () => {
    const result = roomManager.removePlayer(socket.id);
    if (result && result.room && result.room.players.length > 0) {
      const remaining = result.room.players[0];
      io.to(remaining.id).emit(EVENTS.PLAYER_DISCONNECTED, {
        message: 'Opponent disconnected',
      });
    }
  });
}