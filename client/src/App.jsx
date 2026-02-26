import { useState, useEffect, useCallback } from 'react';
import { useSocket } from './hooks/useSocket';
import { EVENTS } from './utils/events';
import Lobby from './components/Lobby';
import WaitingRoom from './components/WaitingRoom';
import NumberSelection from './components/NumberSelection';
import GameBoard from './components/GameBoard';
import GameOver from './components/GameOver';
import DisconnectOverlay from './components/DisconnectOverlay';

/*
  App phases:
    lobby      → create/join room
    waiting    → room created, waiting for 2nd player
    selecting  → both in room, choosing secret numbers
    playing    → guessing phase
    finished   → game over
*/

function App() {
  const { emit, on, off, connected } = useSocket();

  const [phase, setPhase] = useState('lobby');
  const [roomCode, setRoomCode] = useState('');
  const [digitLength, setDigitLength] = useState(4);
  const [gameState, setGameState] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOverResult, setGameOverResult] = useState(null);
  const [opponentReady, setOpponentReady] = useState(false);
  const [disconnected, setDisconnected] = useState(false);
  const [rematchRequested, setRematchRequested] = useState(false);
  const [error, setError] = useState('');

  const resetAll = useCallback(() => {
    setPhase('lobby');
    setRoomCode('');
    setGameState(null);
    setTimeLeft(30);
    setGameOverResult(null);
    setOpponentReady(false);
    setDisconnected(false);
    setRematchRequested(false);
    setError('');
  }, []);

  useEffect(() => {
    // ---- Room events ----
    const unsubs = [];

    unsubs.push(on(EVENTS.ROOM_CREATED, (data) => {
      setRoomCode(data.roomCode);
      setDigitLength(data.digitLength);
      setPhase('waiting');
    }));

    unsubs.push(on(EVENTS.ROOM_JOINED, (data) => {
      setRoomCode(data.roomCode);
      setDigitLength(data.digitLength);
      setPhase('selecting');
    }));

    unsubs.push(on(EVENTS.PLAYER_JOINED, (data) => {
      setDigitLength(data.digitLength);
      setPhase('selecting');
    }));

    unsubs.push(on(EVENTS.ROOM_ERROR, (data) => {
      setError(data.message);
      setTimeout(() => setError(''), 4000);
    }));

    // ---- Number selection ----
    unsubs.push(on(EVENTS.NUMBER_LOCKED, (data) => {
      if (data.opponentReady) {
        setOpponentReady(true);
      }
    }));

    unsubs.push(on(EVENTS.BOTH_READY, (data) => {
      setDigitLength(data.digitLength);
    }));

    // ---- Gameplay ----
    unsubs.push(on(EVENTS.TURN_CHANGE, (state) => {
      setGameState(state);
      setPhase('playing');
    }));

    unsubs.push(on(EVENTS.GUESS_RESULT, (data) => {
      // Handled via TURN_CHANGE which sends full state
    }));

    unsubs.push(on(EVENTS.SCORE_UPDATE, (data) => {
      // Scores are updated via TURN_CHANGE
    }));

    unsubs.push(on(EVENTS.TIMER_TICK, (data) => {
      setTimeLeft(data.timeLeft);
    }));

    // ---- Game over ----
    unsubs.push(on(EVENTS.GAME_OVER, (result) => {
      setGameOverResult(result);
      setPhase('finished');
    }));

    // ---- Rematch ----
    unsubs.push(on(EVENTS.REMATCH_REQUESTED, () => {
      // Opponent wants rematch
    }));

    unsubs.push(on(EVENTS.REMATCH_START, () => {
      setGameOverResult(null);
      setOpponentReady(false);
      setRematchRequested(false);
      setPhase('selecting');
    }));

    // ---- Disconnect ----
    unsubs.push(on(EVENTS.PLAYER_DISCONNECTED, () => {
      setDisconnected(true);
    }));

    return () => {
      unsubs.forEach(unsub => typeof unsub === 'function' && unsub());
    };
  }, [on, off]);

  const handleRematchRequest = () => {
    setRematchRequested(true);
    emit(EVENTS.REQUEST_REMATCH, { roomCode });
  };

  return (
    <div className="relative">
      {/* Error Toast */}
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-red-500/15 border border-red-500/25 text-red-400 px-6 py-3 rounded-xl shadow-2xl text-sm font-bold backdrop-blur-md animate-fade-in-down">
          ⚠️ {error}
        </div>
      )}

      {/* Disconnect Overlay */}
      {disconnected && <DisconnectOverlay onBackToLobby={resetAll} />}

      {/* Game Over Overlay */}
      {phase === 'finished' && gameOverResult && (
        <GameOver
          result={gameOverResult}
          myId={gameState?.you?.id}
          emit={emit}
          roomCode={roomCode}
          rematchRequested={rematchRequested}
        />
      )}

      {/* Phases */}
      {phase === 'lobby' && (
        <Lobby emit={emit} connected={connected} />
      )}

      {phase === 'waiting' && (
        <WaitingRoom roomCode={roomCode} />
      )}

      {phase === 'selecting' && (
        <NumberSelection
          emit={emit}
          roomCode={roomCode}
          digitLength={digitLength}
          opponentReady={opponentReady}
        />
      )}

      {(phase === 'playing' || phase === 'finished') && gameState && (
        <GameBoard
          emit={emit}
          gameState={gameState}
          timeLeft={timeLeft}
        />
      )}
    </div>
  );
}

export default App;
