/* Server-only Gemini client. The API key never leaves this process. */

import { AsyncLocalStorage } from 'node:async_hooks';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

// Used only if model discovery is unreachable. Discovery (ListModels) is the
// primary source so we never depend on a model name that may have been retired.
const LAST_RESORT_MODELS = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash'
];

// Text chat only: skip image, audio/TTS, transcription, embeddings and
// research/agent models that ListModels also reports.
const NON_CHAT_MODEL = /embedding|aqa|imagen|veo|tts|native-audio|image|transcribe|lyria|computer-use|robotics|deep-research|antigravity|omni|nano-banana|gemma/;

// Gemini prebuilt voices (same names across TTS models).
export const TTS_VOICES = new Set([
  'Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir', 'Leda', 'Orus', 'Aoede',
  'Callirrhoe', 'Autonoe', 'Enceladus', 'Iapetus', 'Umbriel', 'Algieba',
  'Despina', 'Erinome', 'Algenib', 'Rasalgethi', 'Laomedeia', 'Achernar',
  'Alnilam', 'Schedar', 'Gacrux', 'Pulcherrima', 'Achird', 'Zubenelgenubi',
  'Vindemiatrix', 'Sadachbia', 'Sadaltager', 'Sulafat'
]);

// Used only if TTS discovery is unreachable.
const TTS_FALLBACK_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-2.5-flash-preview-tts'
];

// Newest flash TTS first: ~3s and returns WAV. Preview models can take 10-40s.
function ttsRank(name) {
  const n = name.toLowerCase();
  if (!/tts/.test(n)) return 0;
  const version = parseFloat((n.match(/^gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
  let score = (version || 2) * 10;
  if (/-flash-tts/.test(n)) score += 4;
  else if (/-flash-lite-tts/.test(n)) score += 3;
  else score += 2;
  if (/preview/.test(n)) score -= 6;
  return score;
}

// Optional per-request key (user's own key entered in Settings). It lives only
// for the duration of that request and is never stored or logged.
const keyContext = new AsyncLocalStorage();
const discoveryByKey = new Map();
const ttsCache = new Map();
let lastUsedModel = '';

export function runWithGeminiKey(apiKey, fn) {
  return keyContext.run(apiKey, fn);
}

export function geminiConfigured() {
  return Boolean(key());
}

function key() {
  const scoped = keyContext.getStore();
  if (scoped) return String(scoped).trim();
  return (process.env.GEMINI_API_KEY || '').trim();
}

function trimDiscoveryCache() {
  while (discoveryByKey.size > 30) {
    const oldest = discoveryByKey.keys().next().value;
    discoveryByKey.delete(oldest);
  }
}

async function fetchJson(url, options = {}, timeoutMs = 25000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* keep raw */ }
    if (!res.ok) {
      const msg = data?.error?.message || text.slice(0, 300) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') {
      const err = new Error('Gemini request timed out');
      err.code = 'timeout';
      throw err;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Higher is better. flash-lite answers in ~0.5s while the newest flash / pro
// models can spend 20-30s thinking or return 503 under load — unacceptable for
// a chat tutor, so the fast family is preferred at similar versions.
function rankModel(name) {
  const n = name.toLowerCase();
  if (!/^gemini-/.test(n) || !/(flash|pro)/.test(n)) return 0;
  const version = parseFloat((n.match(/^gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
  const base = (version || 3.2) * 20; // rolling aliases (gemini-flash-latest) rank near 3.2
  let tier = 5;
  if (/-flash-lite/.test(n)) tier = 60;
  else if (/-flash/.test(n)) tier = 50;
  else if (/-pro/.test(n)) tier = 10;
  let score = base + tier;
  if (/latest$/.test(n)) score += 3;
  if (/preview|exp|customtools/.test(n)) score -= 40;
  return score;
}

export async function listModels(force = false) {
  const currentKey = key();
  if (!currentKey) return [];
  const cached = discoveryByKey.get(currentKey);
  if (!force && cached?.models.length && Date.now() - cached.at < 10 * 60 * 1000) {
    return cached.models;
  }
  try {
    const data = await fetchJson(`${API_BASE}/models?key=${encodeURIComponent(currentKey)}&pageSize=100`);
    const all = (data?.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => String(m.name || '').replace(/^models\//, ''))
      .filter(Boolean);
    const models = all
      .filter(n => /^gemini-/.test(n) && !NON_CHAT_MODEL.test(n))
      .sort((a, b) => rankModel(b) - rankModel(a));
    const tts = all
      .filter(n => /^gemini-/.test(n) && /tts/.test(n))
      .sort((a, b) => ttsRank(b) - ttsRank(a));
    discoveryByKey.set(currentKey, { at: Date.now(), models, tts, error: '', status: 0 });
    trimDiscoveryCache();
    return models;
  } catch (e) {
    discoveryByKey.set(currentKey, { at: Date.now(), models: [], tts: [], error: e.message || 'model discovery failed', status: e.status || 0 });
    trimDiscoveryCache();
    return [];
  }
}

export async function listTtsModels(force = false) {
  const currentKey = key();
  if (!currentKey) return [];
  const cached = discoveryByKey.get(currentKey);
  if (!force && cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.tts || [];
  await listModels(force);
  return discoveryByKey.get(currentKey)?.tts || [];
}

async function modelCandidates() {
  const out = [];
  const envModel = (process.env.GEMINI_MODEL || '').trim();
  if (envModel) out.push(envModel);
  const found = await listModels();
  for (const m of found) if (!out.includes(m)) out.push(m);
  for (const m of LAST_RESORT_MODELS) if (!out.includes(m)) out.push(m);
  return out.slice(0, 6);
}

function mapRole(role) {
  if (role === 'assistant' || role === 'model' || role === 'ai') return 'model';
  return 'user';
}

export async function geminiText({ system = '', messages = [], temperature = 0.7, maxTokens = 1200, timeoutMs = 25000 } = {}) {
  if (!geminiConfigured()) {
    const err = new Error('GEMINI_API_KEY is not configured on the server');
    err.code = 'no_key';
    throw err;
  }
  const contents = messages
    .filter(m => m && m.text)
    .map(m => ({ role: mapRole(m.role), parts: [{ text: String(m.text) }] }));
  if (!contents.length) contents.push({ role: 'user', parts: [{ text: 'Hello!' }] });

  const body = {
    contents,
    generationConfig: { temperature, maxOutputTokens: maxTokens }
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };

  const candidates = await modelCandidates();
  let lastErr = null;
  for (const model of candidates) {
    try {
      const data = await fetchJson(
        `${API_BASE}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key())}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
        timeoutMs
      );
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.map(p => p?.text || '').join('').trim();
      if (!text) {
        const blocked = data?.promptFeedback?.blockReason;
        const err = new Error(blocked ? `Response blocked: ${blocked}` : 'Empty response from Gemini');
        err.code = 'empty';
        throw err;
      }
      lastUsedModel = model;
      return { text, model };
    } catch (e) {
      lastErr = e;
      // Retired models (404), per-model quota (429), unsupported parameters
      // (400), thinking models that returned no text, and timeouts are all
      // model-specific — try the next candidate. Auth errors (401/403) stop.
      if (e.status === 404 || e.status === 429 || e.status === 400) continue;
      if (e.code === 'timeout' || e.code === 'empty') continue;
      throw e;
    }
  }
  const err = new Error(lastErr?.message || 'No available Gemini model answered');
  err.code = lastErr?.code || 'unavailable';
  throw err;
}

function trimTtsCache() {
  while (ttsCache.size > 40) {
    const oldest = ttsCache.keys().next().value;
    ttsCache.delete(oldest);
  }
}

// Natural speech via Gemini TTS. Returns base64 audio plus its MIME type; the
// browser plays WAV directly and wraps raw PCM (audio/L16) into WAV.
export async function geminiTts({ text, voiceName = 'Kore', timeoutMs = 30000 } = {}) {
  if (!geminiConfigured()) {
    const err = new Error('GEMINI_API_KEY is not configured on the server');
    err.code = 'no_key';
    throw err;
  }
  const cleanText = String(text || '').trim().slice(0, 2000);
  if (!cleanText) {
    const err = new Error('Empty text');
    err.code = 'empty';
    throw err;
  }
  const voice = TTS_VOICES.has(voiceName) ? voiceName : 'Kore';
  const cacheKey = `${voice}|${cleanText}`;
  const hit = ttsCache.get(cacheKey);
  if (hit) return { ...hit, cached: true };

  const found = await listTtsModels();
  const candidates = [];
  for (const m of [...found, ...TTS_FALLBACK_MODELS]) if (!candidates.includes(m)) candidates.push(m);

  const body = {
    contents: [{ role: 'user', parts: [{ text: cleanText }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
    }
  };

  let lastErr = null;
  for (const model of candidates.slice(0, 4)) {
    try {
      const data = await fetchJson(
        `${API_BASE}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key())}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
        timeoutMs
      );
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const withAudio = parts.find(p => p?.inlineData?.data);
      if (!withAudio) {
        const err = new Error('Gemini returned no audio');
        err.code = 'empty';
        throw err;
      }
      const result = {
        audio: withAudio.inlineData.data,
        mimeType: withAudio.inlineData.mimeType || 'audio/wav',
        model
      };
      ttsCache.set(cacheKey, result);
      trimTtsCache();
      return result;
    } catch (e) {
      lastErr = e;
      if (e.status === 404 || e.status === 429 || e.status === 400) continue;
      if (e.code === 'timeout' || e.code === 'empty') continue;
      throw e;
    }
  }
  const err = new Error(lastErr?.message || 'No available TTS model answered');
  err.code = lastErr?.code || 'unavailable';
  throw err;
}

function stripFences(text) {
  return String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

export async function geminiJson({ system = '', messages = [], temperature = 0.5, maxTokens = 1600, timeoutMs = 25000 } = {}) {
  const { text, model } = await geminiText({
    system: `${system}\n\nReturn ONLY valid JSON. No markdown fences, no commentary.`,
    messages,
    temperature,
    maxTokens,
    timeoutMs
  });
  const raw = stripFences(text);
  try {
    return { data: JSON.parse(raw), model, raw };
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return { data: JSON.parse(raw.slice(start, end + 1)), model, raw }; } catch { /* fall through */ }
    }
    const err = new Error('Gemini returned text that was not valid JSON');
    err.code = 'bad_json';
    err.raw = raw.slice(0, 500);
    throw err;
  }
}

export function aiStatus() {
  const currentKey = key();
  const cached = currentKey ? discoveryByKey.get(currentKey) : null;
  const envModel = (process.env.GEMINI_MODEL || '').trim();
  return {
    configured: Boolean(currentKey),
    source: currentKey ? (keyContext.getStore() ? 'request' : 'server') : null,
    envModel: envModel || null,
    discovered: (cached?.models || []).slice(0, 8),
    discoveryError: cached?.error || null,
    discoveryStatus: cached?.status || 0,
    lastUsedModel: lastUsedModel || null
  };
}
