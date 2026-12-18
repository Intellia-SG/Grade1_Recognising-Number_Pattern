import React, { useState, useEffect } from 'react';
import { narrate, cheer, instruct } from '../../audio.js';

function playTrainSound(type, muted) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const seq = type === 'whistle' ? [587.33, 739.99, 880] : type === 'error' ? [261.63, 220] : [440, 554.37];
    seq.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'whistle' ? 'triangle' : 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.08, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.26);
    });
    setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch (e) {}
}

const TRAIN_COLORS = [
  'from-rose-500 to-rose-700 border-rose-300',
  'from-amber-400 to-amber-600 border-amber-200',
  'from-sky-500 to-sky-700 border-sky-300',
  'from-emerald-500 to-emerald-700 border-emerald-300',
  'from-violet-500 to-violet-700 border-violet-300',
  'from-orange-500 to-orange-700 border-orange-300'
];

function TrainTrack({ children, rolling = false }) {
  return (
    <div className="w-full rounded-2xl bg-gradient-to-b from-[#172554] via-[#1e293b] to-[#0f172a] border border-sky-400/30 p-3 sm:p-4 relative overflow-hidden shadow-inner">
      <div className={`flex items-end justify-center gap-1.5 sm:gap-2.5 flex-wrap sm:flex-nowrap transition-transform duration-700 ${rolling ? 'translate-x-2' : ''}`}>
        {/* Locomotive Engine */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-12 h-11 sm:w-14 sm:h-12 rounded-t-2xl rounded-bl-lg bg-gradient-to-b from-red-500 to-red-700 border-2 border-amber-300 flex items-center justify-center text-xl sm:text-2xl shadow-lg relative">
            <span className="absolute -top-3 left-2 text-xs">💨</span>
            <span>🚂</span>
          </div>
          <div className="flex gap-3 -mt-1">
            <span className="w-3 h-3 rounded-full bg-slate-900 border-2 border-amber-300" />
            <span className="w-3 h-3 rounded-full bg-slate-900 border-2 border-amber-300" />
          </div>
        </div>
        {children}
      </div>
      {/* Wooden Railway Track */}
      <div className="w-full h-2.5 mt-1.5 bg-slate-600/80 rounded-full relative flex items-center justify-between px-2">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="w-2 h-3 bg-amber-800 rounded-sm" />
        ))}
      </div>
    </div>
  );
}

const T1_TRAINS = [
  { seq: [1, 2, 1, 2, 1, 2], answer: '1, 2', choices: ['1, 2', '2, 3', '1, 3', '4, 5'] },
  { seq: [3, 4, 3, 4, 3, 4], answer: '3, 4', choices: ['1, 2', '3, 4', '4, 6', '3, 5'] },
  { seq: [5, 6, 5, 6, 5, 6], answer: '5, 6', choices: ['4, 5', '2, 4', '5, 6', '3, 6'] }
];

const T2_TRAINS = [
  { seq: [1, 2, 1, 3, 1, 2], wrongIdx: 3, correctNum: 2 },
  { seq: [3, 4, 3, 5, 3, 4], wrongIdx: 3, correctNum: 4 },
  { seq: [5, 6, 5, 7, 5, 6], wrongIdx: 3, correctNum: 6 }
];

const T3_TRAINS = [
  { prefix: [1, 2, 1, 2], answer: [1, 2] },
  { prefix: [3, 4, 3, 4], answer: [3, 4] },
  { prefix: [5, 6, 5, 6], answer: [5, 6] }
];

export function StationBTrain({ taskIdx, muted, onTaskComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState('');

  // Task 2 state
  const [foundWrong, setFoundWrong] = useState(false);
  const [repairedNum, setRepairedNum] = useState(null);

  // Task 3 state
  const [slots, setSlots] = useState([null, null]);
  const [draggingNum, setDraggingNum] = useState(null);
  const [selectedDockNum, setSelectedDockNum] = useState(null);

  useEffect(() => {
    setRoundIdx(0);
    setRolling(false);
    setFeedback(null);
    setHint('');
    setFoundWrong(false);
    setRepairedNum(null);
    setSlots([null, null]);
    setDraggingNum(null);
    setSelectedDockNum(null);
  }, [taskIdx]);

  const advanceRoundOrComplete = (maxRounds, taskIndex, successMsg) => {
    setRolling(true);
    playTrainSound('whistle', muted);
    setTimeout(() => {
      setRolling(false);
      if (roundIdx + 1 < maxRounds) {
        setRoundIdx(r => r + 1);
        setFoundWrong(false);
        setRepairedNum(null);
        setSlots([null, null]);
        setSelectedDockNum(null);
        setFeedback({ ok: true, msg: `${successMsg} All aboard the next train!` });
      } else {
        setFeedback({ ok: true, msg: `🚂 All 3 trains completed! ${successMsg}` });
        narrate(cheer('Amazing! All three trains are rolling smoothly!'), !muted);
        onTaskComplete(taskIndex);
      }
    }, 650);
  };

  // TASK 1
  const handleT1Pick = (choice) => {
    const train = T1_TRAINS[roundIdx];
    if (choice === train.answer) {
      setHint('');
      advanceRoundOrComplete(3, 0, `Yes, (${train.answer}) repeats!`);
    } else {
      playTrainSound('error', muted);
      setFeedback({ ok: false, msg: `${choice} is not the repeating pattern for this train.` });
      setHint('Hint: Look at the first two carriages right behind the engine!');
      narrate(instruct('Look closely at the first two carriages!'), !muted);
    }
  };

  // TASK 2
  const handleCarriageClick = (idx) => {
    if (foundWrong) return;
    const train = T2_TRAINS[roundIdx];
    if (idx === train.wrongIdx) {
      setFoundWrong(true);
      setHint('');
      playTrainSound('ok', muted);
      setFeedback({ ok: true, msg: `Good eye! Carriage ${train.seq[idx]} breaks the pattern. Now pick the right number!` });
    } else {
      playTrainSound('error', muted);
      setFeedback({ ok: false, msg: `Carriage ${train.seq[idx]} is in the right spot.` });
      setHint('Hint: Say the numbers out loud from left to right and tap the one that sounds wrong!');
    }
  };

  const handleRepairPick = (num) => {
    const train = T2_TRAINS[roundIdx];
    if (num === train.correctNum) {
      setRepairedNum(num);
      setHint('');
      advanceRoundOrComplete(3, 1, `Fixed with ${num}!`);
    } else {
      playTrainSound('error', muted);
      setFeedback({ ok: false, msg: `${num} does not fit the repeating pattern.` });
      setHint(`Hint: Look at the 2nd carriage (${train.correctNum}) — the pattern repeats every two cars!`);
    }
  };

  // TASK 3
  const placeInSlot = (slotIdx, num) => {
    if (num == null) return;
    setFeedback(null);
    setSlots(prev => {
      const next = [...prev];
      next[slotIdx] = num;
      return next;
    });
    setSelectedDockNum(null);
    setDraggingNum(null);
  };

  const checkT3 = () => {
    const train = T3_TRAINS[roundIdx];
    if (slots[0] === train.answer[0] && slots[1] === train.answer[1]) {
      setHint('');
      advanceRoundOrComplete(3, 2, `Next carriages are ${train.answer[0]} and ${train.answer[1]}!`);
    } else {
      playTrainSound('error', muted);
      setFeedback({ ok: false, msg: 'Those two carriages do not continue the pattern.' });
      setHint(`Hint: The train repeats ${train.answer[0]}, ${train.answer[1]} again and again!`);
      narrate(instruct('Check what two numbers repeat on this train!'), !muted);
    }
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col justify-between gap-2.5 bg-gradient-to-b from-[#0f172a]/95 via-[#172042]/95 to-[#1b1240]/95 border-2 border-sky-400/40 rounded-2xl p-3.5 sm:p-4 shadow-xl overflow-y-auto">
      {/* Header + Conductor Note + Train Round Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="text-sky-200 font-display font-900 text-base sm:text-lg">
          {taskIdx === 0 && '🚂 Task 1: Recognise the Train Pattern'}
          {taskIdx === 1 && '🔧 Task 2: Find the Wrong Carriage'}
          {taskIdx === 2 && '🚃 Task 3: Predict the Next Carriages'}
        </span>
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
              Train {i + 1}
            </span>
          ))}
        </div>
      </div>

      {/* Conductor Pill */}
      <div className="flex items-center gap-2.5 bg-[#0f172a]/90 border border-sky-400/35 rounded-xl px-3.5 py-2 shrink-0">
        <span className="text-xl shrink-0">🧑‍✈️</span>
        <p className="text-xs sm:text-sm font-extrabold text-sky-100">
          {taskIdx === 0 && 'Conductor says: "Look at the numbers on the carriages. Which repeating pair is this train carrying?"'}
          {taskIdx === 1 && (!foundWrong
            ? 'Conductor says: "One carriage has the wrong number! Tap the wrong carriage to fix it!"'
            : 'Conductor says: "Great catch! Now pick the correct number to repair the carriage!"')}
          {taskIdx === 2 && 'Conductor says: "Drag or tap two number carriages into the empty spots to finish the train!"'}
        </p>
      </div>

      {/* TASK 1 */}
      {taskIdx === 0 && (
        <div className="flex flex-col gap-3 my-auto">
          <TrainTrack rolling={rolling}>
            {T1_TRAINS[roundIdx].seq.map((n, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className={`w-10 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-b ${TRAIN_COLORS[n % TRAIN_COLORS.length]} border-2 flex items-center justify-center font-display font-900 text-xl sm:text-2xl text-white shadow-lg`}>
                  {n}
                </div>
                <div className="flex gap-2.5 -mt-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                </div>
              </div>
            ))}
          </TrainTrack>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {T1_TRAINS[roundIdx].choices.map(ch => (
              <button
                key={ch}
                onClick={() => handleT1Pick(ch)}
                className="py-3 px-4 rounded-2xl bg-[#101c3d] hover:bg-sky-700/50 border-2 border-sky-400/40 hover:border-amber-300 font-display font-900 text-lg sm:text-xl text-white cursor-pointer transition shadow"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TASK 2 */}
      {taskIdx === 1 && (
        <div className="flex flex-col gap-3 my-auto">
          <TrainTrack rolling={rolling}>
            {T2_TRAINS[roundIdx].seq.map((n, i) => {
              const isWrongSpot = i === T2_TRAINS[roundIdx].wrongIdx;
              const displayNum = isWrongSpot && repairedNum != null ? repairedNum : n;
              return (
                <button
                  key={i}
                  onClick={() => handleCarriageClick(i)}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div className={`w-10 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center font-display font-900 text-xl sm:text-2xl shadow-lg transition ${
                    isWrongSpot && repairedNum != null
                      ? 'bg-emerald-500 border-white text-slate-950 scale-105'
                      : isWrongSpot && foundWrong
                      ? 'bg-rose-600 border-amber-300 text-white animate-pulse scale-110'
                      : `bg-gradient-to-b ${TRAIN_COLORS[displayNum % TRAIN_COLORS.length]} text-white group-hover:scale-105`
                  }`}>
                    {isWrongSpot && foundWrong && repairedNum == null ? '?' : displayNum}
                  </div>
                  <div className="flex gap-2.5 -mt-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                  </div>
                </button>
              );
            })}
          </TrainTrack>

          {foundWrong && repairedNum == null && (
            <div className="flex items-center justify-center gap-2 flex-wrap fade-in-up">
              <span className="text-xs font-black text-amber-300 mr-1">Pick Replacement:</span>
              {[1, 2, 3, 4, 5, 6, 7].map(num => (
                <button
                  key={num}
                  onClick={() => handleRepairPick(num)}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-400 hover:bg-yellow-300 text-slate-950 font-display font-900 text-lg sm:text-xl border-2 border-white cursor-pointer shadow transition hover:scale-105"
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TASK 3 */}
      {taskIdx === 2 && (
        <div className="flex flex-col gap-3 my-auto">
          <TrainTrack rolling={rolling}>
            {T3_TRAINS[roundIdx].prefix.map((n, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className={`w-10 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-b ${TRAIN_COLORS[n % TRAIN_COLORS.length]} border-2 flex items-center justify-center font-display font-900 text-xl sm:text-2xl text-white shadow-lg`}>
                  {n}
                </div>
                <div className="flex gap-2.5 -mt-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                </div>
              </div>
            ))}
            {[0, 1].map(slotIdx => (
              <div
                key={slotIdx}
                onDragOver={e => e.preventDefault()}
                onDrop={() => placeInSlot(slotIdx, draggingNum)}
                onClick={() => {
                  if (selectedDockNum != null) {
                    placeInSlot(slotIdx, selectedDockNum);
                  } else if (slots[slotIdx] != null) {
                    setSlots(prev => prev.map((v, idx) => (idx === slotIdx ? null : v)));
                  }
                }}
                className="flex flex-col items-center cursor-pointer"
              >
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-dashed flex items-center justify-center font-display font-900 text-xl sm:text-2xl shadow-lg transition ${
                  slots[slotIdx] != null
                    ? 'bg-amber-400 text-slate-950 border-white border-solid'
                    : 'bg-slate-900/80 text-amber-300 border-amber-300/70 hover:bg-slate-800'
                }`}>
                  {slots[slotIdx] != null ? slots[slotIdx] : '__'}
                </div>
                <div className="flex gap-2.5 -mt-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-300" />
                </div>
              </div>
            ))}
          </TrainTrack>

          {/* Draggable / Tappable Carriage Dock */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap">
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div
                key={num}
                draggable
                onDragStart={() => setDraggingNum(num)}
                onClick={() => {
                  if (slots[0] == null) placeInSlot(0, num);
                  else if (slots[1] == null) placeInSlot(1, num);
                  else setSelectedDockNum(num);
                }}
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center font-display font-900 text-lg sm:text-xl cursor-grab transition select-none ${
                  selectedDockNum === num
                    ? 'bg-amber-400 text-slate-950 border-white scale-110'
                    : 'bg-[#12264f] text-white border-sky-400/50 hover:border-amber-300'
                }`}
              >
                {num}
              </div>
            ))}
            <button
              onClick={checkT3}
              disabled={slots[0] == null || slots[1] == null}
              className="btn-gold text-sm sm:text-base px-6 py-2.5 disabled:opacity-40 cursor-pointer"
            >
              Couple &amp; Check ✨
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
