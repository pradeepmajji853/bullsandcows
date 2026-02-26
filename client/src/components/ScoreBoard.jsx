export default function ScoreBoard({ you, opponent, round, timeLeft, currentTurn, myId }) {
  const isMyTurn = currentTurn === myId;
  const timerPct = (timeLeft / 30) * 100;
  const timerColor = timeLeft <= 5 ? 'bg-red-500' : timeLeft <= 10 ? 'bg-amber-500' : 'bg-emerald-500';
  const timerGlow = timeLeft <= 5 ? 'shadow-red-500/50' : timeLeft <= 10 ? 'shadow-amber-500/30' : '';

  return (
    <div className="glass rounded-2xl p-4 shadow-2xl shadow-black/20 animate-fade-in-down">
      {/* Top bar: Round + Timer */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Round</span>
          <span className="text-sm font-black text-white bg-white/10 px-2.5 py-0.5 rounded-lg">{round}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xl font-mono font-black tabular-nums ${
            timeLeft <= 5 ? 'text-red-400 animate-ticker' : timeLeft <= 10 ? 'text-amber-400' : 'text-white'
          }`}>
            {String(timeLeft).padStart(2, '0')}
          </span>
          <span className="text-[10px] text-slate-500 font-bold">SEC</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-full h-1.5 bg-white/5 rounded-full mb-4 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${timerColor} ${timerGlow}`}
          style={{ width: `${timerPct}%`, boxShadow: timeLeft <= 10 ? `0 0 12px currentColor` : 'none' }}
        />
      </div>

      {/* Players */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* You */}
        <div className={`rounded-xl p-3.5 border-2 transition-all duration-500 relative overflow-hidden ${
          isMyTurn
            ? 'bg-amber-500/8 border-amber-400/30 shadow-lg shadow-amber-500/10'
            : 'bg-white/3 border-white/5'
        }`}>
          {isMyTurn && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-orange-400" />
          )}
          <div className="flex items-center gap-2 mb-1.5">
            {isMyTurn && <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />}
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">You</span>
          </div>
          <p className="text-white font-bold truncate text-sm">{you?.name || 'Player 1'}</p>
          <p className="text-3xl font-black text-amber-400 font-mono tabular-nums mt-1">{you?.score || 0}</p>
        </div>

        {/* Opponent */}
        <div className={`rounded-xl p-3.5 border-2 transition-all duration-500 relative overflow-hidden ${
          !isMyTurn
            ? 'bg-violet-500/8 border-violet-400/30 shadow-lg shadow-violet-500/10'
            : 'bg-white/3 border-white/5'
        }`}>
          {!isMyTurn && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-400 to-purple-400" />
          )}
          <div className="flex items-center gap-2 mb-1.5">
            {!isMyTurn && <span className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />}
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Opponent</span>
          </div>
          <p className="text-white font-bold truncate text-sm">{opponent?.name || 'Player 2'}</p>
          <p className="text-3xl font-black text-violet-400 font-mono tabular-nums mt-1">{opponent?.score || 0}</p>
        </div>
      </div>

      {/* Turn indicator */}
      <div className={`text-center py-2.5 rounded-xl text-sm font-bold transition-all duration-500 ${
        isMyTurn
          ? 'bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-amber-300 border border-amber-500/20'
          : 'bg-white/3 text-slate-500 border border-white/5'
      }`}>
        {isMyTurn ? '🎯 Your Turn — Guess now!' : "⏳ Opponent is thinking..."}
      </div>
    </div>
  );
}
