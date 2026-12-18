import React, { useState, useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { narrate, stopNarration } from '../audio.js';
import { simulateTaskNarration } from '../utils/narration.js';
import { StationAGarden } from '../components/simulate/StationAGarden.jsx';
import { StationBTrain } from '../components/simulate/StationBTrain.jsx';
import { StationCBridge } from '../components/simulate/StationCBridge.jsx';

const STATIONS_META = [
  {
    id: 1,
    name: 'Station A: Butterfly Garden',
    subtitle: 'Easy · Recognise patterns',
    icon: '🦋',
    tasks: ['Butterfly Watch', 'Find Repeating Flowers', 'Match the Butterflies']
  },
  {
    id: 2,
    name: 'Station B: Number Train',
    subtitle: 'Medium · Predict & repair',
    icon: '🚂',
    tasks: ['Recognise Train Pattern', 'Find Wrong Carriage', 'Predict Next Carriages']
  },
  {
    id: 3,
    name: 'Station C: Magic Bridge',
    subtitle: 'Challenge · Build patterns',
    icon: '🌉',
    tasks: ['Complete Stone Path', 'Discover Secret Pattern', 'Create Your Own Path']
  }
];

export function SimulatePhase({ muted, onNext }) {
  const [station, setStation] = useState(1);
  const [taskIdx, setTaskIdx] = useState(0);
  const [completedTasks, setCompletedTasks] = useState({
    1: [false, false, false],
    2: [false, false, false],
    3: [false, false, false]
  });

  const stationADone = completedTasks[1].every(Boolean);
  const stationBDone = completedTasks[2].every(Boolean);
  const stationCDone = completedTasks[3].every(Boolean);
  const allStationsDone = stationADone && stationBDone && stationCDone;

  const unlocked = {
    1: true,
    2: stationADone,
    3: stationBDone
  };

  const totalStars =
    completedTasks[1].filter(Boolean).length +
    completedTasks[2].filter(Boolean).length +
    completedTasks[3].filter(Boolean).length;

  useEffect(() => {
    narrate(simulateTaskNarration(station, taskIdx), !muted);
    return () => stopNarration();
  }, [station, taskIdx, muted]);

  const handleTaskComplete = (completedIdx) => {
    setCompletedTasks(prev => {
      const nextStationTasks = [...prev[station]];
      nextStationTasks[completedIdx] = true;
      return { ...prev, [station]: nextStationTasks };
    });
  };

  const nextTask = () => {
    if (taskIdx < 2) {
      setTaskIdx(i => i + 1);
    } else if (station < 3 && unlocked[station + 1]) {
      setStation(s => s + 1);
      setTaskIdx(0);
    } else if (station === 3 && stationCDone) {
      onNext();
    }
  };

  const prevTask = () => {
    if (taskIdx > 0) {
      setTaskIdx(i => i - 1);
    } else if (station > 1) {
      setStation(s => s - 1);
      setTaskIdx(2);
    }
  };

  const activeMeta = STATIONS_META[station - 1];
  const currentTaskSolved = completedTasks[station][taskIdx];

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Simulation Stations Glass Card Container */}
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-3 sm:p-5 md:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto md:overflow-hidden">
        {/* Cyan Accent Bar */}
        <div className="w-24 h-2 bg-cyan-400 rounded-full mb-2 shadow-[0_0_18px_rgba(56,189,248,0.85)] shrink-0" />

        {/* Card Header Title & Star Progress */}
        <div className="w-full flex items-center justify-between gap-3 mb-3 shrink-0">
          <div className="w-24 hidden sm:block" />
          <h2 className="font-display font-900 text-xl sm:text-3xl text-white flex items-center gap-2.5 text-center">
            <span className="text-2xl sm:text-4xl">🦋</span>
            <span>Magical Number Jungle</span>
          </h2>
          <div className="bg-[#11082b] border border-amber-400/50 rounded-full px-3.5 py-1 flex items-center gap-1.5 shadow shrink-0">
            <span className="text-amber-400">⭐</span>
            <span className="font-display font-900 text-sm sm:text-base text-white">
              {totalStars} / 9
            </span>
          </div>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 w-full items-stretch flex-1 min-h-0 md:overflow-hidden">
          {/* Left Column: 3 Station Sidebar Tabs */}
          <div className="md:col-span-4 flex flex-col justify-between gap-2.5 sm:gap-3 shrink-0">
            <div className="grid grid-cols-3 md:flex md:flex-col gap-2 sm:gap-3">
              {STATIONS_META.map(st => {
                const isSelected = station === st.id;
                const isUnlocked = unlocked[st.id];
                const starsEarned = completedTasks[st.id].filter(Boolean).length;
                const isDone = starsEarned === 3;

                return (
                  <button
                    key={st.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (!isUnlocked) return;
                      setStation(st.id);
                      setTaskIdx(0);
                    }}
                    className={`p-2.5 sm:p-3.5 md:p-4 rounded-2xl border-2 flex flex-col md:flex-row items-center justify-between text-center md:text-left gap-1.5 transition-all duration-200 ${
                      !isUnlocked
                        ? 'border-white/10 bg-[#100724]/50 text-slate-500 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] md:scale-[1.02] cursor-pointer'
                        : isDone
                        ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-100 hover:border-emerald-300 cursor-pointer'
                        : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50 cursor-pointer'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row items-center gap-1.5 md:gap-3">
                      <div className={`w-9 h-9 md:w-11 md:h-11 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl font-bold shrink-0 ${
                        isSelected ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                      }`}>
                        {st.icon}
                      </div>
                      <div>
                        <p className="font-display font-900 text-xs sm:text-sm md:text-base leading-tight">{st.name}</p>
                        <p className="hidden md:block text-xs font-extrabold text-slate-300 mt-0.5">{st.subtitle}</p>
                        <div className="flex items-center justify-center md:justify-start gap-1 mt-1">
                          {[0, 1, 2].map(i => (
                            <span key={i} className={`text-xs ${completedTasks[st.id][i] ? 'text-amber-400' : 'text-slate-600'}`}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm md:text-base shrink-0">
                      {!isUnlocked ? '🔒' : isDone ? '✅' : '🔓'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Left CTA Button */}
            <button
              onClick={onNext}
              className={`btn-gold font-display font-900 text-xs sm:text-sm md:text-base py-2.5 md:py-3.5 px-4 md:px-5 shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition w-full flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
                allStationsDone ? 'animate-bounce' : ''
              }`}
            >
              <span>Go to Practice Phase!</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Column: Active Station Environment */}
          <div className="md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-3 sm:p-5 flex flex-col justify-between shadow-inner flex-1 min-h-0 md:overflow-hidden">
            {/* Station Header + Task Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5 mb-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeMeta.icon}</span>
                <h3 className="font-display font-900 text-lg sm:text-2xl text-cyan-300">
                  {activeMeta.name}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                {activeMeta.tasks.map((tName, idx) => {
                  const isCurrent = taskIdx === idx;
                  const isDone = completedTasks[station][idx];
                  return (
                    <button
                      key={tName}
                      onClick={() => setTaskIdx(idx)}
                      title={tName}
                      className={`px-2.5 py-1 rounded-full text-xs font-900 border transition cursor-pointer ${
                        isCurrent
                          ? 'bg-cyan-400 text-slate-950 border-white shadow'
                          : isDone
                          ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                          : 'bg-white/10 text-slate-300 border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {isDone ? '✓ ' : ''}Task {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Station Interactive Environment */}
            {station === 1 && (
              <StationAGarden
                taskIdx={taskIdx}
                muted={muted}
                onTaskComplete={handleTaskComplete}
              />
            )}
            {station === 2 && (
              <StationBTrain
                taskIdx={taskIdx}
                muted={muted}
                onTaskComplete={handleTaskComplete}
              />
            )}
            {station === 3 && (
              <StationCBridge
                taskIdx={taskIdx}
                muted={muted}
                onTaskComplete={handleTaskComplete}
              />
            )}

            {/* Bottom Task Navigation Buttons */}
            <div className="flex items-center justify-between border-t border-white/15 pt-3 mt-2.5 shrink-0">
              <button
                onClick={prevTask}
                disabled={station === 1 && taskIdx === 0}
                className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/25 text-white font-display font-900 text-xs sm:text-sm px-5 py-2 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
              >
                ← Previous Task
              </button>

              <span className="text-xs font-extrabold text-slate-300 hidden sm:inline">
                {currentTaskSolved
                  ? taskIdx === 2 && station < 3
                    ? `Station ${station === 1 ? 'B' : 'C'} Unlocked!`
                    : 'Task Complete! ★'
                  : `Task ${taskIdx + 1} of 3`}
              </span>

              <button
                onClick={nextTask}
                disabled={(taskIdx === 2 && station < 3 && !unlocked[station + 1]) || (station === 3 && taskIdx === 2 && !stationCDone)}
                className="btn-gold text-xs sm:text-sm font-900 px-4 sm:px-6 py-2 rounded-full flex items-center gap-2 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>
                  {station === 3 && taskIdx === 2
                    ? 'Go to Practice Phase'
                    : taskIdx === 2
                    ? `Next Station`
                    : 'Next Task'}
                </span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
