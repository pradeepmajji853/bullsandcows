import { useState } from 'react';
import { EVENTS } from '../utils/events';

export default function NumberSelection({ emit, roomCode, digitLength, opponentReady }) {
  const [digits, setDigits] = useState(Array(digitLength).fill(''));
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState('');

  const handleDigitChange = (index, value) => {
    if (locked) return;
    const val = value.replace(/[^1-9]/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    setError('');
    if (val && index < digitLength - 1) {
      document.getElementById(`digit-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      document.getElementById(`digit-${index - 1}`)?.focus();
    }
  };

  const handleLock = () => {
    const numStr = digits.join('');
    if (numStr.length !== digitLength) { setError(`Enter all ${digitLength} digits`); return; }
    if (!/^[1-9]+$/.test(numStr)) { setError('Only digits 1-9 allowed'); return; }
    if (new Set(numStr.split('')).size !== digitLength) { setError('All digits must be unique'); return; }
    setLocked(true);
    emit(EVENTS.SET_SECRET_NUMBER, { roomCode, number: numStr });
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] bg-radial-glow flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-10 right-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl animate-float delay-200" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl animate-float" />

      <div className="w-full max-w-lg text-center relative z-10">
        {/* Header */}
        <div className="mb-8 animate-fade-in-down">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400/15 to-teal-500/15 border border-emerald-400/20 mb-4">
            <span className="text-3xl">🔐</span>
          </div>
          <h2 className="text-3xl font-black text-white mb-2">Choose Your Secret</h2>
          <p className="text-slate-400 text-sm font-medium">
            Pick <span className="text-amber-400 font-bold">{digitLength}</span> unique digits (1–9). Your opponent will try to crack it!
          </p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-2xl p-8 shadow-2xl shadow-black/30 mb-6 animate-fade-in-scale delay-100">
          {/* Digit Inputs */}
          <div className="flex justify-center gap-3 mb-6">
            {digits.map((d, i) => (
              <div key={i} className="relative animate-pop-in" style={{ animationDelay: `${i * 0.1 + 0.2}s` }}>
                <input
                  id={`digit-${i}`}
                  type="text"
                  inputMode="numeric"
                  value={d}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  disabled={locked}
                  maxLength={1}
                  className={`w-18 h-22 text-center text-4xl font-black font-mono rounded-xl border-2 transition-all duration-300 focus:outline-none ${
                    locked
                      ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-400 shadow-lg shadow-emerald-500/10'
                      : d
                        ? 'bg-amber-500/10 border-amber-400/40 text-amber-400 shadow-lg shadow-amber-500/10'
                        : 'bg-white/5 border-white/10 text-white focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20 focus:bg-amber-500/5'
                  }`}
                  style={{ width: '4.5rem', height: '5.5rem' }}
                />
                {locked && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center animate-pop-in">
                    <span className="text-white text-[10px] font-bold">✓</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium animate-fade-in-scale">
              ⚠️ {error}
            </div>
          )}

          {/* Lock Button or Status */}
          {!locked ? (
            <button
              onClick={handleLock}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-lg rounded-xl shadow-lg shadow-emerald-500/25 transition-all duration-300 active:scale-[0.98] hover:shadow-emerald-500/35 hover:-translate-y-0.5"
            >
              🔒 Lock Number
            </button>
          ) : (
            <div className="space-y-3 animate-fade-in-scale">
              <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-lg">
                <span className="inline-flex items-center justify-center w-7 h-7 bg-emerald-500/20 rounded-full">✓</span>
                Number Locked!
              </div>
              {!opponentReady && (
                <div className="flex items-center justify-center gap-3 text-slate-400 text-sm pt-1">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                  Waiting for opponent...
                </div>
              )}
            </div>
          )}
        </div>

        {/* Status pills */}
        <div className="flex justify-center gap-3 animate-fade-in-up delay-300">
          <div className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-500 border ${
            locked
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
              : 'bg-white/5 text-slate-500 border-white/5'
          }`}>
            You: {locked ? '✓ Locked' : 'Choosing...'}
          </div>
          <div className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-500 border ${
            opponentReady
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
              : 'bg-white/5 text-slate-500 border-white/5'
          }`}>
            Opponent: {opponentReady ? '✓ Locked' : 'Choosing...'}
          </div>
        </div>
      </div>
    </div>
  );
}
