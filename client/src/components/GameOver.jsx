import { EVENTS } from '../utils/events';

function Confetti() {
  const colors = ['#fbbf24', '#f59e0b', '#a855f7', '#8b5cf6', '#10b981', '#ef4444', '#3b82f6', '#ec4899'];
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 3,
    color: colors[Math.floor(Math.random() * colors.length)],
    size: 4 + Math.random() * 8,
    rotation: Math.random() * 360,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {pieces.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.left}%`,
            top: '-20px',
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            backgroundColor: p.color,
            borderRadius: p.size > 8 ? '50%' : '2px',
            animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s forwards`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export default function GameOver({ result, myId, emit, roomCode, rematchRequested }) {
  if (!result) return null;

  const { winner, loser, winBonus, secretNumbers } = result;
  const didWin = winner?.id === myId;

  const handleRematch = () => {
    emit(EVENTS.REQUEST_REMATCH, { roomCode });
  };

  return (
    <>
      {didWin && <Confetti />}

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-overlay-in">
        <div className="w-full max-w-md glass border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-fade-in-scale">
          {/* Banner */}
          <div className={`relative py-8 text-center overflow-hidden ${
            didWin
              ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/10'
              : 'bg-gradient-to-br from-slate-700/30 to-slate-800/30'
          }`}>
            {didWin && (
              <div className="absolute inset-0 bg-gradient-to-t from-transparent to-amber-400/5" />
            )}
            <span className="text-6xl block mb-3 animate-pop-in">{didWin ? '🏆' : '💪'}</span>
            <h2 className={`text-3xl font-black relative z-10 ${didWin ? 'shimmer-text' : 'text-white'}`}>
              {didWin ? 'Victory!' : 'Defeated'}
            </h2>
            <p className="text-slate-400 text-sm mt-1.5 font-medium relative z-10">
              {winner?.name} cracked the code!
            </p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* Score cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-4 text-center border-2 transition-all animate-slide-in-left ${
                didWin
                  ? 'bg-amber-500/8 border-amber-400/25'
                  : 'bg-white/3 border-white/5'
              }`}>
                <p className="text-[10px] text-slate-500 mb-1 font-bold uppercase tracking-widest">
                  {didWin ? '👑 You' : 'You'}
                </p>
                <p className="text-white font-bold text-sm truncate">{didWin ? winner?.name : loser?.name}</p>
                <p className="text-3xl font-black text-amber-400 font-mono mt-1">{didWin ? winner?.score : loser?.score}</p>
              </div>
              <div className={`rounded-xl p-4 text-center border-2 transition-all animate-slide-in-right ${
                !didWin
                  ? 'bg-amber-500/8 border-amber-400/25'
                  : 'bg-white/3 border-white/5'
              }`}>
                <p className="text-[10px] text-slate-500 mb-1 font-bold uppercase tracking-widest">
                  {!didWin ? '👑 Winner' : 'Opponent'}
                </p>
                <p className="text-white font-bold text-sm truncate">{!didWin ? winner?.name : loser?.name}</p>
                <p className="text-3xl font-black text-violet-400 font-mono mt-1">{!didWin ? winner?.score : loser?.score}</p>
              </div>
            </div>

            {/* Win bonus */}
            {winBonus > 0 && (
              <div className="text-center text-emerald-400 text-sm font-bold bg-emerald-500/8 border border-emerald-500/15 py-2.5 rounded-xl animate-fade-in-up delay-200">
                🎁 Speed bonus: +{winBonus} pts
              </div>
            )}

            {/* Secret Numbers Reveal */}
            {secretNumbers && (
              <div className="bg-white/3 border border-white/5 rounded-xl p-4 animate-fade-in-up delay-300">
                <p className="text-[10px] text-slate-500 mb-3 text-center uppercase tracking-[0.2em] font-bold">
                  Secret Numbers Revealed
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(secretNumbers).map(([id, num]) => (
                    <div key={id} className="text-center">
                      <p className="text-[10px] text-slate-500 mb-1 font-semibold">{id === myId ? 'Yours' : "Opponent's"}</p>
                      <div className="flex justify-center gap-1.5">
                        {num.split('').map((d, i) => (
                          <span key={i} className="w-9 h-10 inline-flex items-center justify-center bg-white/5 border border-white/10 rounded-lg text-lg font-mono font-black text-white animate-pop-in" style={{ animationDelay: `${i * 0.08 + 0.4}s` }}>
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rematch Button */}
            <button
              onClick={handleRematch}
              disabled={rematchRequested}
              className={`w-full py-3.5 font-bold rounded-xl transition-all duration-300 active:scale-[0.97] animate-fade-in-up delay-400 ${
                rematchRequested
                  ? 'bg-white/5 text-slate-500 border border-white/5 cursor-wait'
                  : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/35 hover:-translate-y-0.5'
              }`}
            >
              {rematchRequested ? '⏳ Waiting for opponent...' : '🔄 Play Again'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
