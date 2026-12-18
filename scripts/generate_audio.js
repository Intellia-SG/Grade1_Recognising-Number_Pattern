import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function loadEnvLocal() {
  const envPath = path.join(rootDir, '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return env;
}

const envLocal = loadEnvLocal();
const API_KEY = process.env.VITE_ELEVENLABS_API_KEY || envLocal.VITE_ELEVENLABS_API_KEY || '';
const VOICE_ID = process.env.VITE_ELEVENLABS_VOICE_ID || envLocal.VITE_ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

const VOICE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true }
};

// Paragraphs & Questions ONLY (never titles or headings)
const phrases = [
  // Wonder
  { text: "Hello, little explorer! Welcome to the Magic Number Garden!", style: "encouragement" },
  { text: "Look! These magical flowers have numbers on them. But something interesting is happening. The numbers are appearing again and again in a special order!", style: "statement" },
  { text: "Can you discover the secret?", style: "question" },
  { text: "Look carefully! What number do you think comes next?", style: "question" },

  // Story Slides 1-8 (Paragraphs ONLY)
  { text: "Look around! House doors, pairs of shoes, and beats in a song all follow patterns. A number pattern is a list of numbers that follows a secret rule every time!", style: "statement" },
  { text: "The simplest pattern counts up or down by 1! When we add 1 each step, numbers grow: 1, 2, 3, 4, 5. When we subtract 1, they shrink: 10, 9, 8, 7, 6!", style: "emphasis" },
  { text: "Have you ever counted pairs of shoes or socks? Instead of counting every single number, you can hop by 2s! Start at 2 and add 2 each time: 2, 4, 6, 8, 10!", style: "statement" },
  { text: "What if you start at 1 and still add 2 each time? You get a brand-new +2 pattern: 1, 3, 5, 7, 9! Even with a different start, the +2 jump rule stays the same!", style: "emphasis" },
  { text: "Each hand has 5 fingers! When we count by 5s, every step adds 5: 5, 10, 15, 20, 25, 30! Notice how the last digit always goes 5, 0, 5, 0!", style: "celebration" },
  { text: "Bundles of 10 blocks make counting super fast! Adding 10 makes the tens digit go up by 1 while the ones digit stays the same: 10, 20, 30, 40, or 14, 24, 34, 44!", style: "emphasis" },
  { text: "Not all patterns grow bigger! Some number patterns repeat the same group over and over, like clapping a rhythm: 1, 2, 1, 2, 1, 2 or 3, 5, 7, 3, 5, 7!", style: "statement" },
  { text: "Awesome job! You've learned +1, -1, +2, +5, +10, and repeating number patterns. Now step into the lab to hop across number lines, build trains, and crack secret codes!", style: "celebration" },

  // Simulate Stations A, B, C (9 Tasks + Feedback)
  { text: "Look carefully! Which numbers are repeating?", style: "question" },
  { text: "Tap the flower row that shows a repeating number pattern!", style: "encouragement" },
  { text: "Drag each number pair to match the repeating butterfly pattern!", style: "encouragement" },
  { text: "Yes! Numbers 1 and 2 repeat over and over!", style: "celebration" },
  { text: "Not quite! Look closely at the first two butterflies.", style: "encouragement" },
  { text: "Spot on! Row 1 is the repeating pattern!", style: "celebration" },
  { text: "Try another row! Look for numbers that repeat.", style: "encouragement" },
  { text: "Wonderful! You matched all three butterfly patterns!", style: "celebration" },

  { text: "Observe the moving train carriages and select the repeating pattern!", style: "encouragement" },
  { text: "One carriage has the wrong number! Tap the wrong carriage and replace it!", style: "question" },
  { text: "Drag the next two number carriages onto the train!", style: "encouragement" },
  { text: "Amazing! All three trains are rolling smoothly!", style: "celebration" },
  { text: "Look closely at the first two carriages!", style: "encouragement" },
  { text: "Check what two numbers repeat on this train!", style: "encouragement" },

  { text: "Drag the missing number stone into the broken bridge!", style: "encouragement" },
  { text: "Which two numbers repeat in this bridge pattern?", style: "question" },
  { text: "Choose any two different numbers from 1 to 10 and build your own magic bridge!", style: "celebration" },
  { text: "Amazing! You fixed all three magic bridges!", style: "celebration" },
  { text: "That stone wobbles! Look closely at the repeating pair.", style: "encouragement" },
  { text: "Awesome! You discovered all three secret patterns!", style: "celebration" },
  { text: "Look at the first two stones to find the repeating pair.", style: "encouragement" },
  { text: "Make sure your two numbers take turns all the way across!", style: "encouragement" },
  { text: "Bravo! You built your very own magic number bridge!", style: "celebration" },
  { text: "Correct! Great pattern spotting!", style: "celebration" },
  { text: "Not quite!", style: "encouragement" },

  // Reflect
  { text: "What did you learn about number patterns? Explain it to Robo with an example!", style: "thinking" },
  { text: "Outstanding reflection! Lesson complete!", style: "celebration" }
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 42);
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  const audioDir = path.join(rootDir, 'public', 'assets', 'audio');
  fs.mkdirSync(audioDir, { recursive: true });

  const existingFiles = fs.readdirSync(audioDir).filter(f => f.endsWith('.mp3'));
  const audioMap = {};

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const slug = slugify(text);
    const matchedExisting = existingFiles.find(f => f.startsWith(`audio_${slug}_`));
    const fileName = matchedExisting || `audio_${slug}_${i}.mp3`;
    const filePath = path.join(audioDir, fileName);
    const publicPath = `/assets/audio/${fileName}`;

    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 500) {
      console.log(`[reuse] ${fileName}`);
      audioMap[text] = publicPath;
      continue;
    }

    const voice_settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    console.log(`[gen ${i + 1}/${phrases.length}] (${style}) ${fileName}`);

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`Failed (${res.status}): ${errText}`);
      continue;
    }

    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(filePath, buf);
    audioMap[text] = publicPath;

    await sleep(500);
  }

  const mapOut = `// Auto-generated by scripts/generate_audio.js — maps exact narration text to pre-generated .mp3 assets\nexport const audioMap = ${JSON.stringify(audioMap, null, 2)};\nexport default audioMap;\n`;
  fs.writeFileSync(path.join(rootDir, 'src', 'utils', 'audioMap.js'), mapOut, 'utf8');
  console.log(`Done! Wrote ${Object.keys(audioMap).length} entries to src/utils/audioMap.js`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
