import React from 'react';

export function BgSymbols() {
  const symbols = [
    { text: "2, 4, 6", top: "12%", left: "8%", size: "44px" },
    { text: "+2", top: "25%", left: "85%", size: "40px" },
    { text: "5, 10, 15", top: "72%", left: "12%", size: "30px" },
    { text: "+5", top: "80%", left: "75%", size: "44px" },
    { text: "10, 20, 30", top: "45%", left: "89%", size: "26px" },
    { text: "+1", top: "18%", left: "45%", size: "36px" },
    { text: "1, 2, 1, 2", top: "62%", left: "52%", size: "28px" },
    { text: "-2", top: "88%", left: "38%", size: "38px" }
  ];

  return (
    <div className="floating-bg-container">
      {symbols.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2.2}s`
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

export function TopNav({ phase, completed = {}, locked = {}, muted, onToggleMute, onHome, onGoPhase, slideInfo }) {
  const phases = [
    { num: '01', key: 'wonder', label: 'Wonder', icon: '🧙' },
    { num: '02', key: 'story', label: 'Story', icon: '📖' },
    { num: '03', key: 'simulate', label: 'Simulate', icon: '🧪' },
    { num: '04', key: 'practice', label: 'Practice', icon: '🎮' },
    { num: '05', key: 'reflect', label: 'Reflect', icon: '📝' }
  ];

  return (
    <header className="w-full fixed top-0 left-0 right-0 px-2 sm:px-5 py-2 sm:py-3.5 flex flex-col items-center z-50 pointer-events-none">
      {/* Top Navbar Main Row */}
      <div className="w-full flex items-center justify-between gap-1.5 sm:gap-2 pointer-events-none">
        {/* Top Left: Home Button Pill */}
        <button
          onClick={onHome}
          aria-label="Home"
          className="pointer-events-auto bg-[#180c3c]/85 hover:bg-[#25145b] border border-white/25 text-white font-display font-800 text-xs sm:text-sm px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-lg backdrop-blur-md flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-200 hover:scale-105 shrink-0"
        >
          <span className="text-sm sm:text-base">🏠</span>
          <span className="hidden sm:inline">Home</span>
        </button>

        {/* Top Center: Capsule Progress Bar */}
        <nav className="pointer-events-auto bg-[#160a36]/90 border border-white/20 rounded-full px-1.5 sm:px-3 py-1 sm:py-1.5 shadow-2xl backdrop-blur-md flex items-center gap-1 sm:gap-1.5 max-w-[calc(100vw-6.5rem)] sm:max-w-none overflow-x-auto">
          {phases.map((p, idx) => {
            const isActive = phase === p.key;
            const isDone = Boolean(completed[p.key]);
            const isLocked = Boolean(locked[p.key]);

            return (
              <React.Fragment key={p.key}>
                {idx > 0 && (
                  <span className={`hidden lg:inline-block w-3 h-[1.5px] shrink-0 ${isDone ? 'bg-emerald-400/70' : 'bg-white/25'}`} />
                )}

                <button
                  onClick={() => !isLocked && onGoPhase(p.key)}
                  disabled={isLocked}
                  title={isLocked ? 'Complete earlier phases to unlock' : p.label}
                  className={`px-2 sm:px-2.5 lg:px-3 py-1 sm:py-1.5 rounded-full font-display font-800 text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 transition-all duration-200 shrink-0 ${
                    isLocked
                      ? 'bg-transparent text-slate-500 border border-transparent opacity-55 cursor-not-allowed'
                      : isActive
                      ? 'bg-[#3b1c8c] text-white border-2 border-white shadow-[0_0_16px_rgba(255,255,255,0.45)] sm:scale-105 cursor-pointer'
                      : isDone
                      ? 'bg-emerald-950/50 text-emerald-200 border border-emerald-400/40 hover:border-emerald-300 cursor-pointer'
                      : 'bg-transparent text-slate-300 hover:text-white border border-transparent hover:border-white/10 cursor-pointer'
                  }`}
                >
                  {/* Number / Green Check / Lock Pill Badge */}
                  <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-xs font-black flex items-center justify-center shrink-0 ${
                    isLocked
                      ? 'bg-white/10 text-slate-400'
                      : isDone && !isActive
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.75)]'
                      : isActive
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-white/15 text-slate-200'
                  }`}>
                    {isLocked ? '🔒' : isDone && !isActive ? '✓' : p.num}
                  </span>

                  {/* Icon & Label */}
                  <span className="text-xs sm:text-sm">{p.icon}</span>
                  <span className="hidden md:inline text-xs sm:text-sm tracking-tight">{p.label}</span>
                </button>
              </React.Fragment>
            );
          })}

          {/* Separator before Audio Toggle */}
          <span className="hidden sm:inline-block w-2 lg:w-3 h-[1.5px] bg-white/25 shrink-0" />

          {/* Audio Mute/Unmute Pill */}
          <button
            onClick={onToggleMute}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            className={`px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full font-display font-800 text-xs sm:text-sm flex items-center gap-1.5 transition-all duration-200 cursor-pointer border shrink-0 ${
              muted
                ? 'bg-rose-950/80 border-rose-400/50 text-rose-300'
                : 'bg-emerald-950/80 border-emerald-400/50 text-emerald-300'
            }`}
          >
            <span className="text-xs sm:text-sm">{muted ? "🔇" : "🔊"}</span>
            <span className="hidden sm:inline text-xs sm:text-sm">{muted ? "Muted" : "Unmuted"}</span>
          </button>
        </nav>

        {/* Top Right: Close (X) Button */}
        <button
          onClick={onHome}
          title="Close"
          aria-label="Close"
          className="pointer-events-auto w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#3b82f6] hover:bg-blue-600 text-white font-bold text-sm sm:text-base flex items-center justify-center shadow-lg transition-all duration-200 cursor-pointer hover:scale-105 shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Centered Slide Progress Track Bar (Appears below Navbar Capsule during Story Phase) */}
      {slideInfo && (
        <div className="pointer-events-auto mt-2 sm:mt-3 w-full max-w-xl px-3 flex items-center gap-3 fade-in-up">
          <div className="flex-1 bg-white/15 h-2 sm:h-2.5 rounded-full overflow-hidden shadow-inner border border-white/10">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(250,204,21,0.8)]"
              style={{ width: `${(slideInfo.current / slideInfo.total) * 100}%` }}
            />
          </div>
          <span className="font-display font-900 text-xs sm:text-sm text-white shrink-0">
            {slideInfo.current} / {slideInfo.total}
          </span>
        </div>
      )}
    </header>
  );
}
