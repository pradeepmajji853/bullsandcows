export default function GuessHistory({ guesses, title, color = 'amber' }) {
  const themes = {
    amber: {
      header: 'text-amber-400',
      accent: 'from-amber-500/10 to-orange-500/5',
      border: 'border-amber-500/15',
      bullBadge: 'bg-amber-500/15 text-amber-300 border border-amber-400/20',
      cowBadge: 'bg-sky-500/15 text-sky-300 border border-sky-400/20',
      row: 'hover:bg-amber-500/5',
    },
    violet: {
      header: 'text-violet-400',
      accent: 'from-violet-500/10 to-purple-500/5',
      border: 'border-violet-500/15',
      bullBadge: 'bg-violet-500/15 text-violet-300 border border-violet-400/20',
      cowBadge: 'bg-pink-500/15 text-pink-300 border border-pink-400/20',
      row: 'hover:bg-violet-500/5',
    },
  };
  const t = themes[color] || themes.amber;

  return (
    <div className={`glass rounded-2xl border ${t.border} overflow-hidden shadow-xl shadow-black/10`}>
      {/* Header */}
      <div className={`px-5 py-3.5 bg-gradient-to-r ${t.accent} border-b border-white/5`}>
        <h3 className={`font-bold text-sm ${t.header} tracking-wide`}>{title}</h3>
      </div>

      {guesses.length === 0 ? (
        <div className="p-8 text-center">
          <span className="text-3xl block mb-2 opacity-30">🎯</span>
          <p className="text-slate-500 text-xs font-medium">No guesses yet</p>
        </div>
      ) : (
        <div className="max-h-[280px] overflow-y-auto">
          {/* Column headers */}
          <div className="grid grid-cols-[2rem_1fr_3rem_3rem_3.5rem] gap-2 px-5 py-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest sticky top-0 bg-[#0e1525]/90 backdrop-blur-sm border-b border-white/5">
            <span>#</span>
            <span>Guess</span>
            <span className="text-center">🐂</span>
            <span className="text-center">🐄</span>
            <span className="text-right">Pts</span>
          </div>

          {[...guesses].reverse().map((g, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-[2rem_1fr_3rem_3rem_3.5rem] gap-2 px-5 py-3 items-center transition-all duration-200 ${t.row} animate-row-enter`}
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              <span className="text-xs text-slate-600 font-mono font-bold">{guesses.length - idx}</span>
              {g.timedOut ? (
                <span className="text-red-400/80 text-xs font-bold flex items-center gap-1">
                  <span className="text-sm">⏰</span> Timeout
                </span>
              ) : (
                <span className="font-mono text-lg font-black text-white tracking-[0.25em]">
                  {g.guess}
                </span>
              )}
              <span className={`text-center text-xs font-black px-1.5 py-1 rounded-lg ${t.bullBadge}`}>
                {g.bulls}
              </span>
              <span className={`text-center text-xs font-black px-1.5 py-1 rounded-lg ${t.cowBadge}`}>
                {g.cows}
              </span>
              <span className="text-right text-xs font-black text-emerald-400">
                +{g.score || 0}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
