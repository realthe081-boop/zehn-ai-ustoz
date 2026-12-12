/* Browser speech: TTS (Gemini natural voice via our backend, falling back to
   the browser voice) + speech recognition (Chrome/Edge and Safari).
   Everything degrades to typing. */

import { api } from './api';

type AnyRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function recognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise(resolve => {
    if (!ttsSupported) return resolve([]);
    const now = speechSynthesis.getVoices();
    if (now.length) return resolve(now);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(speechSynthesis.getVoices());
    };
    speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
    window.setTimeout(finish, 1200);
  });
}

export function englishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter(v => /^en[-_]/i.test(v.lang)).sort((a, b) => Number(b.default) - Number(a.default));
}

export function speechText(text: string): string {
  return String(text || '')
    .replace(/\([^)]*[\u0400-\u04FF\u00C0-\u024F][^)]*\)/g, ' ') // drop parenthetical non-English hints
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeakOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
  voiceURI?: string;
  /** 'auto' uses the natural Gemini voice when a key is configured. */
  engine?: 'auto' | 'browser';
  geminiVoice?: string;
  onStart?: () => void;
  onEnd?: () => void;
}

export const GEMINI_VOICES: { id: string; label: string }[] = [
  { id: 'Kore', label: 'Kore — iliq ayol ovozi' },
  { id: 'Aoede', label: 'Aoede — yumshoq ayol ovozi' },
  { id: 'Zephyr', label: 'Zephyr — yorqin ayol ovozi' },
  { id: 'Puck', label: 'Puck — quvnoq erkak ovozi' },
  { id: 'Charon', label: 'Charon — chuqur erkak ovozi' }
];

const GEMINI_VOICE_KEY = 'eat_gemini_voice';

export function getGeminiVoice(): string {
  try {
    const v = localStorage.getItem(GEMINI_VOICE_KEY) || '';
    return GEMINI_VOICES.some(x => x.id === v) ? v : 'Kore';
  } catch { return 'Kore'; }
}

export function setGeminiVoice(voice: string) {
  try {
    if (GEMINI_VOICES.some(x => x.id === voice)) localStorage.setItem(GEMINI_VOICE_KEY, voice);
  } catch { /* ignore */ }
}

let currentAudio: HTMLAudioElement | null = null;

function stopAudio() {
  if (!currentAudio) return;
  try { currentAudio.pause(); } catch { /* ignore */ }
  currentAudio = null;
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function pcmToWav(bytes: Uint8Array<ArrayBuffer>, sampleRate: number, channels = 1, bits = 16): Blob {
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const write = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i));
  };
  const blockAlign = channels * (bits / 8);
  write(0, 'RIFF');
  v.setUint32(4, 36 + bytes.length, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * blockAlign, true);
  v.setUint16(32, blockAlign, true);
  v.setUint16(34, bits, true);
  write(36, 'data');
  v.setUint32(40, bytes.length, true);
  return new Blob([header, bytes], { type: 'audio/wav' });
}

async function speakGemini(text: string, opts: SpeakOptions): Promise<boolean> {
  try {
    const voice = opts.geminiVoice || getGeminiVoice();
    const out = await api.tts(text, voice);
    if (!out?.audio) return false;
    const mime = String(out.mimeType || '').toLowerCase();
    let blob: Blob;
    if (mime.includes('wav')) {
      blob = new Blob([base64ToBytes(out.audio)], { type: 'audio/wav' });
    } else {
      const rate = Number((mime.match(/rate=(\d+)/) || [])[1] || 24000);
      blob = pcmToWav(base64ToBytes(out.audio), rate);
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;
    audio.playbackRate = Math.min(2, Math.max(0.5, opts.rate ?? 1));
    await new Promise<void>((resolve, reject) => {
      audio.onplaying = () => opts.onStart?.();
      audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
      audio.onerror = () => { URL.revokeObjectURL(url); reject(new Error('audio_error')); };
      audio.play().catch(reject);
    });
    if (currentAudio === audio) currentAudio = null;
    opts.onEnd?.();
    return true;
  } catch {
    return false;
  }
}

export function stopSpeak() {
  stopAudio();
  if (!ttsSupported) return;
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

export function isSpeaking(): boolean {
  return (ttsSupported && speechSynthesis.speaking) || Boolean(currentAudio);
}

export async function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  const clean = speechText(text);
  if (!clean) { opts.onEnd?.(); return; }
  stopSpeak();

  // Natural Gemini voice first (short/medium replies); long passages stay on
  // the browser voice to avoid slow multi-kilobyte TTS requests.
  if (opts.engine !== 'browser' && clean.length <= 1200) {
    const ok = await speakGemini(clean, opts);
    if (ok) return;
  }

  if (!ttsSupported) { opts.onEnd?.(); return; }
  const voices = await loadVoices();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = opts.lang || 'en-US';
  utter.rate = opts.rate ?? 0.95;
  utter.pitch = opts.pitch ?? 1;
  if (opts.voiceURI) {
    const v = voices.find(x => x.voiceURI === opts.voiceURI);
    if (v) { utter.voice = v; utter.lang = v.lang; }
  }
  utter.onstart = () => opts.onStart?.();
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onEnd?.();
  speechSynthesis.speak(utter);
}

export interface Recognizer {
  supported: boolean;
  start: () => void;
  stop: () => void;
}

export function createRecognizer(opts: {
  lang?: string;
  continuous?: boolean;
  interim?: boolean;
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (code: string) => void;
  onEnd?: () => void;
}): Recognizer {
  const w = window as any;
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    return { supported: false, start: () => opts.onError?.('unsupported'), stop: () => {} };
  }
  const rec: AnyRec = new Rec();
  rec.lang = opts.lang || 'en-US';
  rec.continuous = Boolean(opts.continuous);
  rec.interimResults = opts.interim !== false;
  rec.maxAlternatives = 1;

  let finalText = '';
  rec.onresult = (e: any) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += (finalText ? ' ' : '') + r[0].transcript.trim();
      else interim += r[0].transcript;
    }
    if (interim) opts.onPartial?.(interim);
    if (finalText) opts.onFinal?.(finalText);
  };
  rec.onerror = (e: any) => opts.onError?.(e?.error || 'recognition_error');
  rec.onend = () => opts.onEnd?.();

  return {
    supported: true,
    start: () => {
      finalText = '';
      try { rec.start(); } catch { /* already started */ }
    },
    stop: () => {
      try { rec.stop(); } catch { /* ignore */ }
    }
  };
}

export async function micPermission(): Promise<'granted' | 'denied' | 'prompt' | 'unknown'> {
  const nav = navigator as any;
  if (!nav.permissions?.query) return 'unknown';
  try {
    const st = await nav.permissions.query({ name: 'microphone' as PermissionName });
    return st.state;
  } catch {
    return 'unknown';
  }
}

export function micErrorMessage(code: string, uz: boolean): string {
  const map: Record<string, [string, string]> = {
    'not-allowed': ['Mikrofon ruxsati berilmagan. Manzil yonidagi 🔒 → Mikrofon → Ruxsat bering.', 'Microphone blocked. Open the 🔒 icon → Microphone → Allow.'],
    'service-not-allowed': ['Mikrofon ruxsati berilmagan. Brauzer sozlamasidan ruxsat bering.', 'Microphone blocked by the browser settings.'],
    'audio-capture': ['Mikrofon topilmadi. Qurilmada mikrofon borligini tekshiring.', 'No microphone found. Check your device.'],
    'no-speech': ['Ovoz eshitilmadi. Yana balandroq gapiring.', 'No speech detected. Try again, a little louder.'],
    'network': ['Nutq xizmatiga internet kerak. Ulanishni tekshiring.', 'Speech recognition needs internet. Check your connection.'],
    'aborted': ['', ''],
    'unsupported': ['Bu brauzer nutqni tanimaydi. Chrome/Edge ishlatib ko\'ring yoki matn yozing.', 'This browser cannot recognise speech. Use Chrome/Edge or type.'],
    'recognition_error': ['Nutqni tanib bo\'lmadi. Qayta urinib ko\'ring.', 'Could not recognise speech. Please try again.']
  };
  const pair = map[code] || ['Ovozda xatolik: ' + code, 'Speech error: ' + code];
  return uz ? pair[0] : pair[1];
}
