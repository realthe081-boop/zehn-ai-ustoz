/* Browser speech: TTS (all modern browsers) + speech recognition (Chrome/Edge,
   and Safari on Apple devices). Everything degrades to typing. */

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
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeak() {
  if (!ttsSupported) return;
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

export function isSpeaking(): boolean {
  return ttsSupported && speechSynthesis.speaking;
}

export async function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  if (!ttsSupported) {
    opts.onEnd?.();
    return;
  }
  const clean = speechText(text);
  if (!clean) { opts.onEnd?.(); return; }
  stopSpeak();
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
