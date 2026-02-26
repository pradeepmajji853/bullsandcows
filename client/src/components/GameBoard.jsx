import { useState } from 'react';
import { EVENTS } from '../utils/events';
import ScoreBoard from './ScoreBoard';
import GuessHistory from './GuessHistory';

export default function GameBoard({ emit, gameState, timeLeft }) {
  const { roomCode, currentTurn, round, digitLength, you, opponent } = gameState;
  const isMyTurn = currentTurn === you?.id;

  const [digits, setDigits] = useState(Array(digitLength).fill(''));
  const [error, setError] = useState('');

  const handleDigitChange = (index, value) => {
    const val = value.replace(/[^1-9]/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    setError('');
    if (val && index < digitLength - 1) {
      document.getElementById(`guess-digit-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      document.getElementById(`guess-digit-${index - 1}`)?.focus();
    }
    if (e.key === 'Enter') handleGuess();
  };

  const handleGuess = () => {
    const guess = digits.join('');
    if (guess.length !== digitLength) { setError(`Enter all ${digitLength} digits`); return; }
    if (new Set(guess.split('')).size !== digitLength) { setError('All digits must be unique'); return; }
    emit(EVENTS.MAKE_GUESS, { roomCode, guess });
    setDigits(Array(digitLength).fill(''));
    setTimeout(() => document.getElementById('guess-digit-0')?.focus(), 100);
  };

  const getMultiplierLabel = () => {
    if (round <= 1) return '×1';
    if (round === 2) return '×1.5';
    if (round === 3) return '×2';
    return '×3';
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] bg-radial-glow p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/3 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-4 animate-fade-in-down">
          <h1 className="text-xl font-black shimmer-text inline-block">🐂 Bulls & Cows</h1>
          <div className="flex items-center justify-center gap-3 mt-1">
            <span className="text-[10px] text-slate-600 font-mono">Room: {roomCode}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 font-bold border border-white/5">
              Multiplier {getMultiplierLabel()}
            </span>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="mb-4">
          <ScoreBoard
            you={you}
            opponent={opponent}
            round={round}
            timeLeft={timeLeft}
            currentTurn={currentTurn}
            myId={you?.id}
          />
        </div>

        {/* Guess Input */}
        <div className={`glass rounded-2xl p-5 mb-4 shadow-2xl shadow-black/20 transition-all duration-500 animate-fade-in-up delay-100 ${
          isMyTurn ? 'border-amber-400/20 ring-1 ring-amber-400/10' : 'border-white/5'
        }`}>
          <div className="flex items-center justify-center gap-3 mb-3">
            {digits.map((d, i) => (
              <input
                key={i}
                id={`guess-digit-${i}`}
                type="text"
                inputMode="numeric"
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                disabled={!isMyTurn}
                maxLength={1}
                className={`w-14 h-16 text-center text-2xl font-black font-mono rounded-xl border-2 transition-all duration-300 focus:outline-none ${
                  isMyTurn
                    ? d
                      ? 'bg-amber-500/10 border-amber-400/40 text-amber-400 shadow-lg shadow-amber-500/5'
                      : 'bg-white/5 border-white/10 text-white focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20 focus:bg-amber-500/5'
                    : 'bg-white/3 border-white/5 text-slate-600 cursor-not-allowed'
                }`}
              />
            ))}
            <button
              onClick={handleGuess}
              disabled={!isMyTurn}
              className="h-16 px-6 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed active:scale-[0.96] hover:shadow-amber-500/35 hover:-translate-y-0.5 disabled:hover:translate-y-0"
            >
              Guess →
            </button>
          </div>
          {error && (
            <div className="text-center px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium animate-fade-in-scale">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Guess History */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up delay-200">
          <div className="animate-slide-in-left delay-300">
            <GuessHistory
              guesses={you?.guessHistory || []}
              title={`Your Guesses · ${you?.name || 'You'}`}
              color="amber"
            />
          </div>
          <div className="animate-slide-in-right delay-300">
            <GuessHistory
              guesses={opponent?.guessHistory || []}
              title={`Opponent · ${opponent?.name || 'Opponent'}`}
              color="violet"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
