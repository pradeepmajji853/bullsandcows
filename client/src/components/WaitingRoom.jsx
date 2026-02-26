import { useState } from 'react';

export default function WaitingRoom({ roomCode }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] bg-radial-glow flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-amber-400/5 rounded-full animate-rotate-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] border border-purple-400/5 rounded-full animate-rotate-slow" style={{ animationDirection: 'reverse', animationDuration: '15s' }} />

      <div className="text-center relative z-10">
        {/* Pulsing icon */}
        <div className="mb-8 animate-fade-in-down">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-400/10 to-orange-500/10 border border-amber-400/20 animate-glow-pulse">
            <span className="text-5xl animate-float">⏳</span>
          </div>
        </div>

        <h2 className="text-3xl font-black text-white mb-2 animate-fade-in-up">Waiting for Opponent</h2>
        <p className="text-slate-400 font-medium mb-8 animate-fade-in-up delay-100">Share this code with your friend</p>

        {/* Room code card */}
        <div className="glass rounded-2xl p-8 shadow-2xl shadow-black/30 mb-6 animate-fade-in-scale delay-200">
          <p className="text-[10px] text-slate-500 mb-3 uppercase tracking-[0.3em] font-bold">Room Code</p>
          <div className="flex items-center justify-center gap-2 mb-6">
            {roomCode.split('').map((char, i) => (
              <div
                key={i}
                className="w-14 h-16 flex items-center justify-center bg-gradient-to-b from-white/10 to-white/5 border border-white/10 rounded-xl text-2xl font-mono font-black text-amber-400 animate-pop-in"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                {char}
              </div>
            ))}
          </div>
          <button
            onClick={handleCopy}
            className={`px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 active:scale-[0.96] ${
              copied
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20'
            }`}
          >
            {copied ? '✓ Copied!' : '📋 Copy Code'}
          </button>
        </div>

        {/* Scanning animation */}
        <div className="flex items-center justify-center gap-3 text-slate-500 text-sm font-medium animate-fade-in-up delay-400">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
          </div>
          Scanning for players
        </div>
      </div>
    </div>
  );
}
