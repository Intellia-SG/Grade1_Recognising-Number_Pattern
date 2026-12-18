/* =========================================================================
   AUDIO ENGINE (ElevenLabs "Alice" pipeline architecture)
   Voice: Alice (Clear, Engaging Educator) — Voice ID: Xb7hH8MSUJpSbSDYk0k2
   Model: eleven_multilingual_v2
   ========================================================================= */
import { audioMap } from './utils/audioMap.js';

export const VOICE_ID = import.meta.env?.VITE_ELEVENLABS_VOICE_ID || "Xb7hH8MSUJpSbSDYk0k2";
const ELEVENLABS_API_KEY = import.meta.env?.VITE_ELEVENLABS_API_KEY || "";
const ELEVENLABS_MODEL = "eleven_multilingual_v2";

export const STYLE_SETTINGS = {
  celebration: {
    stability: 0.12,
    similarity_boost: 0.45,
    style: 0.75,
    use_speaker_boost: true,
    rate: 1.06,
    pitch: 1.2
  },
  encouragement: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.65,
    use_speaker_boost: true,
    rate: 1.0,
    pitch: 1.1
  },
  question: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.55,
    use_speaker_boost: true,
    rate: 0.98,
    pitch: 1.08
  },
  emphasis: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.60,
    use_speaker_boost: true,
    rate: 0.95,
    pitch: 1.05
  },
  thinking: {
    stability: 0.24,
    similarity_boost: 0.60,
    style: 0.35,
    use_speaker_boost: true,
    rate: 0.90,
    pitch: 0.95
  },
  statement: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.50,
    use_speaker_boost: true,
    rate: 1.0,
    pitch: 1.0
  },
  instruction: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.50,
    use_speaker_boost: true,
    rate: 1.0,
    pitch: 1.0
  }
};

export let audioMuted = false;
let ttsVoice = null;
let currentAudioElement = null;
const dynamicUrlCache = new Map();
let currentQueue = 0;

function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find(v => /female|alice|zira|samantha|victoria|google us english/i.test(v.name)) ||
    voices.find(v => v.lang && v.lang.startsWith('en')) ||
    voices[0]
  );
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    ttsVoice = pickVoice();
  };
  ttsVoice = pickVoice();
}

export function setMuted(m) {
  audioMuted = m;
  if (m) stopNarration();
}

export async function getAudioUrl(text, style = 'statement') {
  if (!text) return null;

  // 1. Exact match in pre-generated static audioMap
  if (audioMap && audioMap[text]) {
    return audioMap[text];
  }

  // 2. Dynamic in-memory cache
  const cacheKey = `${style}::${text}`;
  if (dynamicUrlCache.has(cacheKey)) {
    return dynamicUrlCache.get(cacheKey);
  }

  // 3. Dynamic ElevenLabs fallback
  if (!ELEVENLABS_API_KEY) return null;

  const cfg = STYLE_SETTINGS[style] || STYLE_SETTINGS.statement;
  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL,
        voice_settings: {
          stability: cfg.stability,
          similarity_boost: cfg.similarity_boost,
          style: cfg.style,
          use_speaker_boost: cfg.use_speaker_boost
        }
      })
    });

    if (!res.ok) return null;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    dynamicUrlCache.set(cacheKey, url);
    return url;
  } catch (e) {
    return null;
  }
}

function fallbackSpeech(seg, myQueue) {
  return new Promise((resolve) => {
    if (audioMuted || myQueue !== currentQueue || typeof window === 'undefined' || !('speechSynthesis' in window) || !seg.text) {
      return resolve();
    }
    const cfg = STYLE_SETTINGS[seg.style] || STYLE_SETTINGS.statement;
    const utter = new SpeechSynthesisUtterance(seg.text);
    if (ttsVoice) utter.voice = ttsVoice;
    utter.rate = cfg.rate;
    utter.pitch = cfg.pitch;
    utter.volume = 1;
    utter.onend = resolve;
    utter.onerror = resolve;
    window.speechSynthesis.speak(utter);
  });
}

export function speakSegment(seg, preloadedUrl = null, myQueue = currentQueue) {
  return new Promise(async (resolve) => {
    if (audioMuted || myQueue !== currentQueue || !seg || !seg.text) return resolve();

    const url = preloadedUrl || seg.file || (await getAudioUrl(seg.text, seg.style));
    if (audioMuted || myQueue !== currentQueue) return resolve();

    if (url) {
      try {
        if (currentAudioElement) {
          currentAudioElement.pause();
          currentAudioElement = null;
        }
        const audio = new Audio(url);
        currentAudioElement = audio;
        audio.onended = () => {
          if (currentAudioElement === audio) currentAudioElement = null;
          resolve();
        };
        audio.onerror = () => {
          if (currentAudioElement === audio) currentAudioElement = null;
          if (myQueue !== currentQueue || audioMuted) return resolve();
          fallbackSpeech(seg, myQueue).then(resolve);
        };
        await audio.play();
        if (myQueue !== currentQueue || audioMuted) {
          audio.pause();
          if (currentAudioElement === audio) currentAudioElement = null;
          return resolve();
        }
        return;
      } catch (e) {
        if (myQueue !== currentQueue || audioMuted) return resolve();
      }
    }

    fallbackSpeech(seg, myQueue).then(resolve);
  });
}

export async function narrate(segments, autoplay = true) {
  if (!autoplay || audioMuted) return;
  stopNarration();
  const myQueue = currentQueue;
  const segList = Array.isArray(segments) ? segments : [segments];

  // Yield a micro-tick so React StrictMode immediate mount->cleanup->remount cancels stale queue before audio starts
  await Promise.resolve();
  if (myQueue !== currentQueue || audioMuted) return;

  let nextPromise = segList.length > 0 ? getAudioUrl(segList[0].text, segList[0].style) : null;

  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue || audioMuted) return;
    const seg = segList[i];
    const url = nextPromise ? await nextPromise : null;
    if (myQueue !== currentQueue || audioMuted) return;

    // Preload next segment eagerly while playing current
    if (i + 1 < segList.length) {
      nextPromise = getAudioUrl(segList[i + 1].text, segList[i + 1].style);
    } else {
      nextPromise = null;
    }

    await speakSegment(seg, url, myQueue);
  }
}

export function stopNarration() {
  currentQueue++;
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement.currentTime = 0;
    currentAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export const say = text => ({ text, style: 'statement' });
export const ask = text => ({ text, style: 'question' });
export const cheer = text => ({ text, style: 'celebration' });
export const emphasize = text => ({ text, style: 'emphasis' });
export const think = text => ({ text, style: 'thinking' });
export const celebrate = text => ({ text, style: 'celebration' });
export const instruct = text => ({ text, style: 'encouragement' });
