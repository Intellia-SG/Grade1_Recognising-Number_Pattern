import { say, ask, cheer, emphasize, think, instruct } from '../audio.js';

/* =========================================================================
   NARRATION SCRIPTS (1:1 parity with on-screen paragraph text & questions)
   Policy: ONLY paragraph text and questions — NEVER titles or headings.
   ========================================================================= */

export function wonderNarration() {
  return [
    instruct("Hello, little explorer! Welcome to the Magic Number Garden!"),
    say("Look! These magical flowers have numbers on them. But something interesting is happening. The numbers are appearing again and again in a special order!"),
    ask("Can you discover the secret?"),
    ask("Look carefully! What number do you think comes next?")
  ];
}

// Story Phase: narrates ONLY the paragraph text (slide.body) for each slide
const STORY_NARRATIONS = [
  [
    say("Look around! House doors, pairs of shoes, and beats in a song all follow patterns. A number pattern is a list of numbers that follows a secret rule every time!")
  ],
  [
    emphasize("The simplest pattern counts up or down by 1! When we add 1 each step, numbers grow: 1, 2, 3, 4, 5. When we subtract 1, they shrink: 10, 9, 8, 7, 6!")
  ],
  [
    say("Have you ever counted pairs of shoes or socks? Instead of counting every single number, you can hop by 2s! Start at 2 and add 2 each time: 2, 4, 6, 8, 10!")
  ],
  [
    emphasize("What if you start at 1 and still add 2 each time? You get a brand-new +2 pattern: 1, 3, 5, 7, 9! Even with a different start, the +2 jump rule stays the same!")
  ],
  [
    cheer("Each hand has 5 fingers! When we count by 5s, every step adds 5: 5, 10, 15, 20, 25, 30! Notice how the last digit always goes 5, 0, 5, 0!")
  ],
  [
    emphasize("Bundles of 10 blocks make counting super fast! Adding 10 makes the tens digit go up by 1 while the ones digit stays the same: 10, 20, 30, 40, or 14, 24, 34, 44!")
  ],
  [
    say("Not all patterns grow bigger! Some number patterns repeat the same group over and over, like clapping a rhythm: 1, 2, 1, 2, 1, 2 or 3, 5, 7, 3, 5, 7!")
  ],
  [
    cheer("Awesome job! You've learned +1, -1, +2, +5, +10, and repeating number patterns. Now step into the lab to hop across number lines, build trains, and crack secret codes!")
  ]
];

export function getStoryNarration(slideIdx) {
  return STORY_NARRATIONS[slideIdx] || [];
}

const SIMULATE_NARRATIONS = {
  1: [
    ask("Look carefully! Which numbers are repeating?"),
    instruct("Tap the flower row that shows a repeating number pattern!"),
    instruct("Drag each number pair to match the repeating butterfly pattern!")
  ],
  2: [
    instruct("Observe the moving train carriages and select the repeating pattern!"),
    ask("One carriage has the wrong number! Tap the wrong carriage and replace it!"),
    instruct("Drag the next two number carriages onto the train!")
  ],
  3: [
    instruct("Drag the missing number stone into the broken bridge!"),
    ask("Which two numbers repeat in this bridge pattern?"),
    cheer("Choose any two different numbers from 1 to 10 and build your own magic bridge!")
  ]
};

export function simulateTaskNarration(station, taskIdx) {
  const list = SIMULATE_NARRATIONS[station] || [];
  return list[taskIdx] ? [list[taskIdx]] : [];
}

export function reflectQuestionNarration() {
  return [
    think("What did you learn about number patterns? Explain it to Robo with an example!")
  ];
}
