// Socket event constants — mirrors server/src/utils/events.js
export const EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',

  CREATE_ROOM: 'create_room',
  JOIN_ROOM: 'join_room',
  ROOM_CREATED: 'room_created',
  ROOM_JOINED: 'room_joined',
  PLAYER_JOINED: 'player_joined',
  PLAYER_DISCONNECTED: 'player_disconnected',
  ROOM_ERROR: 'room_error',

  SET_SECRET_NUMBER: 'set_secret_number',
  NUMBER_LOCKED: 'number_locked',
  BOTH_READY: 'both_ready',

  MAKE_GUESS: 'make_guess',
  GUESS_RESULT: 'guess_result',
  TURN_CHANGE: 'turn_change',
  TURN_TIMEOUT: 'turn_timeout',

  SCORE_UPDATE: 'score_update',
  GAME_OVER: 'game_over',

  REQUEST_REMATCH: 'request_rematch',
  REMATCH_REQUESTED: 'rematch_requested',
  REMATCH_START: 'rematch_start',

  TIMER_TICK: 'timer_tick',
};
