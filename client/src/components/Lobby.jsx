import { useState } from 'react';
import { EVENTS } from '../utils/events';

export default function Lobby({ emit, connected }) {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [digitLength, setDigitLength] = useState(4);
  const [mode, setMode] = useState(null);

  const handleCreate = () => {
    if (!playerName.trim()) return;
    emit(EVENTS.CREATE_ROOM, { playerName: playerName.trim(), digitLength });
  };

  const handleJoin = () => {
    if (!playerName.trim() || !roomCode.trim()) return;
    emit(EVENTS.JOIN_ROOM, { playerName: playerName.trim(), roomCode: roomCode.trim().toUpperCase() });
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] bg-radial-glow flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating bg orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-amber-500/8 rounded-full blur-3xl animate-float delay-300" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-rotate-slow" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Title */}
        <div className="text-center mb-10 animate-fade-in-down">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/20 mb-5 animate-float">
            <span className="text-4xl">🐂</span>
          </div>
          <h1 className="text-5xl font-black shimmer-text mb-3 tracking-tight">
            Bulls & Cows
          </h1>
          <p className="text-slate-400 text-sm font-medium tracking-wide">
            Outsmart your opponent. Crack the code.
          </p>
          <div className={`mt-4 inline-flex items-center gap-2 text-xs px-4 py-1.5 rounded-full font-medium transition-all duration-500 ${
            connected
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
            {connected ? 'Online' : 'Connecting...'}
          </div>
        </div>

        {/* Name Input Card */}
        <div className="glass rounded-2xl p-6 mb-4 animate-fade-in-up shadow-2xl shadow-black/20">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2.5">Player Name</label>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="What should we call you?"
            maxLength={15}
            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400/50 transition-all duration-300 font-medium"
          />
        </div>

        {/* Mode Selection */}
        {!mode && (
          <div className="grid grid-cols-2 gap-3 animate-fade-in-up delay-200">
            <button
              onClick={() => setMode('create')}
              disabled={!connected || !playerName.trim()}
              className="group relative py-5 px-6 bg-gradient-to-br from-amber-500 to-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/25 transition-all duration-300 hover:shadow-amber-500/40 hover:scale-[1.02] hover:-translate-y-0.5 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:translate-y-0 active:scale-[0.98] overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-white/0 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-2xl block mb-1">🎮</span>
              <span className="text-sm relative z-10">Create Room</span>
            </button>
            <button
              onClick={() => setMode('join')}
              disabled={!connected || !playerName.trim()}
              className="group relative py-5 px-6 bg-gradient-to-br from-violet-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/25 transition-all duration-300 hover:shadow-violet-500/40 hover:scale-[1.02] hover:-translate-y-0.5 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:translate-y-0 active:scale-[0.98] overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-white/0 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-2xl block mb-1">🚀</span>
              <span className="text-sm relative z-10">Join Room</span>
            </button>
          </div>
        )}

        {/* Create Room Panel */}
        {mode === 'create' && (
          <div className="glass rounded-2xl p-6 shadow-2xl shadow-black/20 animate-fade-in-scale">
            <h2 className="text-lg font-bold text-white mb-1">Create a Room</h2>
            <p className="text-slate-500 text-xs mb-5">Choose the difficulty level</p>

            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2.5">Digit Count</label>
            <div className="flex gap-3 mb-6">
              {[3, 4].map(n => (
                <button
                  key={n}
                  onClick={() => setDigitLength(n)}
                  className={`flex-1 py-3.5 rounded-xl font-bold text-lg transition-all duration-300 border ${
                    digitLength === n
                      ? 'bg-amber-500/15 border-amber-400/40 text-amber-400 shadow-lg shadow-amber-500/10'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/8 hover:text-slate-300'
                  }`}
                >
                  {n} Digits
                  <span className="block text-[10px] mt-0.5 font-medium opacity-60">
                    {n === 3 ? 'Easy' : 'Classic'}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setMode(null)}
                className="px-5 py-3 bg-white/5 border border-white/10 text-slate-400 rounded-xl hover:bg-white/10 hover:text-white transition-all duration-200 font-medium"
              >
                ←
              </button>
              <button
                onClick={handleCreate}
                className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all duration-300 active:scale-[0.98] hover:shadow-amber-500/30"
              >
                Create Room →
              </button>
            </div>
          </div>
        )}

        {/* Join Room Panel */}
        {mode === 'join' && (
          <div className="glass rounded-2xl p-6 shadow-2xl shadow-black/20 animate-fade-in-scale">
            <h2 className="text-lg font-bold text-white mb-1">Join a Room</h2>
            <p className="text-slate-500 text-xs mb-5">Enter the code from your friend</p>

            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2.5">Room Code</label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="• • • • • •"
              maxLength={6}
              className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white text-center text-2xl tracking-[0.4em] font-mono placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-400/40 focus:border-violet-400/50 transition-all duration-300 mb-5"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setMode(null)}
                className="px-5 py-3 bg-white/5 border border-white/10 text-slate-400 rounded-xl hover:bg-white/10 hover:text-white transition-all duration-200 font-medium"
              >
                ←
              </button>
              <button
                onClick={handleJoin}
                disabled={roomCode.trim().length < 4}
                className="flex-1 py-3 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-violet-500/20 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                Join Room →
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-slate-600 text-[10px] mt-8 font-medium tracking-wider uppercase animate-fade-in-up delay-500">
          Real-time multiplayer • Socket.IO
        </p>
      </div>
    </div>
  );
}
