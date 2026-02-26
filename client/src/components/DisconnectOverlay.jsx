export default function DisconnectOverlay({ onBackToLobby }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-overlay-in">
      <div className="w-full max-w-sm glass border border-red-500/20 rounded-3xl shadow-2xl p-8 text-center animate-fade-in-scale">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 border border-red-500/15 mb-5">
          <span className="text-4xl">🔌</span>
        </div>
        <h2 className="text-2xl font-black text-white mb-2">Connection Lost</h2>
        <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">
          Your opponent has left the game. The match cannot continue.
        </p>
        <button
          onClick={onBackToLobby}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-300 active:scale-[0.97] hover:shadow-amber-500/35 hover:-translate-y-0.5"
        >
          Return to Lobby
        </button>
      </div>
    </div>
  );
}
