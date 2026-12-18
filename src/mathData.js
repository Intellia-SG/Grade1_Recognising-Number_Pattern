/* =========================================================================
   MATH DATA & PROCEDURAL QUESTION GENERATOR
   Procedurally generates Grade 1 Recognising Number Patterns questions
   ========================================================================= */

export const STUDENT_NAMES = [
  "Leo", "Emma", "Maya", "Oliver", "Sophia", "Jack", "Mia", "Lucas",
  "Ethan", "Chloe", "Noah", "Liam", "Ava", "Ella", "Mason", "James"
];

export const PRACTICE_WORLDS = [
  { id: 0, name: "Bunny Meadow", icon: "🐰", range: "Q1–10", difficulty: 1, theme: "hopping stones", mode: "ones" },
  { id: 1, name: "Sock & Shoe Shop", icon: "👟", range: "Q11–20", difficulty: 1, theme: "shoe pairs", mode: "twos_even" },
  { id: 2, name: "Odd Owl Forest", icon: "🦉", range: "Q21–30", difficulty: 2, theme: "branch perches", mode: "twos_odd_back" },
  { id: 3, name: "High-Five Island", icon: "🖐️", range: "Q31–40", difficulty: 2, theme: "palm shells", mode: "fives" },
  { id: 4, name: "Rocket Countdown", icon: "🚀", range: "Q41–50", difficulty: 2, theme: "launch pads", mode: "countdown" },
  { id: 5, name: "Ten-Block Tower", icon: "🧱", range: "Q51–60", difficulty: 3, theme: "ten-rods", mode: "tens" },
  { id: 6, name: "Music Beat Carnival", icon: "🥁", range: "Q61–70", difficulty: 3, theme: "drum beats", mode: "repeat" },
  { id: 7, name: "Missing Stone River", icon: "🪨", range: "Q71–80", difficulty: 3, theme: "river stones", mode: "middle" },
  { id: 8, name: "Secret Rule Vault", icon: "🔐", range: "Q81–90", difficulty: 4, theme: "number locks", mode: "find_rule" },
  { id: 9, name: "Pattern Castle", icon: "🏰", range: "Q91–100", difficulty: 4, theme: "castle tiles", mode: "mixed" }
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumberOptions(correct, step = 2) {
  const candidates = [
    correct + step,
    correct - step,
    correct + 1,
    correct - 1,
    correct + step * 2,
    correct + 10,
    correct - 10,
    correct + 5,
    correct - 5
  ];

  const distractors = [];
  for (const c of candidates) {
    if (c >= 0 && c <= 100 && c !== correct && !distractors.includes(c)) {
      distractors.push(c);
    }
    if (distractors.length >= 3) break;
  }

  let fallback = 1;
  while (distractors.length < 3) {
    const candidate = correct + fallback;
    if (candidate !== correct && !distractors.includes(candidate)) {
      distractors.push(candidate);
    }
    fallback++;
  }

  const raw = [correct, ...distractors.slice(0, 3)].map(String);
  const shuffled = shuffle(raw);
  return {
    options: shuffled,
    correctIndex: shuffled.indexOf(String(correct))
  };
}

function formatRuleLabel(step) {
  if (step > 0) return `Add ${step} (+${step})`;
  return `Subtract ${Math.abs(step)} (${step})`;
}

/**
 * Generate a procedural Grade 1 number pattern question for a given world
 */
export function makeQuestion(worldIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];
  const name = pick(STUDENT_NAMES);

  let mode = world.mode;
  if (mode === 'mixed') {
    mode = pick(['ones', 'twos_even', 'twos_odd_back', 'fives', 'countdown', 'tens', 'repeat', 'middle', 'find_rule', 'compare']);
  }

  if (mode === 'ones') {
    const forward = Math.random() < 0.65;
    const step = forward ? 1 : -1;
    const start = forward ? randInt(1, 20) : randInt(6, 20);
    const seq = [0, 1, 2, 3].map(i => start + i * step);
    const answer = start + 4 * step;
    const { options, correctIndex } = buildNumberOptions(answer, 1);

    return {
      world,
      name,
      prompt: `${name} sees ${world.theme}: ${seq.join(', ')}. What number comes next?`,
      correctIndex,
      options,
      ruleLabel: forward ? '+1 PATTERN' : '-1 PATTERN',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: forward ? '+1' : '-1',
        missingIndex: 4,
        mode: 'next',
        showRuleHint: true
      },
      explanation: `Each number ${forward ? 'adds 1' : 'subtracts 1'}: ${seq[3]} ${forward ? '+ 1' : '- 1'} = ${answer}.`
    };
  }

  if (mode === 'twos_even') {
    const start = pick([2, 4, 6, 8, 10]);
    const seq = [0, 1, 2, 3].map(i => start + i * 2);
    const answer = start + 8;
    const { options, correctIndex } = buildNumberOptions(answer, 2);

    return {
      world,
      name,
      prompt: `${name} counts ${world.theme} by 2s: ${seq.join(', ')}. Which number comes next?`,
      correctIndex,
      options,
      ruleLabel: '+2 PATTERN',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: '+2',
        missingIndex: 4,
        mode: 'next',
        showRuleHint: true
      },
      explanation: `Skip counting by 2s adds 2 each time: ${seq[3]} + 2 = ${answer}.`
    };
  }

  if (mode === 'twos_odd_back') {
    const isForward = Math.random() < 0.55;
    const step = isForward ? 2 : -2;
    const start = isForward ? pick([1, 3, 5, 7, 9]) : pick([12, 14, 16, 18, 20]);
    const seq = [0, 1, 2, 3].map(i => start + i * step);
    const answer = start + 4 * step;
    const { options, correctIndex } = buildNumberOptions(answer, 2);

    return {
      world,
      name,
      prompt: `${name} checks the ${world.theme}: ${seq.join(', ')}. What number comes next?`,
      correctIndex,
      options,
      ruleLabel: isForward ? '+2 ODD PATTERN' : '-2 BACKWARD',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: isForward ? '+2' : '-2',
        missingIndex: 4,
        mode: 'next',
        showRuleHint: false
      },
      explanation: `The rule is ${isForward ? 'add 2' : 'subtract 2'}: ${seq[3]} ${isForward ? '+ 2' : '- 2'} = ${answer}.`
    };
  }

  if (mode === 'fives') {
    const start = pick([5, 10, 15, 20, 25]);
    const seq = [0, 1, 2, 3].map(i => start + i * 5);
    const answer = start + 20;
    const { options, correctIndex } = buildNumberOptions(answer, 5);

    return {
      world,
      name,
      prompt: `${name} counts ${world.theme} in 5s: ${seq.join(', ')}. What number is next?`,
      correctIndex,
      options,
      ruleLabel: '+5 PATTERN',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: '+5',
        missingIndex: 4,
        mode: 'next',
        showRuleHint: false
      },
      explanation: `Each jump adds 5: ${seq[3]} + 5 = ${answer}.`
    };
  }

  if (mode === 'countdown') {
    const stepChoice = pick([-1, -2, -5]);
    const start = stepChoice === -1 ? randInt(10, 25) : stepChoice === -2 ? pick([14, 16, 18, 20, 24]) : pick([25, 30, 35, 40, 50]);
    const seq = [0, 1, 2, 3].map(i => start + i * stepChoice);
    const answer = start + 4 * stepChoice;
    const { options, correctIndex } = buildNumberOptions(answer, Math.abs(stepChoice));

    return {
      world,
      name,
      prompt: `${name} hears the ${world.theme} countdown: ${seq.join(', ')}. What number comes next?`,
      correctIndex,
      options,
      ruleLabel: 'COUNT BACK',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: `${stepChoice}`,
        missingIndex: 4,
        mode: 'next',
        showRuleHint: false
      },
      explanation: `The pattern counts back by ${Math.abs(stepChoice)}: ${seq[3]} - ${Math.abs(stepChoice)} = ${answer}.`
    };
  }

  if (mode === 'tens') {
    const forward = Math.random() < 0.7;
    const step = forward ? 10 : -10;
    const ones = Math.random() < 0.5 ? 0 : randInt(1, 9);
    const start = forward ? randInt(1, 4) * 10 + ones : randInt(5, 8) * 10 + ones;
    const seq = [0, 1, 2, 3].map(i => start + i * step);
    const answer = start + 4 * step;
    const { options, correctIndex } = buildNumberOptions(answer, 10);

    return {
      world,
      name,
      prompt: `${name} stacks ${world.theme}: ${seq.join(', ')}. Which number comes next?`,
      correctIndex,
      options,
      ruleLabel: forward ? '+10 TENS RULE' : '-10 TENS RULE',
      diagramData: {
        sequence: [...seq, '?'],
        stepLabel: forward ? '+10' : '-10',
        missingIndex: 4,
        mode: 'next',
        showRuleHint: false
      },
      explanation: `Adding or subtracting 10 changes the tens digit by 1: ${seq[3]} ${forward ? '+ 10' : '- 10'} = ${answer}.`
    };
  }

  if (mode === 'repeat') {
    const templates = [
      () => {
        const a = randInt(1, 5);
        let b = randInt(1, 8);
        while (b === a) b = randInt(1, 8);
        return { full: [a, b, a, b, a, b], chunk: `${a}, ${b}` };
      },
      () => {
        const a = randInt(1, 4);
        const b = a + 2;
        const c = b + 2;
        return { full: [a, b, c, a, b, c], chunk: `${a}, ${b}, ${c}` };
      }
    ];
    const tpl = pick(templates)();
    const askIdx = pick([4, 5]);
    const shown = tpl.full.slice(0, askIdx);
    const answer = tpl.full[askIdx];
    const { options, correctIndex } = buildNumberOptions(answer, 1);

    return {
      world,
      name,
      prompt: `${name} taps ${world.theme} in a repeating beat: ${shown.join(', ')}. What number comes next?`,
      correctIndex,
      options,
      ruleLabel: 'REPEATING PATTERN',
      diagramData: {
        sequence: [...shown, '?'],
        missingIndex: shown.length,
        mode: 'repeat'
      },
      explanation: `The numbers repeat in the group (${tpl.chunk}), so the next number is ${answer}.`
    };
  }

  if (mode === 'middle') {
    const step = pick([1, 2, 5, 10, -2, -5]);
    const start = step > 0
      ? (step === 10 ? randInt(1, 4) * 10 : randInt(1, 15))
      : (step === -5 ? pick([30, 35, 40, 45]) : pick([16, 18, 20, 22]));
    const full = [0, 1, 2, 3, 4].map(i => start + i * step);
    const missIdx = pick([1, 2, 3]);
    const answer = full[missIdx];
    const display = full.map((v, i) => (i === missIdx ? '?' : v));
    const { options, correctIndex } = buildNumberOptions(answer, Math.abs(step));

    return {
      world,
      name,
      prompt: `${name} found a missing number on the ${world.theme}! Find the missing number in: ${display.join(', ')}.`,
      correctIndex,
      options,
      ruleLabel: 'MISSING NUMBER',
      diagramData: {
        sequence: display,
        missingIndex: missIdx,
        mode: 'middle'
      },
      explanation: `The pattern rule is ${formatRuleLabel(step)}, so the missing number is ${answer}.`
    };
  }

  if (mode === 'compare') {
    const s1 = [2, 4, 6, 8];
    const s2 = [5, 10, 15, 20];
    const options = [
      "Pattern A (+2 each time)",
      "Pattern B (+5 each time)",
      "Both grow by the same amount",
      "Neither is a pattern"
    ];
    return {
      world,
      name,
      prompt: `${name} compares Pattern A (${s1.join(', ')}) and Pattern B (${s2.join(', ')}). Which pattern grows by bigger jumps?`,
      correctIndex: 1,
      options,
      ruleLabel: 'COMPARE PATTERNS',
      diagramData: {
        sequence: s1,
        sequence2: s2,
        mode: 'compare'
      },
      explanation: `Pattern B jumps by +5 each step, which is bigger than Pattern A's +2 jumps!`
    };
  }

  // Default: find_rule
  const step = pick([1, 2, 5, 10, -1, -2, -5]);
  const start = step > 0
    ? (step === 10 ? pick([10, 12, 20, 25]) : randInt(1, 15))
    : (step === -5 ? pick([25, 30, 40]) : pick([14, 16, 18, 20]));
  const seq = [0, 1, 2, 3].map(i => start + i * step);
  const correctLabel = formatRuleLabel(step);

  const allRulePool = [1, 2, 5, 10, -1, -2, -5, -10].map(formatRuleLabel);
  const distractors = shuffle(allRulePool.filter(r => r !== correctLabel)).slice(0, 3);
  const options = shuffle([correctLabel, ...distractors]);

  return {
    world,
    name,
    prompt: `${name} wants to unlock the ${world.theme}: ${seq.join(', ')}. What is the secret rule?`,
    correctIndex: options.indexOf(correctLabel),
    options,
    ruleLabel: 'FIND THE RULE',
    diagramData: {
      sequence: seq,
      mode: 'rule'
    },
    explanation: `From ${seq[0]} to ${seq[1]} to ${seq[2]}, the rule is ${correctLabel}!`
  };
}
