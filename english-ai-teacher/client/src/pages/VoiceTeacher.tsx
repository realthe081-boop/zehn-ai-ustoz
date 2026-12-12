import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type { ChatReply, Correction } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import {
  createRecognizer, englishVoices, loadVoices, micErrorMessage, micPermission,
  recognitionSupported, speak, stopSpeak, ttsSupported
} from '../lib/speech';
import type { Recognizer } from '../lib/speech';
import { PageHead, Spinner } from '../components/ui';
import { Waveform } from '../components/Charts';

type Msg = { id: number; role: 'user' | 'assistant'; text: string; correction?: Correction; engine?: string; model?: string | null };
type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

function CorrectionBlock({ c }: { c: Correction }) {
  const { tx } = useI18n();
  if (!c || (!c.changed && !c.errors?.length)) return null;
  return (
    <div className="mt-2 rounded-xl border border-warn/25 bg-warn/5 p-3 text-xs">
      <div className="mb-1 font-bold text-warn">✏️ {tx('Tuzatish', 'Correction')}</div>
      <div className="text-ink"><mark className="right">{c.corrected}</mark></div>
      {c.errors.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {c.errors.map((e, i) => (
            <li key={i} className="text-muted">
              <mark className="wrong">{e.wrong}</mark> → <span className="font-semibold text-good">{e.right}</span>
              {e.explain_uz && <div className="mt-0.5 text-[11px] leading-relaxed">{e.explain_uz}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function VoiceTeacher() {
  const { user, setUser } = useAuth();
  const { t, tx, lang } = useI18n();
  const { push } = useToast();

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [partial, setPartial] = useState('');
  const [state, setState] = useState<VoiceState>('idle');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [autoListen, setAutoListen] = useState(false);
  const [slow, setSlow] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState(user?.voiceUri || '');
  const [aiOn, setAiOn] = useState(false);
  const [micState, setMicState] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [sessionSec, setSessionSec] = useState(0);
  const [busySend, setBusySend] = useState(false);

  const idRef = useRef(1);
  const msgsRef = useRef<Msg[]>([]);
  const stateRef = useRef<VoiceState>('idle');
  const recRef = useRef<Recognizer | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const sessionRef = useRef(0);
  const voiceUriRef = useRef(voiceUri);

  useEffect(() => { msgsRef.current = msgs; }, [msgs]);
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { voiceUriRef.current = voiceUri; }, [voiceUri]);

  useEffect(() => {
    api.aiStatus().then(s => setAiOn(s.configured)).catch(() => setAiOn(false));
    loadVoices().then(v => setVoices(englishVoices(v)));
    micPermission().then(setMicState);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, partial, state]);

  // session time
  useEffect(() => {
    if (state !== 'listening' && state !== 'speaking') return;
    const timer = window.setInterval(() => {
      sessionRef.current += 1;
      setSessionSec(sessionRef.current);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state]);

  useEffect(() => () => {
    stopSpeak();
    try { recRef.current?.stop(); } catch { /* ignore */ }
    if (sessionRef.current >= 10) {
      api.activity({ kind: 'voice', meta: { seconds: sessionRef.current } }).catch(() => {});
    }
  }, []);

  const speakReply = useCallback((text: string) => {
    if (!ttsSupported || !autoSpeak) { setState('idle'); return; }
    setState('speaking');
    speak(text, {
      rate: slow ? 0.78 : 1,
      voiceURI: voiceUriRef.current || undefined,
      onEnd: () => {
        setState('idle');
        if (autoListen) window.setTimeout(() => startListen(), 500);
      }
    });
  }, [autoSpeak, autoListen, slow]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busySend) return;
    stopSpeak();
    try { recRef.current?.stop(); } catch { /* ignore */ }
    recRef.current = null;
    setPartial('');
    setBusySend(true);
    const userMsg: Msg = { id: idRef.current++, role: 'user', text };
    setMsgs(prev => [...prev, userMsg]);
    setInput('');
    setState('thinking');

    try {
      const history = msgsRef.current.slice(-12).map(m => ({ role: m.role, text: m.text }));
      const res: ChatReply = await api.chat({ message: text, history, level: user?.level });
      const aiMsg: Msg = {
        id: idRef.current++, role: 'assistant', text: res.reply,
        correction: res.correction, engine: res.engine, model: res.model
      };
      setMsgs(prev => [...prev, aiMsg]);
      if (res.aiError) {
        push(tx('AI vaqtincha javob bermadi — offline ustoz javob berdi.', 'AI did not respond — the offline tutor answered.'), 'info');
      }
      setBusySend(false);
      speakReply(res.reply);
    } catch (e) {
      setState('idle');
      setBusySend(false);
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    }
  }, [busySend, push, speakReply, tx, user?.level]);

  const startListen = useCallback(() => {
    if (stateRef.current === 'thinking') return;
    if (!recognitionSupported()) {
      push(tx('Bu brauzer nutqni tanimaydi. Chrome/Edge ishlatib ko‘ring yoki matn yozing.', 'This browser cannot recognise speech. Use Chrome/Edge or type.'), 'info');
      return;
    }
    stopSpeak();
    let finalized = false;
    const rec = createRecognizer({
      lang: 'en-US',
      continuous: false,
      interim: true,
      onPartial: setPartial,
      onFinal: (text) => {
        finalized = true;
        setPartial('');
        recRef.current = null;
        send(text);
      },
      onError: (code) => {
        recRef.current = null;
        setState('idle');
        setPartial('');
        if (code !== 'aborted') {
          push(micErrorMessage(code, lang === 'uz'), 'error');
          micPermission().then(setMicState);
        }
      },
      onEnd: () => {
        recRef.current = null;
        if (!finalized && stateRef.current === 'listening') setState('idle');
      }
    });
    recRef.current = rec;
    setState('listening');
    rec.start();
  }, [lang, push, send, tx]);

  function stopListen() {
    try { recRef.current?.stop(); } catch { /* ignore */ }
    recRef.current = null;
    setPartial('');
    if (stateRef.current === 'listening') setState('idle');
  }

  function interrupt() {
    stopSpeak();
    setState('idle');
  }

  function onMic() {
    if (state === 'listening') return stopListen();
    if (state === 'speaking') return interrupt();
    if (state === 'thinking') return;
    startListen();
  }

  function resetChat() {
    stopSpeak();
    stopListen();
    setMsgs([]);
    setSessionSec(0);
    sessionRef.current = 0;
    setState('idle');
  }

  async function changeVoice(uri: string) {
    setVoiceUri(uri);
    try {
      const r = await api.updateProfile({ voiceUri: uri });
      setUser(r.user);
    } catch { /* keep local */ }
  }

  async function toggleSlow() {
    const next = !slow;
    setSlow(next);
    try {
      const r = await api.updateProfile({ rate: next ? 0.78 : 1 });
      setUser(r.user);
    } catch { /* ignore */ }
  }

  const speeds = useMemo(() => [0.7, 0.85, 1, 1.15], []);
  const quick = useMemo(() => [
    'Hello! How are you?',
    'Can we talk about my weekend?',
    'I want to practise the past tense.',
    'Please correct my mistakes.'
  ], []);

  const mmss = `${String(Math.floor(sessionSec / 60)).padStart(2, '0')}:${String(sessionSec % 60).padStart(2, '0')}`;
  const stateLabel = state === 'listening'
    ? t('recording')
    : state === 'thinking'
      ? t('thinking')
      : state === 'speaking'
        ? tx('Ustoz gapiryapti...', 'Teacher is speaking...')
        : tx('Mikrofonni bosing va gapiring', 'Tap the mic and speak');

  return (
    <>
      <PageHead
        title={t('voice')}
        sub={tx(
          'AI ustoz bilan inglizcha gaplashib mashq qiling. U xatolaringizni muloyim tuzatadi va keyingi savol beradi.',
          'Practise English with an AI teacher. It corrects your mistakes gently and keeps the conversation going.'
        )}
        right={
          <>
            <span className={'chip ' + (aiOn ? 'border-good/30 text-good' : 'border-warn/30 text-warn')}>
              <span className={'h-2 w-2 rounded-full ' + (aiOn ? 'bg-good' : 'bg-warn')} />
              {aiOn ? 'Gemini AI' : t('aiOff')}
            </span>
            <span className="chip">⏱ {mmss}</span>
            <button className="btn btn-sm" onClick={resetChat}>🆕 {t('newChat')}</button>
          </>
        }
      />

      {!aiOn && (
        <div className="card mb-4 border-warn/30 bg-warn/5 p-4 text-sm">
          <b>⚠️ {tx('Gemini kaliti serverda sozlanmagan', 'Gemini key is not configured on the server')}</b>
          <p className="mt-1 text-xs text-muted">
            {tx(
              'Suhbat offline ustoz bilan davom etadi: u tanish mavzularda javob beradi va grammatikani tuzatadi. To‘liq AI suhbat uchun serverdagi .env fayliga GEMINI_API_KEY qo‘shing.',
              'The conversation continues with the offline tutor: it answers on familiar topics and fixes grammar. For full AI chat, add GEMINI_API_KEY to the server .env.'
            )}
          </p>
        </div>
      )}

      {micState === 'denied' && (
        <div className="card mb-4 border-bad/30 bg-bad/5 p-4 text-sm">
          <b>🎤 {t('micDenied')}</b>
          <ol className="mt-2 list-inside list-decimal text-xs text-muted">
            <li>{tx('Manzil satridagi 🔒 belgisini bosing.', 'Click the 🔒 icon in the address bar.')}</li>
            <li>{tx('“Mikrofon” bo‘limini “Ruxsat berish” ga o‘zgartiring.', 'Set Microphone to “Allow”.')}</li>
            <li>{tx('Sahifani yangilang.', 'Reload the page.')}</li>
          </ol>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="card flex min-h-[62vh] flex-col overflow-hidden p-0">
          <div className="border-b border-line/10 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand2 text-white">E</span>
              Emma · {tx('Ingliz tili ustozi', 'English teacher')}
              <span className="ml-auto text-[11px] font-normal text-muted">{user?.level}</span>
            </div>
          </div>

          <div className="chat-scroll flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
            {msgs.length === 0 && !partial && (
              <div className="mx-auto max-w-md text-center">
                <div className={'orb mx-auto flex h-24 w-24 items-center justify-center text-4xl ' + (state === 'idle' ? 'quiet' : '')}>🎙️</div>
                <p className="mt-5 text-sm text-muted">
                  {tx(
                    'Boshlash uchun mikrofonni bosing yoki quyidagi tayyor gaplardan birini tanlang.',
                    'Tap the mic to start, or pick one of the ready-made phrases below.'
                  )}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {quick.map(q => (
                    <button key={q} className="btn btn-sm" onClick={() => send(q)}>{q}</button>
                  ))}
                </div>
              </div>
            )}

            {msgs.map(m => (
              <div key={m.id} className={'flex ' + (m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={'max-w-[86%] animate-fadeUp rounded-2xl px-4 py-3 text-sm ' + (m.role === 'user' ? 'bg-gradient-to-br from-brand to-brand2 text-white' : 'border border-line/10 bg-white/5 text-ink')}>
                  {m.text}
                  {m.correction && <CorrectionBlock c={m.correction} />}
                  {m.role === 'assistant' && (
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-muted">
                      <span>{m.engine === 'gemini' ? `Gemini${m.model ? ' · ' + m.model : ''}` : t('aiOff')}</span>
                      {ttsSupported && (
                        <button
                          className="font-semibold text-brand hover:underline"
                          onClick={() => { stopSpeak(); speak(m.text, { rate: slow ? 0.78 : 1, voiceURI: voiceUri || undefined }); }}
                        >
                          🔁 {t('listen')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(partial || state === 'listening') && (
              <div className="flex justify-end">
                <div className="max-w-[86%] rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm">
                  {partial || '…'} <span className="text-brand">●</span>
                </div>
              </div>
            )}

            {state === 'thinking' && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-line/10 bg-white/5 px-4 py-3 text-sm text-muted">
                  <Waveform active bars={4} /> {t('thinking')}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-line/10 p-3">
            <div className="flex items-end gap-2">
              <button
                onClick={onMic}
                disabled={state === 'thinking'}
                className={
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl transition ' +
                  (state === 'listening'
                    ? 'bg-bad text-white shadow-lg shadow-bad/30'
                    : 'bg-gradient-to-br from-brand to-brand2 text-white shadow-glow hover:brightness-110')
                }
                aria-label={state === 'listening' ? t('stopRecording') : t('record')}
                title={stateLabel}
              >
                {state === 'listening' ? '■' : state === 'speaking' ? '⏹' : '🎤'}
              </button>
              <textarea
                className="input max-h-32 min-h-[46px] flex-1 resize-y py-2.5"
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
                }}
                placeholder={tx('Yozib yuboring yoki mikrofon bilan gapiring...', 'Type a message or speak with the mic...')}
              />
              <button className="btn-primary h-12 px-4" onClick={() => send(input)} disabled={!input.trim() || busySend}>
                {busySend ? <Spinner /> : '➤'}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
              <span className="flex items-center gap-2">
                {state === 'speaking' && <Waveform active />}
                {stateLabel}
              </span>
              {state === 'speaking' && (
                <button className="btn btn-sm" onClick={interrupt}>⏹ {t('interrupt')}</button>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold">🎛 {t('voiceSettings')}</h3>
              <button className="btn btn-sm" onClick={() => speak('Hello! I am your English teacher. Let us practise together.', { rate: slow ? 0.78 : 1, voiceURI: voiceUri || undefined })}>
                🔊 {t('testVoice')}
              </button>
            </div>
            <label className="label" htmlFor="voice">{t('teacherVoice')}</label>
            <select
              id="voice"
              className="input py-2.5"
              value={voiceUri}
              onChange={e => changeVoice(e.target.value)}
            >
              <option value="">{tx('Avtomatik (eng yaxshi ingliz ovozi)', 'Automatic (best English voice)')}</option>
              {voices.map(v => (
                <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
              ))}
            </select>
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted">{t('rate')}</span>
                <span className="font-semibold">{slow ? '0.78×' : '1×'}</span>
              </div>
              <div className="flex gap-1">
                {speeds.map(r => (
                  <button
                    key={r}
                    className={'btn btn-sm flex-1 ' + ((r < 0.9 && slow) || (r >= 0.9 && !slow) ? 'border-brand/40 bg-brand/15' : '')}
                    onClick={() => {
                      if (r < 0.9) { if (!slow) toggleSlow(); }
                      else { if (slow) toggleSlow(); }
                    }}
                  >
                    {r}×
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted">
                {tx('Yangi boshlovchilar uchun sekinroq rejimni tanlang.', 'Choose slower speed for beginners.')}
              </p>
            </div>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-line/10 px-3 py-2 text-xs">
                <span>{t('autoSpeak')}</span>
                <input type="checkbox" checked={autoSpeak} onChange={e => { if (!e.target.checked) stopSpeak(); setAutoSpeak(e.target.checked); }} />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-line/10 px-3 py-2 text-xs">
                <span>{tx('Javobdan keyin mikrofonni yoqish', 'Auto-listen after reply')}</span>
                <input type="checkbox" checked={autoListen} onChange={e => setAutoListen(e.target.checked)} />
              </label>
            </div>
          </div>

          <div className="card p-4 text-xs text-muted">
            <h3 className="mb-2 text-sm font-bold text-ink">💡 {tx('Foydali maslahat', 'Tip')}</h3>
            <p className="leading-relaxed">
              {tx(
                'Ovozli suhbat uchun Chrome yoki Edge va internet kerak. Mikrofon HTTP emas, HTTPS manzilda yaxshiroq ishlaydi.',
                'Voice conversation works best in Chrome or Edge with internet. The microphone requires a secure (HTTPS) address.'
              )}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="chip">STT: {recognitionSupported() ? '✓' : '—'}</span>
              <span className="chip">TTS: {ttsSupported ? '✓' : '—'}</span>
              <span className="chip">{voices.length} {tx('ovoz', 'voices')}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
