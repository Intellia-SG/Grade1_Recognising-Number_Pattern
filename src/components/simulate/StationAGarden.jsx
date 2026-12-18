import React, { useState, useEffect } from 'react';
import { narrate, cheer, instruct } from '../../audio.js';

function playGardenSound(type, muted) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = type === 'success' ? [523.25, 659.25, 783.99] : type === 'error' ? [293.66, 246.94] : [587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'error' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.26);
    });
    setTimeout(() => ctx.close().catch(() => {}), 600);
  } catch (e) {}
}

function ButterflySvg({ color = 'pink', number, flapping = true }) {
  const palette = color === 'pink'
    ? { wing: '#f472b6', wing2: '#fbcfe8', stroke: '#db2777' }
    : color === 'gold'
    ? { wing: '#facc15', wing2: '#fef08a', stroke: '#ca8a04' }
    : { wing: '#38bdf8', wing2: '#bae6fd', stroke: '#0284c7' };

  return (
    <div className={`relative flex flex-col items-center ${flapping ? 'animate-[floatSlow_2.6s_ease-in-out_infinite]' : ''}`}>
      <svg viewBox="0 0 80 68" className="w-11 h-9 sm:w-14 sm:h-11 drop-shadow-md">
        <ellipse cx="22" cy="24" rx="16" ry="13" transform="rotate(-18 22 24)" fill={palette.wing} stroke={palette.stroke} strokeWidth="2" />
        <ellipse cx="58" cy="24" rx="16" ry="13" transform="rotate(18 58 24)" fill={palette.wing} stroke={palette.stroke} strokeWidth="2" />
        <ellipse cx="25" cy="43" rx="11" ry="9" transform="rotate(15 25 43)" fill={palette.wing2} stroke={palette.stroke} strokeWidth="1.8" />
        <ellipse cx="55" cy="43" rx="11" ry="9" transform="rotate(-15 55 43)" fill={palette.wing2} stroke={palette.stroke} strokeWidth="1.8" />
        <rect x="37" y="16" width="6" height="34" rx="3" fill="#1e1b4b" />
        <path d="M 38 17 Q 32 7 26 9" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
        <path d="M 42 17 Q 48 7 54 9" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="40" cy="33" r="10" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.8" />
        <text x="40" y="38" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="900" fontFamily="Fredoka One, Nunito, sans-serif">
          {number}
        </text>
      </svg>
    </div>
  );
}

function GardenFlower({ number, landed, isPink }) {
  return (
    <div className="flex flex-col items-center">
      <div className={`h-11 sm:h-12 flex items-end justify-center transition-all duration-500 ${landed ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-75'}`}>
        <ButterflySvg color={isPink ? 'pink' : 'gold'} number={number} />
      </div>
      <svg viewBox="0 0 64 56" className="w-11 h-10 sm:w-14 sm:h-12 -mt-1 drop-shadow">
        <path d="M 32 54 L 32 24" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="24" cy="42" rx="7" ry="3.5" transform="rotate(-25 24 42)" fill="#4ade80" />
        <ellipse cx="40" cy="40" rx="7" ry="3.5" transform="rotate(25 40 40)" fill="#4ade80" />
        {[0, 72, 144, 216, 288].map(deg => (
          <ellipse
            key={deg}
            cx="32"
            cy="12"
            rx="6"
            ry="9"
            transform={`rotate(${deg} 32 22)`}
            fill={isPink ? '#f9a8d4' : '#fde047'}
            stroke={isPink ? '#ec4899' : '#eab308'}
            strokeWidth="1.2"
          />
        ))}
        <circle cx="32" cy="22" r="6" fill={isPink ? '#fde047' : '#92400e'} />
      </svg>
    </div>
  );
}

const MATCH_PAIRS = [
  { id: '1-2', label: '1 → 2', seq: [1, 2, 1, 2, 1, 2] },
  { id: '3-4', label: '3 → 4', seq: [3, 4, 3, 4, 3, 4] },
  { id: '5-6', label: '5 → 6', seq: [5, 6, 5, 6, 5, 6] }
];

const SHUFFLED_PATTERNS = [
  { id: '3-4', text: '3, 4, 3, 4, 3, 4', color: 'border-cyan-400/50' },
  { id: '5-6', text: '5, 6, 5, 6, 5, 6', color: 'border-amber-400/50' },
  { id: '1-2', text: '1, 2, 1, 2, 1, 2', color: 'border-pink-400/50' }
];

export function StationAGarden({ taskIdx, muted, onTaskComplete }) {
  // Task 1 state
  const [landedCount, setLandedCount] = useState(0);
  const [selectedNums, setSelectedNums] = useState([]);

  // Task 2 state
  const [selectedRow, setSelectedRow] = useState(null);

  // Task 3 state
  const [draggingId, setDraggingId] = useState(null);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [justMatchedId, setJustMatchedId] = useState(null);

  // Shared feedback
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState('');

  useEffect(() => {
    setFeedback(null);
    setHint('');
    setSelectedNums([]);
    setSelectedRow(null);
    setDraggingId(null);
    setSelectedCardId(null);
    setMatchedIds([]);
    setJustMatchedId(null);

    if (taskIdx === 0) {
      setLandedCount(0);
      const timers = [0, 1, 2, 3, 4, 5].map(i =>
        setTimeout(() => {
          setLandedCount(i + 1);
          playGardenSound('note', muted);
        }, 350 + i * 550)
      );
      return () => timers.forEach(clearTimeout);
    }
  }, [taskIdx, muted]);

  const replayButterflies = () => {
    setLandedCount(0);
    [0, 1, 2, 3, 4, 5].forEach(i =>
      setTimeout(() => {
        setLandedCount(i + 1);
        playGardenSound('note', muted);
      }, 200 + i * 500)
    );
  };

  // Task 1 handlers
  const toggleNum = (n) => {
    setFeedback(null);
    setSelectedNums(prev => {
      if (prev.includes(n)) return prev.filter(x => x !== n);
      if (prev.length >= 2) return [prev[1], n];
      return [...prev, n];
    });
  };

  const checkTask1 = () => {
    const sorted = [...selectedNums].sort((a, b) => a - b);
    if (sorted.length === 2 && sorted[0] === 1 && sorted[1] === 2) {
      playGardenSound('success', muted);
      setHint('');
      setFeedback({ ok: true, msg: '🌟 Yes! Numbers 1 and 2 repeat over and over: 1, 2, 1, 2, 1, 2!' });
      narrate(cheer('Yes! Numbers 1 and 2 repeat over and over!'), !muted);
      onTaskComplete(0);
    } else {
      playGardenSound('error', muted);
      setFeedback({ ok: false, msg: 'Not quite! Pick the two numbers you see on the butterflies.' });
      setHint('Hint: Look at the first two butterflies. Only 1 and 2 keep taking turns!');
      narrate(instruct('Not quite! Look closely at the first two butterflies.'), !muted);
    }
  };

  // Task 2 handlers
  const flowerRows = [
    { id: 1, nums: [1, 2, 1, 2, 1, 2], isRepeating: true },
    { id: 2, nums: [1, 2, 3, 4, 5, 6], isRepeating: false },
    { id: 3, nums: [2, 4, 5, 7, 8, 9], isRepeating: false }
  ];

  const handleRowPick = (row) => {
    setSelectedRow(row.id);
    if (row.isRepeating) {
      playGardenSound('success', muted);
      setHint('');
      setFeedback({ ok: true, msg: '🌸 Spot on! Row 1 repeats 1 and 2 in order: 1, 2, 1, 2, 1, 2!' });
      narrate(cheer('Spot on! Row 1 is the repeating pattern!'), !muted);
      onTaskComplete(1);
    } else {
      playGardenSound('error', muted);
      setFeedback({ ok: false, msg: `Row ${row.id} does not repeat the same numbers.` });
      setHint('Hint: Find the row where the same two numbers come back again and again!');
      narrate(instruct('Try another row! Look for numbers that repeat.'), !muted);
    }
  };

  // Task 3 handlers (Drag & Drop + Click-to-Match)
  const attemptMatch = (cardId, targetId) => {
    if (!cardId || matchedIds.includes(targetId)) return;
    if (cardId === targetId) {
      const next = [...matchedIds, targetId];
      setMatchedIds(next);
      setJustMatchedId(targetId);
      setSelectedCardId(null);
      setDraggingId(null);
      playGardenSound('success', muted);
      setHint('');
      setTimeout(() => setJustMatchedId(null), 900);

      if (next.length === 3) {
        setFeedback({ ok: true, msg: '🦋 Wonderful! You matched all three butterfly patterns!' });
        narrate(cheer('Wonderful! You matched all three butterfly patterns!'), !muted);
        onTaskComplete(2);
      } else {
        setFeedback({ ok: true, msg: `Great match! ${3 - next.length} left to match!` });
      }
    } else {
      playGardenSound('error', muted);
      setSelectedCardId(null);
      setDraggingId(null);
      setFeedback({ ok: false, msg: 'Oops! That pair does not match that pattern.' });
      setHint('Hint: Check the first two numbers in the pattern card and match the same pair!');
    }
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col justify-between gap-2.5 bg-gradient-to-b from-[#0f292e]/95 via-[#132f2a]/95 to-[#16213e]/95 border-2 border-emerald-400/40 rounded-2xl p-3.5 sm:p-4 shadow-xl overflow-y-auto">
      {/* TASK 1: BUTTERFLY WATCH */}
      {taskIdx === 0 && (
        <>
          <div className="flex items-center justify-between gap-2 shrink-0">
            <span className="text-emerald-200 font-display font-900 text-base sm:text-lg">
              🦋 Task 1: Butterfly Watch
            </span>
            <button
              onClick={replayButterflies}
              className="bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-400/40 text-emerald-200 text-xs font-900 px-3 py-1 rounded-full cursor-pointer transition"
            >
              ↻ Replay Butterflies
            </button>
          </div>

          {/* Garden Meadow with 6 Flowers & Landing Butterflies */}
          <div className="w-full rounded-2xl bg-gradient-to-b from-[#163d3b] to-[#1a472a] border border-emerald-300/30 px-2 sm:px-5 py-3 flex items-end justify-around gap-1 shadow-inner relative">
            {[1, 2, 1, 2, 1, 2].map((num, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1">
                <GardenFlower number={num} landed={idx < landedCount} isPink={num === 1} />
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-900 text-lg border ${
                  idx < landedCount
                    ? num === 1
                      ? 'bg-pink-500/30 border-pink-300 text-pink-100'
                      : 'bg-amber-400/30 border-amber-300 text-amber-100'
                    : 'bg-black/25 border-white/10 text-slate-500'
                }`}>
                  {idx < landedCount ? num : '·'}
                </span>
              </div>
            ))}
          </div>

          <p className="text-white font-display font-900 text-base sm:text-lg text-center">
            Look carefully! Which numbers are repeating? (Pick 2 numbers)
          </p>

          {/* Number selector buttons 1..6 */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {[1, 2, 3, 4, 5, 6].map(n => {
              const active = selectedNums.includes(n);
              return (
                <button
                  key={n}
                  onClick={() => toggleNum(n)}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl font-display font-900 text-xl sm:text-2xl border-2 transition cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-[0_0_18px_rgba(250,204,21,0.7)]'
                      : 'bg-[#12262e] text-white border-emerald-400/40 hover:border-amber-300'
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <button
              onClick={checkTask1}
              disabled={selectedNums.length === 0}
              className="btn-gold text-sm sm:text-base px-6 py-2.5 disabled:opacity-40 cursor-pointer"
            >
              Check ✨
            </button>
          </div>
        </>
      )}

      {/* TASK 2: FIND THE REPEATING FLOWERS */}
      {taskIdx === 1 && (
        <>
          <div className="flex items-center justify-between shrink-0">
            <span className="text-emerald-200 font-display font-900 text-base sm:text-lg">
              🌸 Task 2: Find the Repeating Flowers
            </span>
          </div>

          <p className="text-white font-display font-900 text-base sm:text-lg text-center">
            Tap the flower row that shows a repeating number pattern!
          </p>

          <div className="flex flex-col gap-2.5 w-full my-auto">
            {flowerRows.map(row => {
              const isPicked = selectedRow === row.id;
              const rowStyle = isPicked
                ? row.isRepeating
                  ? 'bg-emerald-900/80 border-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.5)]'
                  : 'bg-rose-950/80 border-rose-400 animate-shake'
                : 'bg-[#10292d]/90 border-emerald-400/30 hover:border-amber-300 hover:bg-[#17383d]';

              return (
                <button
                  key={row.id}
                  onClick={() => handleRowPick(row)}
                  className={`w-full rounded-2xl border-2 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-all ${rowStyle}`}
                >
                  <span className="font-display font-900 text-xs sm:text-sm text-emerald-300 bg-black/30 px-2.5 py-1 rounded-full shrink-0">
                    Row {row.id}
                  </span>
                  <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap justify-center flex-1">
                    {row.nums.map((n, i) => (
                      <div
                        key={i}
                        className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#1c3f45] border border-white/25 flex items-center justify-center font-display font-900 text-lg sm:text-xl text-white shadow"
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                  <span className="text-lg shrink-0">{isPicked && row.isRepeating ? '🦋' : '🌸'}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* TASK 3: MATCH THE BUTTERFLIES */}
      {taskIdx === 2 && (
        <>
          <div className="flex items-center justify-between shrink-0">
            <span className="text-emerald-200 font-display font-900 text-base sm:text-lg">
              🦋 Task 3: Match the Butterflies
            </span>
            <span className="text-xs font-black text-amber-300 bg-black/30 px-3 py-1 rounded-full">
              {matchedIds.length} / 3 Matched
            </span>
          </div>

          <p className="text-slate-100 text-sm sm:text-base font-extrabold text-center">
            Drag each number pair (or tap a pair, then tap its pattern) to match!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full my-auto items-center">
            {/* Left: Draggable Number Pair Cards */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-300 text-center">
                Number Pair Cards
              </span>
              {MATCH_PAIRS.map(pair => {
                const isDone = matchedIds.includes(pair.id);
                const isSelected = selectedCardId === pair.id;
                return (
                  <div
                    key={pair.id}
                    draggable={!isDone}
                    onDragStart={() => setDraggingId(pair.id)}
                    onClick={() => !isDone && setSelectedCardId(isSelected ? null : pair.id)}
                    className={`rounded-2xl border-2 px-4 py-3 flex items-center justify-between font-display font-900 text-lg sm:text-xl transition select-none ${
                      isDone
                        ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-300 opacity-60 cursor-default'
                        : isSelected
                        ? 'bg-amber-400 text-slate-950 border-white scale-105 cursor-grab shadow-lg'
                        : 'bg-[#122e33] text-white border-emerald-400/50 hover:border-amber-300 cursor-grab'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🦋</span>
                      <span>{pair.label}</span>
                    </span>
                    <span className="text-xs font-sans font-bold opacity-80">
                      {isDone ? '✓ Matched' : 'Drag / Tap'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right: Pattern Drop Cards */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300 text-center">
                Pattern Cards
              </span>
              {SHUFFLED_PATTERNS.map(pat => {
                const isDone = matchedIds.includes(pat.id);
                const isPop = justMatchedId === pat.id;
                return (
                  <div
                    key={pat.id}
                    onDragOver={e => e.preventDefault()}
                    onDrop={() => attemptMatch(draggingId, pat.id)}
                    onClick={() => attemptMatch(selectedCardId, pat.id)}
                    className={`rounded-2xl border-2 px-4 py-3 flex items-center justify-between transition ${
                      isDone
                        ? `bg-emerald-800/70 border-emerald-300 text-white shadow-[0_0_20px_rgba(52,211,153,0.55)] ${isPop ? 'scale-105' : ''}`
                        : `bg-[#0f2429] ${pat.color} text-white hover:border-amber-300 cursor-pointer`
                    }`}
                  >
                    <span className="font-display font-900 text-lg sm:text-xl tracking-wide">
                      {pat.text}
                    </span>
                    <span className="text-xl">{isDone ? '✨🦋' : '📥'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Feedback & Hint */}
      {hint && (
        <div className="bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-center fade-in-up shrink-0">
          💡 {hint}
        </div>
      )}
      {feedback && (
        <div className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-900 text-center shrink-0 ${
          feedback.ok
            ? 'bg-emerald-950/90 border border-emerald-400/60 text-emerald-200'
            : 'bg-rose-950/90 border border-rose-400/60 text-rose-200'
        }`}>
          {feedback.msg}
        </div>
      )}
    </div>
  );
}
