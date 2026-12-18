import React from 'react';

export function PatternDiagram({ diagramData }) {
  if (!diagramData) return null;

  const {
    sequence = [],
    sequence2 = [],
    stepLabel = null,
    missingIndex = null,
    mode = 'next',
    showRuleHint = false
  } = diagramData;

  if (mode === 'compare') {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 my-2 w-full">
        <div className="bg-[#160a38] border-2 border-purple-400/40 rounded-2xl px-4 py-3 flex flex-col items-center shadow-lg">
          <span className="font-display font-800 text-purple-300 text-xs mb-2">Pattern A</span>
          <div className="flex items-center gap-2">
            {sequence.map((n, i) => (
              <div
                key={i}
                className="w-10 h-10 rounded-xl bg-[#27155e] border-2 border-purple-300/60 flex items-center justify-center font-display font-900 text-white text-base shadow"
              >
                {n}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#160a38] border-2 border-cyan-400/40 rounded-2xl px-4 py-3 flex flex-col items-center shadow-lg">
          <span className="font-display font-800 text-cyan-300 text-xs mb-2">Pattern B</span>
          <div className="flex items-center gap-2">
            {sequence2.map((n, i) => (
              <div
                key={i}
                className="w-10 h-10 rounded-xl bg-[#0e2d4d] border-2 border-cyan-300/60 flex items-center justify-center font-display font-900 text-amber-300 text-base shadow"
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center my-2 w-full">
      <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 px-2 py-2">
        {sequence.map((val, idx) => {
          const isMissing = idx === missingIndex || val === '?';
          const isRepeat = mode === 'repeat';

          return (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <div className="flex flex-col items-center justify-center -mx-0.5">
                  {showRuleHint && stepLabel ? (
                    <span className="text-[11px] font-black text-cyan-300 bg-cyan-950/80 border border-cyan-400/40 px-2 py-0.5 rounded-full mb-0.5">
                      {stepLabel}
                    </span>
                  ) : null}
                  <span className="text-amber-400 font-black text-sm sm:text-base">→</span>
                </div>
              )}

              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-display font-900 text-xl sm:text-2xl shadow-lg transition-transform ${
                  isMissing
                    ? 'bg-gradient-to-b from-amber-400 to-yellow-500 text-slate-950 border-2 border-white animate-pulse shadow-[0_0_22px_rgba(250,204,21,0.75)]'
                    : isRepeat
                    ? idx % 2 === 0
                      ? 'bg-[#2a1763] border-2 border-pink-400/70 text-pink-200'
                      : 'bg-[#162957] border-2 border-cyan-400/70 text-cyan-200'
                    : 'bg-[#1e1147] border-2 border-purple-400/60 text-white shadow-[0_0_14px_rgba(139,92,246,0.35)]'
                }`}
              >
                {isMissing ? '?' : val}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
