import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { ChatReply, Correction } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import { createRecognizer, micErrorMessage, recognitionSupported, speak } from '../lib/speech';
import { PageHead, Spinner } from '../components/ui';
import { Waveform } from '../components/Charts';

type Msg = { id: number; role: 'user' | 'assistant'; text: string; correction?: Correction; engine?: string };

function CorrectionCard({ c }: { c: Correction }) {
  const { tx } = useI18n();
  if (!c || (!c.changed && !c.errors?.length)) return null;
  return (
    <div className="mt-2 rounded-xl border border-warn/25 bg-warn/5 p-3 text-xs">
      <div className="mb-1 font-bold text-warn">✏️ {tx('Tuzatish', 'Correction')}</div>
      <div><mark className="right">{c.corrected}</mark></div>
      {c.errors.map((e, i) => (
        <div key={i} className="mt-1.5 text-muted">
          <mark className="wrong">{e.wrong}</mark> → <b className="text-good">{e.right}</b>
          <div className="mt-0.5 text-[11px]">{e.explain_uz}</div>
        </div>
      ))}
    </div>
  );
}

export default function Chat() {
  const { user } = useAuth();
  const { t, tx, lang } = useI18n();
  const { push } = useToast();
  const nav = useNavigate();

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [recording, setRecording] = useState(false);
  const [partial, setPartial] = useState('');
  const [aiOn, setAiOn] = useState(false);
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);

  const idRef = useRef(1);
  const msgsRef = useRef<Msg[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recRef = useRef<ReturnType<typeof createRecognizer> | null>(null);

  useEffect(() => { msgsRef.current = msgs; }, [msgs]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);
  useEffect(() => {
    api.aiStatus().then(s => { setAiOn(s.configured); setUsage(s.usage); }).catch(() => {});
    return () => { recRef.current?.stop(); };
  }, []);

  async function send(raw?: string) {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    const um: Msg = { id: idRef.current++, role: 'user', text };
    setMsgs(prev => [...prev, um]);
    setInput('');
    setBusy(true);
    try {
      const res: ChatReply = await api.chat({
        message: text,
        history: msgsRef.current.slice(-12).map(m => ({ role: m.role, text: m.text })),
        level: user?.level
      });
      setMsgs(prev => [...prev, { id: idRef.current++, role: 'assistant', text: res.reply, correction: res.correction, engine: res.engine }]);
      if (res.usage) setUsage({ used: res.usage.used, limit: res.usage.limit });
      if (res.aiError) {
        push(res.aiError === 'no_key'
          ? tx('AI kaliti ulanmagan — offline ustoz javob berdi. Sozlamalarda bepul kalit kiriting.', 'AI key not connected — the offline tutor answered. Add a free key in Settings.')
          : tx('Gemini javob bermadi — offline ustoz javob berdi.', 'Gemini did not respond — the offline tutor answered.'), 'info');
      }
      if (autoSpeak) speak(res.reply, { rate: 0.95 });
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setBusy(false);
    }
  }

  function startMic() {
    if (!recognitionSupported()) { push(t('micUnsupported'), 'info'); return; }
    const rec = createRecognizer({
      lang: 'en-US',
      interim: true,
      onPartial: setPartial,
      onFinal: (text) => { recRef.current = null; setRecording(false); setPartial(''); send(text); },
      onError: (code) => {
        recRef.current = null; setRecording(false); setPartial('');
        if (code !== 'aborted') push(micErrorMessage(code, lang === 'uz'), 'error');
      },
      onEnd: () => { recRef.current = null; setRecording(false); }
    });
    recRef.current = rec;
    setRecording(true);
    rec.start();
  }

  function stopMic() {
    try { recRef.current?.stop(); } catch { /* ignore */ }
    recRef.current = null;
    setRecording(false);
    setPartial('');
  }

  const ideas = [
    { icon: '👋', text: 'Hello! My name is ... and I am learning English.' },
    { icon: '📐', text: 'Explain the difference between "I did" and "I have done".' },
    { icon: '🌐', text: 'Translate: "Men ertaga maktabga boraman".' },
    { icon: '🗣️', text: 'Let us have a conversation about food.' },
    { icon: '✏️', text: 'Correct my sentence: "He go to school yesterday".' }
  ];

  return (
    <>
      <PageHead
        title={t('chat')}
        sub={tx('Kundalik suhbat, grammatika savollari, tarjima va xatolarni tuzatish — hammasi bitta chatda.', 'Everyday conversation, grammar questions, translation and corrections — all in one chat.')}
        right={
          <>
            <span className={'chip ' + (aiOn ? 'border-good/30 text-good' : 'border-warn/30 text-warn')}>
              <span className={'h-2 w-2 rounded-full ' + (aiOn ? 'bg-good' : 'bg-warn')} />
              {aiOn ? 'Gemini' : t('aiOff')}
            </span>
            {usage && <span className="chip">AI {usage.used}/{usage.limit}</span>}
            <button className="btn btn-sm" onClick={() => setMsgs([])}>🆕 {t('newChat')}</button>
          </>
        }
      />

      {!aiOn && (
        <div className="card mb-4 flex flex-wrap items-center gap-3 border-warn/30 bg-warn/5 p-3 text-xs">
          <span>⚡ {tx('AI hozir offline ustoz rejimida. To‘liq AI suhbat uchun bepul kalit ulang.', 'AI is in offline tutor mode. Connect a free key for full AI chat.')}</span>
          <button className="btn btn-sm border-brand/40 bg-brand/15" onClick={() => nav('/settings')}>🔑 {tx('Kalit ulash', 'Connect key')}</button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <section className="card flex min-h-[62vh] flex-col overflow-hidden p-0">
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 chat-scroll">
            {msgs.length === 0 && (
              <div className="mx-auto max-w-lg py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-3xl shadow-glow">💬</div>
                <h3 className="mt-4 font-bold">{tx('Nimadan boshlaymiz?', 'Where shall we start?')}</h3>
                <p className="mt-1 text-xs text-muted">{tx('Savol bering, tarjima so‘rang yoki shunchaki suhbatlashing.', 'Ask a question, request a translation, or just chat.')}</p>
                <div className="mt-4 space-y-2 text-left">
                  {ideas.map(i => (
                    <button key={i.text} className="w-full rounded-xl border border-line/10 px-3 py-2 text-left text-xs transition hover:border-brand/40 hover:bg-brand/5" onClick={() => send(i.text)}>
                      <span className="mr-2">{i.icon}</span>{i.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {msgs.map(m => (
              <div key={m.id} className={'flex ' + (m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={'max-w-[88%] animate-fadeUp rounded-2xl px-4 py-3 text-sm ' + (m.role === 'user' ? 'bg-gradient-to-br from-brand to-brand2 text-white' : 'border border-line/10 bg-white/5')}>
                  <div className="whitespace-pre-wrap">{m.text}</div>
                  {m.correction && <CorrectionCard c={m.correction} />}
                  {m.role === 'assistant' && (
                    <button className="mt-2 text-[10px] font-semibold text-brand hover:underline" onClick={() => speak(m.text, { rate: 0.95 })}>🔊 {t('listen')}</button>
                  )}
                </div>
              </div>
            ))}

            {busy && (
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
                className={'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ' + (recording ? 'bg-bad text-white' : 'bg-gradient-to-br from-brand to-brand2 text-white')}
                onClick={recording ? stopMic : startMic}
                title={recording ? t('stopRecording') : t('record')}
              >
                {recording ? '■' : '🎤'}
              </button>
              <textarea
                className="input max-h-32 min-h-[44px] flex-1 resize-y py-2.5"
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={tx('Xabar yozing...', 'Type a message...')}
              />
              <button className="btn-primary h-11 px-4" onClick={() => send()} disabled={!input.trim() || busy}>
                {busy ? <Spinner /> : t('send')}
              </button>
            </div>
            {partial && <div className="mt-1 text-xs text-brand">{partial}</div>}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-2 text-sm font-bold">⚙️ {tx('Suhbat sozlamalari', 'Chat settings')}</h3>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-line/10 px-3 py-2 text-xs">
              <span>{t('autoSpeak')}</span>
              <input type="checkbox" checked={autoSpeak} onChange={e => setAutoSpeak(e.target.checked)} />
            </label>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              {tx('Javoblar Gemini tabiiy ovozida o‘qiladi; kalit bo‘lmasa yoki ovoz ishlamasa — brauzer ovozi. Mikrofon Chrome/Edge da ishlaydi.', 'Replies are read in the natural Gemini voice; without a key or if audio fails, the browser voice is used. The microphone works in Chrome/Edge.')}
            </p>
          </div>

          <div className="card p-4 text-xs text-muted">
            <h3 className="mb-2 text-sm font-bold text-ink">💡 {tx('Ustoz bilan qanday gaplashish', 'How to talk to the tutor')}</h3>
            <ul className="list-inside list-disc space-y-1.5 leading-relaxed">
              <li>{tx('Qisqa gaplar bilan boshlang.', 'Start with short sentences.')}</li>
              <li>{tx('Xato qilishdan qo‘rqmay gapiring.', 'Do not be afraid of mistakes.')}</li>
              <li>{tx('“Why?” deb so‘rang — u tushuntiradi.', 'Ask “why?” — it will explain.')}</li>
              <li>{tx('Tarjima uchun: Translate: "gap".', 'For translation: Translate: "sentence".')}</li>
            </ul>
          </div>

          {!aiOn && (
            <div className="card border-warn/30 bg-warn/5 p-4 text-xs text-muted">
              <b className="text-warn">⚠️ {t('aiOff')}</b>
              <p className="mt-1 leading-relaxed">
                {tx('Offline ustoz tanish mavzularda javob beradi va grammatikani tuzatadi. To‘liq suhbat uchun serverga Gemini kaliti qo‘shiladi.', 'The offline tutor answers on familiar topics and fixes grammar. Add a Gemini key to the server for full chat.')}
              </p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
