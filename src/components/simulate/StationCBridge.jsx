import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { narrate, cheer, instruct } from '../../audio.js';

function playBridgeSound(type, muted) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = type === 'celebrate'
      ? [523.25, 659.25, 783.99, 1046.5]
      : type === 'error'
      ? [246.94, 220]
      : [493.88, 659.25];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.08, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.29);
    });
    setTimeout(() => ctx.close().catch(() => {}), 750);
  } catch (e) {}
}

function MagicRiverScene({ children, bridgeLit = false }) {
  return (
    <div className="w-full rounded-2xl bg-gradient-to-b from-[#17113b] via-[#0c3559] to-[#082f49] border-2 border-cyan-400/35 px-2 sm:px-4 py-4 relative overflow-hidden shadow-inner">
      {/* Shimmering Water Ripples */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-cyan-500/20 to-transparent pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none flex justify-around items-end pb-1 opacity-35 text-cyan-300 text-xs font-mono">
        <span>~~~~</span><span>~~~~</span><span>~~~~</span><span>~~~~</span>
      </div>

      {/* Left & Right Mossy Stone Banks + Stepping Stones */}
      <div className="relative z-10 flex items-center justify-between gap-1 sm:gap-2">
        <div className="w-7 sm:w-10 h-14 rounded-r-2xl bg-gradient-to-b from-emerald-700 to-emerald-950 border border-emerald-400/40 shrink-0 flex items-center justify-center text-sm">
          🌿
        </div>

        <div className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 flex-wrap transition-all duration-700 ${
          bridgeLit ? 'drop-shadow-[0_0_20px_rgba(250,204,21,0.85)]' : ''
        }`}>
          {children}
        </div>

        <div className="w-7 sm:w-10 h-14 rounded-l-2xl bg-gradient-to-b from-emerald-700 to-emerald-950 border border-emerald-400/40 shrink-0 flex items-center justify-center text-sm">
          {bridgeLit ? '🦁' : '🌿'}
        </div>
      </div>
    </div>
  );
}

const C1_BRIDGES = [
  { seq: [1, 2, null, 2, 1, 2], missingIdx: 2, answer: 1 },
  { seq: [3, 4, 3, null, 3, 4], missingIdx: 3, answer: 4 },
  { seq: [5, 6, 5, 6, null, 6], missingIdx: 4, answer: 5 }
];

const C2_SEQUENCES = [
  { seq: [2, 3, 2, 3, 2, 3], pair: [2, 3] },
  { seq: [4, 5, 4, 5, 4, 5], pair: [4, 5] },
  { seq: [6, 7, 6, 7, 6, 7], pair: [6, 7] }
];

export function StationCBridge({ taskIdx, muted, onTaskComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [bridgeLit, setBridgeLit] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState('');

  // Task 1 state
  const [placedStone, setPlacedStone] = useState(null);
  const [draggingStone, setDraggingStone] = useState(null);

  // Task 2 state
  const [pickedPair, setPickedPair] = useState([]);

  // Task 3 state (6 to 8 blocks)
  const [customBlocks, setCustomBlocks] = useState(Array(6).fill(null));
  const [draggingBlock, setDraggingBlock] = useState(null);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [bridgeBuilt, setBridgeBuilt] = useState(false);

  useEffect(() => {
    setRoundIdx(0);
    setBridgeLit(false);
    setFeedback(null);
    setHint('');
    setPlacedStone(null);
    setDraggingStone(null);
    setPickedPair([]);
    setCustomBlocks(Array(6).fill(null));
    setDraggingBlock(null);
    setSelectedBlock(null);
    setBridgeBuilt(false);
  }, [taskIdx]);

  // TASK 1: Complete the Stone Path
  const handleStoneDrop = (num) => {
    if (num == null) return;
    const bridge = C1_BRIDGES[roundIdx];
    setPlacedStone(num);
    setDraggingStone(null);

    if (num === bridge.answer) {
      setBridgeLit(true);
      setHint('');
      playBridgeSound('ok', muted);
      setTimeout(() => {
        setBridgeLit(false);
        setPlacedStone(null);
        if (roundIdx + 1 < 3) {
          setRoundIdx(r => r + 1);
          setFeedback({ ok: true, msg: `🌉 Stone ${num} clicked into place! Next bridge ahead!` });
        } else {
          setBridgeLit(true);
          setFeedback({ ok: true, msg: '🌟 All 3 stepping-stone paths are complete!' });
          narrate(cheer('Amazing! You fixed all three magic bridges!'), !muted);
          onTaskComplete(0);
        }
      }, 750);
    } else {
      playBridgeSound('error', muted);
      setFeedback({ ok: false, msg: `Stone ${num} wobbles! That breaks the pattern.` });
      setHint(`Hint: Look at the two numbers taking turns on the bridge. What belongs in the gap?`);
      narrate(instruct('That stone wobbles! Look closely at the repeating pair.'), !muted);
    }
  };

  // TASK 2: Discover the Secret Pattern
  const togglePairNum = (n) => {
    setFeedback(null);
    setPickedPair(prev => {
      if (prev.includes(n)) return prev.filter(x => x !== n);
      if (prev.length >= 2) return [prev[1], n];
      return [...prev, n];
    });
  };

  const checkT2 = () => {
    const target = C2_SEQUENCES[roundIdx];
    const sorted = [...pickedPair].sort((a, b) => a - b);
    if (sorted.length === 2 && sorted[0] === target.pair[0] && sorted[1] === target.pair[1]) {
      setBridgeLit(true);
      setHint('');
      playBridgeSound('ok', muted);
      setTimeout(() => {
        setBridgeLit(false);
        setPickedPair([]);
        if (roundIdx + 1 < 3) {
          setRoundIdx(r => r + 1);
          setFeedback({ ok: true, msg: `✨ Secret pattern ${target.pair[0]} and ${target.pair[1]} unlocked!` });
        } else {
          setBridgeLit(true);
          setFeedback({ ok: true, msg: '🏆 You discovered all 3 secret repeating patterns!' });
          narrate(cheer('Awesome! You discovered all three secret patterns!'), !muted);
          onTaskComplete(1);
        }
      }, 700);
    } else {
      playBridgeSound('error', muted);
      setFeedback({ ok: false, msg: 'Not quite! Pick the two numbers that repeat in this sequence.' });
      setHint('Hint: Look at the first stone and the second stone—those two keep repeating!');
      narrate(instruct('Look at the first two stones to find the repeating pair.'), !muted);
    }
  };

  // TASK 3: Create Your Own Number Path
  const placeCustomBlock = (slotIdx, val) => {
    if (val == null || bridgeBuilt) return;
    setFeedback(null);
    setCustomBlocks(prev => prev.map((v, i) => (i === slotIdx ? val : v)));
    setDraggingBlock(null);
    setSelectedBlock(null);
  };

  const quickFillNextSlot = (val) => {
    if (bridgeBuilt) return;
    if (selectedBlock === val) {
      setSelectedBlock(null);
      return;
    }
    const firstEmpty = customBlocks.findIndex(v => v == null);
    if (firstEmpty !== -1) {
      placeCustomBlock(firstEmpty, val);
    } else {
      setSelectedBlock(val);
    }
  };

  const buildCustomBridge = () => {
    if (customBlocks.some(v => v == null)) {
      playBridgeSound('error', muted);
      setFeedback({ ok: false, msg: 'Fill all the stone spots on the bridge first!' });
      setHint('Hint: Place at least 6 number blocks across the bridge.');
      return;
    }
    const first = customBlocks[0];
    const second = customBlocks[1];
    if (first === second) {
      playBridgeSound('error', muted);
      setFeedback({ ok: false, msg: 'Choose two DIFFERENT numbers to make a repeating pattern!' });
      setHint('Hint: Try two different numbers taking turns, like 2, 5, 2, 5, 2, 5!');
      return;
    }
    const isValidRepeat = customBlocks.every((val, idx) => val === (idx % 2 === 0 ? first : second));
    if (!isValidRepeat) {
      playBridgeSound('error', muted);
      setFeedback({ ok: false, msg: 'Your stones are not repeating in the same order yet!' });
      setHint(`Hint: Alternate your two numbers (${first}, ${second}, ${first}, ${second}...) all the way across!`);
      narrate(instruct('Make sure your two numbers take turns all the way across!'), !muted);
      return;
    }

    setBridgeBuilt(true);
    setBridgeLit(true);
    setHint('');
    playBridgeSound('celebrate', muted);
    try {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}
    setFeedback({
      ok: true,
      msg: `🌉✨ Magic Bridge Built! Your pattern (${customBlocks.join(', ')}) glows across the river!`
    });
    narrate(cheer('Bravo! You built your very own magic number bridge!'), !muted);
    onTaskComplete(2);
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col justify-between gap-2.5 bg-gradient-to-b from-[#170f3b]/95 via-[#0e2a47]/95 to-[#0b1c36]/95 border-2 border-purple-400/45 rounded-2xl p-3.5 sm:p-4 shadow-xl overflow-y-auto">
      {/* Header + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="text-amber-200 font-display font-900 text-base sm:text-lg">
          {taskIdx === 0 && '🌉 Task 1: Complete the Stone Path'}
          {taskIdx === 1 && '🔍 Task 2: Discover the Secret Pattern'}
          {taskIdx === 2 && '✨ Task 3: Create Your Own Number Path'}
        </span>
        {taskIdx < 2 && (
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                  i < roundIdx
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : i === roundIdx
                    ? 'bg-amber-400 text-slate-950 border-white'
                    : 'bg-white/10 text-slate-300 border-white/20'
                }`}
              >
                Bridge {i + 1}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* TASK 1 */}
      {taskIdx === 0 && (
        <div className="flex flex-col gap-3 my-auto">
          <p className="text-slate-100 text-sm sm:text-base font-extrabold text-center">
            Drag the missing stone (or tap a stone) to repair the magic bridge!
          </p>

          <MagicRiverScene bridgeLit={bridgeLit}>
            {C1_BRIDGES[roundIdx].seq.map((val, idx) => {
              const isGap = val == null;
              return (
                <div
                  key={idx}
                  onDragOver={e => isGap && e.preventDefault()}
                  onDrop={() => isGap && handleStoneDrop(draggingStone)}
                  className={`w-10 h-11 sm:w-12 sm:h-12 rounded-2xl border-2 flex items-center justify-center font-display font-900 text-xl sm:text-2xl shadow-lg transition-all ${
                    isGap
                      ? bridgeLit
                        ? 'bg-emerald-500 text-slate-950 border-white scale-110'
                        : feedback && !feedback.ok && placedStone != null
                        ? 'bg-rose-900/90 text-rose-200 border-rose-400 animate-shake'
                        : 'bg-slate-900/80 text-amber-300 border-dashed border-amber-300 animate-pulse'
                      : bridgeLit
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-slate-700/90 text-white border-cyan-300/60'
                  }`}
                >
                  {isGap ? (placedStone != null ? placedStone : '__') : val}
                </div>
              );
            })}
          </MagicRiverScene>

          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div
                key={num}
                draggable
                onDragStart={() => setDraggingStone(num)}
                onClick={() => handleStoneDrop(num)}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#1a284d] hover:bg-cyan-600/50 border-2 border-cyan-300/60 hover:border-amber-300 flex items-center justify-center font-display font-900 text-xl text-white cursor-grab transition shadow"
              >
                {num}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TASK 2 */}
      {taskIdx === 1 && (
        <div className="flex flex-col gap-3 my-auto">
          <p className="text-slate-100 text-sm sm:text-base font-extrabold text-center">
            Which TWO numbers repeat in this bridge pattern?
          </p>

          <MagicRiverScene bridgeLit={bridgeLit}>
            {C2_SEQUENCES[roundIdx].seq.map((val, idx) => (
              <div
                key={idx}
                className={`w-10 h-11 sm:w-12 sm:h-12 rounded-2xl border-2 flex items-center justify-center font-display font-900 text-xl sm:text-2xl shadow-lg ${
                  bridgeLit
                    ? 'bg-emerald-400 text-slate-950 border-white'
                    : 'bg-[#1c2d54] text-amber-200 border-cyan-300/60'
                }`}
              >
                {val}
              </div>
            ))}
          </MagicRiverScene>

          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {[2, 3, 4, 5, 6, 7].map(num => {
              const active = pickedPair.includes(num);
              return (
                <button
                  key={num}
                  onClick={() => togglePairNum(num)}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border-2 font-display font-900 text-xl transition cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-[#17254a] text-white border-cyan-400/40 hover:border-amber-300'
                  }`}
                >
                  {num}
                </button>
              );
            })}
            <button
              onClick={checkT2}
              disabled={pickedPair.length !== 2}
              className="btn-gold text-sm sm:text-base px-6 py-2.5 disabled:opacity-40 cursor-pointer"
            >
              Unlock ✨
            </button>
          </div>
        </div>
      )}

      {/* TASK 3 */}
      {taskIdx === 2 && (
        <div className="flex flex-col gap-2.5 my-auto">
          <p className="text-slate-100 text-xs sm:text-sm font-extrabold text-center">
            Pick any two different numbers (1–10) and place at least 6 blocks in a repeating pattern (e.g. 2, 5, 2, 5, 2, 5)!
          </p>

          <MagicRiverScene bridgeLit={bridgeBuilt}>
            {customBlocks.map((val, idx) => (
              <div
                key={idx}
                onDragOver={e => e.preventDefault()}
                onDrop={() => placeCustomBlock(idx, draggingBlock)}
                onClick={() => {
                  if (selectedBlock != null) {
                    placeCustomBlock(idx, selectedBlock);
                  } else if (val != null && !bridgeBuilt) {
                    setCustomBlocks(prev => prev.map((v, i) => (i === idx ? null : v)));
                  }
                }}
                className={`w-9 h-10 sm:w-11 sm:h-11 rounded-xl border-2 flex items-center justify-center font-display font-900 text-lg sm:text-xl cursor-pointer transition-all ${
                  bridgeBuilt
                    ? 'bg-gradient-to-b from-amber-300 to-yellow-500 text-slate-950 border-white scale-105 shadow-[0_0_14px_rgba(250,204,21,0.8)]'
                    : val != null
                    ? 'bg-cyan-500 text-slate-950 border-white shadow'
                    : 'bg-slate-900/75 text-cyan-300 border-dashed border-cyan-300/60'
                }`}
              >
                {val != null ? val : '?'}
              </div>
            ))}
          </MagicRiverScene>

          {/* Blocks 1 to 10 */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
              <div
                key={num}
                draggable={!bridgeBuilt}
                onDragStart={() => setDraggingBlock(num)}
                onClick={() => quickFillNextSlot(num)}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 flex items-center justify-center font-display font-900 text-base sm:text-lg cursor-grab transition select-none ${
                  selectedBlock === num
                    ? 'bg-amber-400 text-slate-950 border-white scale-110'
                    : 'bg-[#172852] text-white border-cyan-400/50 hover:border-amber-300'
                }`}
              >
                {num}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {!bridgeBuilt && customBlocks.length < 8 && (
              <button
                onClick={() => setCustomBlocks(b => [...b, null])}
                className="bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-900 px-3.5 py-2 rounded-full cursor-pointer transition"
              >
                + Add Block ({customBlocks.length})
              </button>
            )}
            <button
              onClick={() => {
                setCustomBlocks(Array(6).fill(null));
                setBridgeBuilt(false);
                setBridgeLit(false);
                setFeedback(null);
                setHint('');
              }}
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-slate-200 text-xs font-900 px-4 py-2 rounded-full cursor-pointer transition"
            >
              ↺ Clear Bridge
            </button>
            <button
              onClick={buildCustomBridge}
              className="btn-gold text-sm sm:text-base px-6 py-2 cursor-pointer"
            >
              Build Magic Bridge! ✨
            </button>
          </div>
        </div>
      )}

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
