import React, { useState, useCallback } from 'react';
import { setMuted } from './audio.js';
import { TopNav } from './components/TopNav.jsx';
import { IntroModal } from './stages/IntroPhase.jsx';
import { WonderPhase } from './stages/WonderPhase.jsx';
import { StoryPhase } from './stages/StoryPhase.jsx';
import { SimulatePhase } from './stages/SimulatePhase.jsx';
import { PracticeWorldSelect, PracticeQuiz } from './stages/PracticePhase.jsx';
import { ReflectPhase, CelebrationScreen } from './stages/ReflectPhase.jsx';

export function App() {
  const [phase, setPhase] = useState('intro');
  const [muted, setMutedState] = useState(false);
  const [xp, setXp] = useState(0);
  const [worldResults, setWorldResults] = useState(Array(10).fill(null));
  const [activeWorld, setActiveWorld] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [storySlideInfo, setStorySlideInfo] = useState(null);
  const [completedPhases, setCompletedPhases] = useState({
    wonder: false,
    story: false,
    simulate: false
  });

  const allWorldsCompleted = worldResults.length === 10 && worldResults.every(r => r != null && r > 0);

  const completed = {
    wonder: completedPhases.wonder,
    story: completedPhases.story,
    simulate: completedPhases.simulate,
    practice: allWorldsCompleted,
    reflect: done
  };

  const locked = {
    wonder: false,
    story: false,
    simulate: false,
    practice: !(completed.wonder && completed.story && completed.simulate),
    reflect: !completed.practice
  };

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);

  const toggleMute = () => {
    setMutedState(m => {
      setMuted(!m);
      return !m;
    });
  };

  // Completely reset user progress whenever entering or restarting the module
  const resetProgress = () => {
    setXp(0);
    setWorldResults(Array(10).fill(null));
    setBestStreak(0);
    setDone(false);
    setStorySlideInfo(null);
    setActiveWorld(0);
    setCompletedPhases({
      wonder: false,
      story: false,
      simulate: false
    });
  };

  const reset = () => {
    resetProgress();
    setPhase('intro');
  };

  const goPhase = (key) => {
    if (locked[key]) return;
    if (key !== 'story') setStorySlideInfo(null);
    if (key === 'practice') {
      setPhase('practice-worlds');
    } else {
      setPhase(key);
    }
  };

  const handleSlideChange = useCallback((current, total) => {
    setStorySlideInfo({ current, total });
  }, []);

  const finishQuiz = (idx, starsEarned) => {
    if (starsEarned != null) {
      setWorldResults(prev => {
        const next = [...prev];
        next[idx] = starsEarned;
        return next;
      });
      setBestStreak(b => Math.max(b, starsEarned));
    }
    setPhase('practice-worlds');
  };

  return (
    <div className="app-container w-screen h-screen">
      {/* Top Navbar (Hidden on Intro Phase) */}
      {phase !== 'intro' && (
        <TopNav
          phase={phase === 'practice-quiz' || phase === 'practice-worlds' ? 'practice' : phase}
          completed={completed}
          locked={locked}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={() => {
            resetProgress();
            setPhase('intro');
          }}
          onGoPhase={goPhase}
          slideInfo={phase === 'story' ? storySlideInfo : null}
        />
      )}

      {/* Main Viewport Content Area */}
      <main className={`flex-1 min-h-0 flex flex-col relative overflow-hidden ${
        phase === 'intro'
          ? ''
          : phase === 'story'
          ? 'pt-20 sm:pt-24'
          : 'pt-14 sm:pt-16'
      }`}>
        {phase === 'intro' && (
          <IntroModal onBegin={() => {
            resetProgress();
            setPhase('wonder');
          }} />
        )}

        {phase === 'wonder' && (
          <WonderPhase
            muted={muted}
            onNext={() => {
              setCompletedPhases(p => ({ ...p, wonder: true }));
              setPhase('story');
            }}
          />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            onSlideChange={handleSlideChange}
            onDone={() => {
              setCompletedPhases(p => ({ ...p, story: true }));
              setStorySlideInfo(null);
              setPhase('simulate');
            }}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            muted={muted}
            onNext={() => {
              setCompletedPhases(p => ({ ...p, simulate: true }));
              setPhase('practice-worlds');
            }}
          />
        )}

        {phase === 'practice-worlds' && !done && (
          <PracticeWorldSelect
            worldResults={worldResults}
            onPlay={i => {
              setActiveWorld(i);
              setPhase('practice-quiz');
            }}
            onGoReflect={() => setPhase('reflect')}
          />
        )}

        {phase === 'practice-quiz' && (
          <PracticeQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={n => setXp(x => x + n)}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            muted={muted}
            onComplete={() => setDone(true)}
          />
        )}

        {done && (
          <CelebrationScreen
            xp={xp}
            stars={totalStars}
            onRestart={reset}
          />
        )}
      </main>
    </div>
  );
}
