import { generateRoomCode } from '../utils/gameLogic.js';

/**
 * Manages all game rooms in memory.
 */
class RoomManager {
  constructor() {
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
  }

  createRoom(playerName) {
    let code = generateRoomCode();
    while (this.rooms.has(code)) {
      code = generateRoomCode();
    }

    const room = {
      code,
      players: [],
      state: 'waiting',       // waiting | selecting | playing | finished
      currentTurn: null,       // socket id of whose turn it is
      round: 0,               // incremented every 2 turns (both players guess once)
      turnCount: 0,           // total turns taken
      digitLength: 4,         // default 4 digits
      rematchVotes: new Set(),
      turnTimer: null,
    };

    this.rooms.set(code, room);
    return room;
  }

  getRoom(code) {
    return this.rooms.get(code) || null;
  }

  addPlayer(code, socketId, playerName) {
    const room = this.rooms.get(code);
    if (!room) return { error: 'Room not found' };
    if (room.players.length >= 2) return { error: 'Room is full' };
    if (room.players.some(p => p.id === socketId)) return { error: 'Already in room' };

    const player = {
      id: socketId,
      name: playerName,
      secretNumber: null,
      score: 0,
      guessHistory: [],
      ready: false,
    };

    room.players.push(player);
    return { player, room };
  }

  getPlayer(code, socketId) {
    const room = this.rooms.get(code);
    if (!room) return null;
    return room.players.find(p => p.id === socketId) || null;
  }

  getOpponent(code, socketId) {
    const room = this.rooms.get(code);
    if (!room) return null;
    return room.players.find(p => p.id !== socketId) || null;
  }

  setSecretNumber(code, socketId, number) {
    const player = this.getPlayer(code, socketId);
    if (!player) return { error: 'Player not found' };
    player.secretNumber = number;
    player.ready = true;

    const room = this.rooms.get(code);
    const allReady = room.players.length === 2 && room.players.every(p => p.ready);

    if (allReady) {
      room.state = 'playing';
      room.currentTurn = room.players[0].id;
      room.round = 1;
      room.turnCount = 0;
    }

    return { allReady, room };
  }

  removePlayer(socketId) {
    for (const [code, room] of this.rooms) {
      const idx = room.players.findIndex(p => p.id === socketId);
      if (idx !== -1) {
        room.players.splice(idx, 1);
        if (room.turnTimer) {
          clearTimeout(room.turnTimer);
          room.turnTimer = null;
        }
        if (room.players.length === 0) {
          this.rooms.delete(code);
        } else {
          room.state = 'waiting';
        }
        return { code, room };
      }
    }
    return null;
  }

  findRoomBySocket(socketId) {
    for (const [code, room] of this.rooms) {
      if (room.players.some(p => p.id === socketId)) {
        return code;
      }
    }
    return null;
  }

  resetRoom(room) {
    room.state = 'selecting';
    room.currentTurn = null;
    room.round = 0;
    room.turnCount = 0;
    room.rematchVotes.clear();
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = null;
    }
    for (const player of room.players) {
      player.secretNumber = null;
      player.score = 0;
      player.guessHistory = [];
      player.ready = false;
    }
  }
}

export default new RoomManager();