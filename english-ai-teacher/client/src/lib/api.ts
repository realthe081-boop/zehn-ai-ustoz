import type {
  AiStatus, AiTestResult, ChatReply, Correction, DashboardData, HomeworkResult,
  Lesson, LessonMeta, ListeningExercise, ProgressData, PronScore, User, Challenge
} from './types';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'eat_token';
const GEMINI_KEY = 'eat_gemini_key';

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getToken(): string {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
}

// Optional personal key: stored only in this browser and sent to this app's
// backend per request. The server never persists or logs it.
export function getGeminiKey(): string {
  try { return localStorage.getItem(GEMINI_KEY) || ''; } catch { return ''; }
}

export function setGeminiKey(key: string | null) {
  try {
    if (key) localStorage.setItem(GEMINI_KEY, key);
    else localStorage.removeItem(GEMINI_KEY);
  } catch { /* ignore */ }
}

interface ReqOpts {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, opts: ReqOpts = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (opts.auth !== false && token) headers.Authorization = `Bearer ${token}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  const personalKey = getGeminiKey();
  if (personalKey) headers['X-Gemini-Key'] = personalKey;

  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: opts.method || (opts.body !== undefined ? 'POST' : 'GET'),
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
    });
  } catch {
    throw new ApiError(0, 'network', 'Serverga ulanib bo\'lmadi. Internetni va API manzilini tekshiring.');
  }

  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* raw */ }

  if (!res.ok) {
    const d = (data || {}) as { error?: string; message?: string; message_uz?: string };
    if (res.status === 401) {
      window.dispatchEvent(new Event('eat:unauthorized'));
    }
    throw new ApiError(res.status, d.error || `http_${res.status}`, d.message || `HTTP ${res.status}`);
  }
  return data as T;
}

export interface AuthResponse { token: string; user: User }

export const api = {
  config: () => request<{ name: string; levels: string[]; ai: { configured: boolean }; limits: { aiPerHour: number } }>('/api/config', { auth: false }),
  health: () => request<{ ok: boolean; gemini: boolean }>('/api/health', { auth: false }),

  register: (body: { name: string; email: string; password: string; level: string }) =>
    request<AuthResponse>('/api/auth/register', { body, auth: false }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { body, auth: false }),
  me: () => request<{ user: User }>('/api/auth/me'),
  updateProfile: (body: Partial<{ name: string; level: string; nativeLang: string; theme: string; voiceUri: string; rate: number }>) =>
    request<{ user: User }>('/api/auth/profile', { method: 'PATCH', body }),

  dashboard: () => request<DashboardData>('/api/dashboard'),
  progress: () => request<ProgressData>('/api/progress'),
  activity: (body: { kind: string; ref?: string; score?: number; xp?: number; meta?: Record<string, unknown> }) =>
    request<{ ok: boolean; xp: number; streak: number }>('/api/activity', { body }),

  lessons: () => request<{ levels: string[]; lessons: LessonMeta[] }>('/api/lessons', { auth: false }),
  lesson: (id: string) => request<{ lesson: Lesson }>(`/api/lessons/${encodeURIComponent(id)}`, { auth: false }),
  completeLesson: (id: string, score: number) =>
    request<{ ok: boolean; xp: number; streak: number }>(`/api/lessons/${encodeURIComponent(id)}/complete`, { body: { score } }),

  homework: (level: string) => request<{ level: string; tasks: Record<string, import('./types').HomeworkTask[]> }>(`/api/homework?level=${encodeURIComponent(level)}`),
  checkHomework: (body: {
    type: string; prompt: string; expected?: string; target?: string;
    answer: string; options?: string[]; explain_uz?: string; minWords?: number;
  }) => request<HomeworkResult>('/api/homework/check', { body }),

  chat: (body: { message: string; history: { role: string; text: string }[]; level?: string }) =>
    request<ChatReply>('/api/tutor/chat', { body }),
  correct: (body: { text: string; level?: string }) => request<Correction>('/api/tutor/correct', { body }),

  scorePronunciation: (body: { target: string; heard: string }) =>
    request<PronScore>('/api/pronunciation/score', { body }),

  listeningGenerate: (body: { level: string }) =>
    request<{ exercise: ListeningExercise; source: string; model?: string | null }>('/api/listening/generate', { body }),
  listeningCheck: (body: { answers: { answer: string; expected: string; explain_uz?: string }[] }) =>
    request<{ score: number; correct: number; total: number; results: { index: number; given: string; expected: string; correct: boolean; explain_uz: string }[]; xp: number }>('/api/listening/check', { body }),

  challenges: () => request<{ day: string; challenges: Challenge[]; doneCount: number; totalXp: number }>('/api/challenges'),
  completeChallenge: (key: string) =>
    request<{ ok: boolean; alreadyDone: boolean; xpGained: number; xp: number; streak: number }>('/api/challenges/complete', { body: { key } }),

  vocab: () => request<{ words: { word: string; translation: string; created_at: string }[] }>('/api/vocab'),
  addVocab: (body: { word: string; translation?: string }) =>
    request<{ ok: boolean; added: boolean; total: number }>('/api/vocab', { body }),

  aiStatus: () => request<AiStatus>('/api/ai/status', { auth: false }),
  aiTest: (prompt?: string) => request<AiTestResult>('/api/ai/test', { body: { prompt } }),
  aiModels: (refresh = false) => request<{ configured: boolean; count: number; models: string[]; status: AiStatus }>(`/api/ai/models${refresh ? '?refresh=1' : ''}`),
  tts: (text: string, voice?: string) =>
    request<{ audio: string; mimeType: string; model: string }>('/api/tts', { body: { text, voice } })
};
