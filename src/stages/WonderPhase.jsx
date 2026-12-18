import React, { useEffect, useState } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { narrate, stopNarration } from '../audio.js';
import { wonderNarration } from '../utils/narration.js';

const GARDEN_POTS = [
  { id: 0, kind: 'pink', label: '1' },
  { id: 1, kind: 'sunflower', label: '2' },
  { id: 2, kind: 'pink', label: '1' },
  { id: 3, kind: 'sunflower', label: '2' },
  { id: 4, kind: 'pink', label: '1' },
  { id: 5, kind: 'mystery', label: '?' }
];

function playGardenChime(index, muted) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // Gentle pentatonic chime: pink=C5 (523Hz), sunflower=E5 (659Hz), mystery=G5 (784Hz)
    const freqs = [523.25, 659.25, 523.25, 659.25, 523.25, 783.99];
    osc.type = 'sine';
    osc.frequency.value = freqs[index] || 523.25;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
    setTimeout(() => ctx.close().catch(() => {}), 450);
  } catch (e) {}
}

function FlowerPotIllustration({ kind, label, isVisible, isHighlighted }) {
  return (
    <div
      className={`flex flex-col items-center transition-all duration-500 ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-75 pointer-events-none'
      } ${isHighlighted ? '-translate-y-1.5 scale-110' : ''}`}
    >
      {/* Storybook Flower SVG */}
      <svg
        viewBox="0 0 110 135"
        className={`w-12 h-16 sm:w-16 sm:h-20 md:w-20 md:h-24 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition-all duration-500 ${
          isHighlighted
            ? kind === 'mystery'
              ? 'drop-shadow-[0_0_20px_rgba(250,204,21,0.9)]'
              : kind === 'pink'
              ? 'drop-shadow-[0_0_18px_rgba(244,114,182,0.85)]'
              : 'drop-shadow-[0_0_18px_rgba(250,204,21,0.85)]'
            : ''
        }`}
      >
        {/* Stem & Leaves */}
        <path d="M 55 86 Q 53 68 55 48" fill="none" stroke="#22c55e" strokeWidth="5.5" strokeLinecap="round" />
        <ellipse cx="42" cy="70" rx="11" ry="5.5" transform="rotate(-25 42 70)" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
        <ellipse cx="68" cy="66" rx="11" ry="5.5" transform="rotate(25 68 66)" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />

        {/* Flower Head */}
        {kind === 'pink' && (
          <g transform="translate(55, 36)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-14"
                rx="10"
                ry="14"
                transform={`rotate(${deg})`}
                fill="#f9a8d4"
                stroke="#ec4899"
                strokeWidth="1.8"
              />
            ))}
            <circle cx="0" cy="0" r="9.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.8" />
            <circle cx="-3" cy="-2" r="1.5" fill="#ca8a04" />
            <circle cx="3" cy="2" r="1.5" fill="#ca8a04" />
          </g>
        )}

        {kind === 'sunflower' && (
          <g transform="translate(55, 36)">
            {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-16"
                rx="5.5"
                ry="13"
                transform={`rotate(${deg})`}
                fill={deg % 60 === 0 ? '#facc15' : '#fbbf24'}
                stroke="#d97706"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="11" fill="#78350f" stroke="#451a03" strokeWidth="2" />
            <circle cx="-3" cy="-3" r="1.4" fill="#d97706" />
            <circle cx="3" cy="-2" r="1.4" fill="#d97706" />
            <circle cx="0" cy="3" r="1.4" fill="#d97706" />
          </g>
        )}

        {kind === 'mystery' && (
          <g transform="translate(55, 36)">
            <circle cx="0" cy="0" r="22" fill="#7c3aed" opacity="0.28" />
            <path
              d="M 0 -22 C 14 -14 18 4 0 14 C -18 4 -14 -14 0 -22 Z"
              fill="#c084fc"
              stroke="#fef08a"
              strokeWidth="2.5"
            />
            <path d="M -8 -6 Q 0 -18 8 -6" fill="none" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
            <circle cx="0" cy="-2" r="4" fill="#fde047" />
          </g>
        )}

        {/* Terracotta / Mystery Flower Pot */}
        <path
          d="M 28 88 L 82 88 L 74 128 Q 55 133 36 128 Z"
          fill={kind === 'mystery' ? '#4c1d95' : '#c2603c'}
          stroke={isHighlighted ? '#fde047' : kind === 'mystery' ? '#c084fc' : '#7c2d12'}
          strokeWidth={isHighlighted ? '3' : '2'}
        />
        <rect
          x="23"
          y="80"
          width="64"
          height="11"
          rx="5"
          fill={kind === 'mystery' ? '#6d28d9' : '#d97757'}
          stroke={isHighlighted ? '#fde047' : kind === 'mystery' ? '#ddd6fe' : '#7c2d12'}
          strokeWidth={isHighlighted ? '2.5' : '1.8'}
        />

        {/* Large Readable Number Badge on Pot */}
        <circle
          cx="55"
          cy="109"
          r="15"
          fill={kind === 'mystery' ? '#facc15' : '#ffffff'}
          stroke={kind === 'mystery' ? '#ffffff' : '#1e1b4b'}
          strokeWidth="2"
        />
        <text
          x="55"
          y="116"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="21"
          fontWeight="900"
          fontFamily="Fredoka One, Nunito, sans-serif"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

export function WonderPhase({ muted, onNext }) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [readyToAdvance, setReadyToAdvance] = useState(false);

  // Automatic narration when Wonder phase begins
  useEffect(() => {
    narrate(wonderNarration(), !muted);
    return () => stopNarration();
  }, [muted]);

  // Appear flower pots one by one, then cycle gentle highlight to help observe the pattern
  useEffect(() => {
    const timers = [];
    GARDEN_POTS.forEach((_, idx) => {
      const t = setTimeout(() => {
        setVisibleCount(idx + 1);
        setHighlightIdx(idx);
        playGardenChime(idx, muted);
      }, 350 + idx * 700);
      timers.push(t);
    });

    const readyTimer = setTimeout(() => {
      setReadyToAdvance(true);
    }, 5200);
    timers.push(readyTimer);

    let cycleInterval = null;
    const startCycleTimer = setTimeout(() => {
      let step = 0;
      setHighlightIdx(0);
      cycleInterval = setInterval(() => {
        step = (step + 1) % GARDEN_POTS.length;
        setHighlightIdx(step);
      }, 1150);
    }, 4800);
    timers.push(startCycleTimer);

    return () => {
      timers.forEach(clearTimeout);
      if (cycleInterval) clearInterval(cycleInterval);
    };
  }, [muted]);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="w-full max-w-4xl max-h-[90vh] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-7 overflow-y-auto">
        {/* Glowing Phase Band */}
        <div className="phase-band phase-band--wonder mb-1.5 shrink-0" />

        <div className="flex items-center gap-2 mb-0.5 shrink-0">
          <span className="text-purple-300 font-display font-800 text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        <h2 className="text-section-heading text-purple-100 text-2xl sm:text-3xl md:text-4xl mb-2 shrink-0">
          The Magic Number Garden
        </h2>

        {/* Magic Number Garden Storybook Scene */}
        <div className="w-full rounded-2xl border-2 border-purple-400/35 overflow-hidden relative shadow-2xl mb-2.5 shrink-0 bg-[#120836]">
          <img
            src="/assets/images/wonder_garden.png"
            alt="The Magic Number Garden"
            className="w-full h-32 sm:h-44 md:h-48 object-cover object-bottom opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0626]/40 via-transparent to-transparent pointer-events-none" />

          {/* 6 Flower Pots Arranged Along the Garden Shelf */}
          <div className="absolute inset-x-2 sm:inset-x-6 bottom-2 sm:bottom-3 flex items-end justify-around gap-1 sm:gap-3">
            {GARDEN_POTS.map((pot, idx) => (
              <FlowerPotIllustration
                key={pot.id}
                kind={pot.kind}
                label={pot.label}
                isVisible={idx < visibleCount}
                isHighlighted={idx === highlightIdx}
              />
            ))}
          </div>
        </div>

        {/* Sequence Strip: 1 -> 2 -> 1 -> 2 -> 1 -> ? */}
        <div className="flex items-center justify-center flex-wrap gap-1.5 sm:gap-2.5 mb-3 shrink-0">
          {GARDEN_POTS.map((pot, idx) => {
            const isShown = idx < visibleCount;
            const isActive = idx === highlightIdx;
            const isMystery = pot.kind === 'mystery';

            return (
              <React.Fragment key={pot.id}>
                {idx > 0 && (
                  <span className="text-amber-300 font-black text-base sm:text-xl">→</span>
                )}
                <div
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border-2 flex items-center justify-center font-display font-900 text-lg sm:text-2xl transition-all duration-300 ${
                    !isShown
                      ? 'opacity-20 bg-[#14082c] border-white/10 text-slate-500'
                      : isMystery
                      ? `bg-amber-400 text-slate-950 border-white shadow-[0_0_18px_rgba(250,204,21,0.75)] ${isActive ? 'scale-110' : ''}`
                      : isActive
                      ? 'bg-purple-600 text-white border-amber-300 shadow-[0_0_16px_rgba(250,204,21,0.7)] scale-110'
                      : 'bg-[#1e1245] text-white border-purple-400/40'
                  }`}
                >
                  {pot.label}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Garden Story Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl px-4 py-2.5 mb-2.5 flex flex-col items-center shadow-xl shrink-0">
          <p className="text-slate-100 text-sm sm:text-base font-extrabold leading-relaxed max-w-2xl">
            Hello, little explorer! Welcome to the Magic Number Garden! Look! These magical flowers have numbers on them. But something interesting is happening. The numbers are appearing again and again in a special order! Can you discover the secret?
          </p>
        </div>

        {/* Single Curiosity Question Pill */}
        <div className="flex items-center gap-3 bg-[#14082c]/85 border-2 border-amber-400/45 rounded-full px-5 py-1.5 mb-3 shadow-lg shrink-0">
          <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-display font-900 text-base shrink-0">
            ?
          </div>
          <p className="text-amber-200 text-sm sm:text-base font-display font-900">
            Look carefully! What number do you think comes next?
          </p>
        </div>

        {/* Observation Cue + Continue Button */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <button
            onClick={onNext}
            className={`btn-gold flex items-center gap-2 text-base sm:text-lg py-3 px-8 transition-all ${
              readyToAdvance ? 'shadow-[0_0_28px_rgba(250,204,21,0.75)] scale-[1.02]' : 'opacity-90'
            }`}
          >
            <span>Explore the Story</span>
            <span>→</span>
          </button>
          {!readyToAdvance && (
            <span className="text-xs font-bold text-purple-200/80">
              Watch the flowers bloom and observe the pattern...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
