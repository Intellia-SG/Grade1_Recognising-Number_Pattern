import React, { useState, useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { narrate, stopNarration } from '../audio.js';
import { getStoryNarration } from '../utils/narration.js';

export const STORY_SLIDES = [
  {
    id: 1,
    title: "Patterns Are Everywhere!",
    audioKey: "story_1",
    image: "/assets/images/slide1.png",
    body: "Look around! House doors, pairs of shoes, and beats in a song all follow patterns. A number pattern is a list of numbers that follows a secret rule every time!",
    quote: "A number pattern follows the same rule every single time!",
    bubble: "Let's become pattern detectives and crack the number codes!"
  },
  {
    id: 2,
    title: "Counting On & Back by 1s (+1, -1)",
    audioKey: "story_2",
    image: "/assets/images/slide2.png",
    body: "The simplest pattern counts up or down by 1! When we add 1 each step, numbers grow: 1, 2, 3, 4, 5. When we subtract 1, they shrink: 10, 9, 8, 7, 6!",
    quote: "Rule: Add 1 (+1) going up, Subtract 1 (-1) going down!",
    bubble: "Just like climbing up or down a staircase one step at a time!"
  },
  {
    id: 3,
    title: "Hopping in Twos (+2)",
    audioKey: "story_3",
    image: "/assets/images/slide3.png",
    body: "Have you ever counted pairs of shoes or socks? Instead of counting every single number, you can hop by 2s! Start at 2 and add 2 each time: 2, 4, 6, 8, 10!",
    quote: "Skip counting by 2s: 2, 4, 6, 8, 10, 12!",
    bubble: "Hop over one number and land on the next — add 2 every jump!"
  },
  {
    id: 4,
    title: "Odd Numbers Hop in Twos Too!",
    audioKey: "story_4",
    image: "/assets/images/slide4.png",
    body: "What if you start at 1 and still add 2 each time? You get a brand-new +2 pattern: 1, 3, 5, 7, 9! Even with a different start, the +2 jump rule stays the same!",
    quote: "Same +2 rule, different start: 1, 3, 5, 7, 9!",
    bubble: "Always check BOTH the starting number AND the jump rule!"
  },
  {
    id: 5,
    title: "High-Five Counting in 5s (+5)",
    audioKey: "story_5",
    image: "/assets/images/slide5.png",
    body: "Each hand has 5 fingers! When we count by 5s, every step adds 5: 5, 10, 15, 20, 25, 30! Notice how the last digit always goes 5, 0, 5, 0!",
    quote: "Skip counting by 5s always ends in 5 or 0!",
    bubble: "5, 10, 15, 20 — high-five your way up the number line!"
  },
  {
    id: 6,
    title: "Super Jumps in Tens (+10)",
    audioKey: "story_6",
    image: "/assets/images/slide6.png",
    body: "Bundles of 10 blocks make counting super fast! Adding 10 makes the tens digit go up by 1 while the ones digit stays the same: 10, 20, 30, 40, or 14, 24, 34, 44!",
    quote: "Add 10 (+10): Only the tens digit goes up by 1!",
    bubble: "Look at 14, 24, 34, 44 — the 4 at the end never moves!"
  },
  {
    id: 7,
    title: "Repeating Patterns (AB & ABC)",
    audioKey: "story_7",
    image: "/assets/images/slide7.png",
    body: "Not all patterns grow bigger! Some number patterns repeat the same group over and over, like clapping a rhythm: 1, 2, 1, 2, 1, 2 or 3, 5, 7, 3, 5, 7!",
    quote: "Repeating patterns loop the exact same group again and again!",
    bubble: "Find the repeating group, then predict what comes next!"
  },
  {
    id: 8,
    title: "Step Into the Pattern Lab!",
    audioKey: "story_8",
    image: "/assets/images/slide8.png",
    body: "Awesome job! You've learned +1, -1, +2, +5, +10, and repeating number patterns. Now step into the lab to hop across number lines, build trains, and crack secret codes!",
    quote: "Ready to test your hands-on pattern skills?",
    bubble: "Click below to enter the interactive lab!"
  }
];

export function StoryPhase({ muted, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    if (onSlideChange) {
      onSlideChange(slideIdx + 1, STORY_SLIDES.length);
    }
  }, [slideIdx, onSlideChange]);

  useEffect(() => {
    narrate(getStoryNarration(slideIdx), !muted);
    return () => stopNarration();
  }, [slideIdx, muted]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx(i => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx(i => i - 1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2.5 sm:p-5 relative overflow-y-auto md:overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Story Card with Responsive Image & Typography */}
      <div className="w-full max-w-5xl md:max-h-[76vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-10 items-center fade-in-up z-20 my-auto overflow-y-auto md:overflow-hidden">
        {/* Left Column: Responsive Image Illustration */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 h-48 sm:h-72 md:h-[380px] lg:h-[430px] w-full bg-black/40 flex items-center justify-center shrink-0">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover rounded-3xl hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Right Column: Extra Large Typography & Callout Pills */}
        <div className="flex flex-col items-start text-left justify-center gap-3 sm:gap-4 overflow-y-auto max-h-full py-1">
          {/* Slide Title */}
          <h2 className="font-display font-900 text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-amber-400 leading-tight drop-shadow-md">
            {slide.title}
          </h2>

          {/* Body Narrative */}
          <p className="text-slate-100 text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed font-extrabold drop-shadow-sm">
            {slide.body}
          </p>

          {/* Pull-Quote Sparkle Pill */}
          <div className="w-full bg-[#1e0e45] border-2 border-amber-400/60 rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3.5 text-center text-amber-300 font-display font-900 text-sm sm:text-lg flex items-center justify-center gap-2 sm:gap-3 shadow-lg">
            <span className="shrink-0 text-lg sm:text-2xl">✨</span>
            <span className="leading-snug">"{slide.quote}"</span>
            <span className="shrink-0 text-lg sm:text-2xl">✨</span>
          </div>

          {/* Mascot Speech Bubble Pill */}
          <div className="flex items-center gap-3 sm:gap-4 w-full mt-1">
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-amber-400 flex items-center justify-center text-2xl sm:text-3xl shadow-lg shrink-0">
              🦁
            </div>
            <div className="bg-white text-[#0c031d] rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3.5 font-display font-900 text-sm sm:text-base md:text-lg shadow-xl flex-1 text-left leading-snug">
              {slide.bubble}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Row: Back, Dots, Next */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-2 mt-3 z-20 shrink-0">
        <button
          onClick={goPrev}
          disabled={slideIdx === 0}
          className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/30 text-white font-display font-900 text-sm sm:text-lg md:text-xl px-5 sm:px-8 md:px-10 py-2.5 sm:py-3.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-xl hover:scale-105"
        >
          ← Back
        </button>

        {/* Dots Indicator */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {STORY_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIdx(i)}
              aria-label={`Slide ${i + 1}`}
              className={`rounded-full transition-all cursor-pointer ${
                i === slideIdx
                  ? 'w-4 h-4 bg-amber-400 shadow-[0_0_18px_rgba(250,204,21,0.9)]'
                  : 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          className="btn-gold text-sm sm:text-lg md:text-xl px-5 sm:px-9 md:px-11 py-2.5 sm:py-3.5 font-900 flex items-center gap-2 shadow-[0_0_35px_rgba(250,204,21,0.85)] hover:scale-105"
        >
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
