import { useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type { HomeworkResult, HomeworkTask } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import { createRecognizer, micErrorMessage, micPermission, recognitionSupported, speak } from '../lib/speech';
import type { Recognizer } from '../lib/speech';
import { Chip, PageHead, ScoreRing, Spinner } from '../components/ui';
import { Waveform } from '../components/Charts';

const TYPES = ['translate', 'fill', 'grammar', 'listening', 'speaking', 'pronunciation', 'writing'] as const;
type HType = typeof TYPES[number];

const TYPE_ICONS: Record<HType, string> = {
  translate: '🌐', fill: '✏️', grammar: '✅', listening: '🎧', speaking: '🗣️', pronunciation: '🎤', writing: '📝'
};

export default function Homework() {
  const { user } = useAuth();
  const { t, tx, lang } = useI18n();
  const { push } = useToast();

  const [level, setLevel] = useState<string>(user?.level || 'A2');
  const [type, setType] = useState<HType>('grammar');
  const [banks, setBanks] = useState<Record<string, HomeworkTask[]>>({});
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<HomeworkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [partial, setPartial] = useState('');
  const [micState, setMicState] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const recRef = useRef<Recognizer | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.homework(level)
      .then(r => { if (alive) { setBanks(r.tasks); setIdx(0); setAnswer(''); setResult(null); } })
      .catch(e => { if (alive) push(e instanceof ApiError ? e.message : 'Error', 'error'); })
      .finally(() => { if (alive) setLoading(false); });
    micPermission().then(setMicState);
    return () => { alive = false; };
  }, [level]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = banks[type] || [];
  const task = list[idx];

  useEffect(() => {
    setAnswer('');
    setResult(null);
    setPartial('');
  }, [type, idx]);

  useEffect(() => () => { recRef.current?.stop(); }, []);

  const needsMic = type === 'pronunciation' || type === 'speaking';

  function startMic() {
    if (!recognitionSupported()) {
      push(t('micUnsupported'), 'info');
      return;
    }
    const rec = createRecognizer({
      lang: 'en-US',
      continuous: false,
      interim: true,
      onPartial: setPartial,
      onFinal: (text) => {
        recRef.current = null;
        setRecording(false);
        setPartial('');
        setAnswer(text);
      },
      onError: (code) => {
        recRef.current = null;
        setRecording(false);
        setPartial('');
        if (code !== 'aborted') {
          push(micErrorMessage(code, lang === 'uz'), 'error');
          micPermission().then(setMicState);
        }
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

  async function check() {
    if (!task) return;
    if (!answer.trim()) { push(tx('Avval javob yozing yoki gapiring.', 'Write or speak an answer first.'), 'info'); return; }
    setBusy(true);
    try {
      const r = await api.checkHomework({
        type: task.type,
        prompt: task.prompt,
        expected: task.expected,
        target: task.target,
        answer,
        options: task.options,
        explain_uz: task.explain_uz,
        minWords: task.minWords
      });
      setResult(r);
      if (r.score >= 80) push(`🎉 ${tx('Ajoyib natija!', 'Great result!')} +${r.xpGained ?? 0} XP`, 'success');
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setBusy(false);
    }
  }

  function next() {
    setIdx(i => (list.length ? (i + 1) % list.length : 0));
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    TYPES.forEach(k => { c[k] = banks[k]?.length || 0; });
    return c;
  }, [banks]);

  return (
    <>
      <PageHead
        title={t('homework')}
        sub={tx(
          'Tarjima, bo‘sh joyni to‘ldirish, grammatika, tinglash, gapirish, talaffuz va yozish. Har bir javobni AI tekshiradi va xatoni o‘zbekcha tushuntiradi.',
          'Translation, gap-fill, grammar, listening, speaking, pronunciation and writing. AI checks every answer and explains mistakes in Uzbek.'
        )}
        right={
          <>
            <span className="chip">{level}</span>
            <div className="flex gap-1">
              {['A1', 'A2', 'B1', 'B2', 'C1'].map(l => (
                <button key={l} className={'btn btn-sm ' + (l === level ? 'border-brand/40 bg-brand/15' : '')} onClick={() => setLevel(l)}>{l}</button>
              ))}
            </div>
          </>
        }
      />

      {micState === 'denied' && needsMic && (
        <div className="card mb-4 border-bad/30 bg-bad/5 p-4 text-sm">
          <b>🎤 {t('micDenied')}</b>
          <p className="mt-1 text-xs text-muted">{tx('Manzil satridagi 🔒 → Mikrofon → Ruxsat bering. Mikrofon ishlamasa, javobni yozib yuborishingiz mumkin.', 'Use the 🔒 icon → Microphone → Allow. You can also type your answer.')}</p>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map(k => (
          <button
            key={k}
            className={'btn btn-sm ' + (k === type ? 'border-brand/40 bg-brand/15' : '')}
            onClick={() => { setType(k); setIdx(0); }}
          >
            {TYPE_ICONS[k]} {tx(
              k === 'translate' ? 'Tarjima' : k === 'fill' ? 'Bo‘sh joy' : k === 'grammar' ? 'Grammatika' : k === 'listening' ? 'Tinglash' : k === 'speaking' ? 'Gapirish' : k === 'pronunciation' ? 'Talaffuz' : 'Yozish',
              k.charAt(0).toUpperCase() + k.slice(1)
            )}
            <span className="ml-1 rounded-full bg-black/20 px-1.5 text-[10px]">{counts[k] || 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>
      ) : !task ? (
        <div className="card p-8 text-center text-sm text-muted">{tx('Bu turda topshiriq yo‘q.', 'No tasks of this type.')}</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between text-xs text-muted">
              <Chip>{TYPE_ICONS[type]} {type}</Chip>
              <span>{idx + 1}/{list.length}</span>
            </div>

            <h3 className="text-lg font-bold leading-snug">{task.prompt}</h3>

            {(type === 'listening' && task.tts) && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line/10 bg-white/5 p-3">
                <button className="btn btn-sm" onClick={() => speak(task.tts || task.prompt, { rate: 1 })}>🔊 {t('listen')}</button>
                <button className="btn btn-sm" onClick={() => speak(task.tts || task.prompt, { rate: 0.72 })}>🐢 {t('listenSlow')}</button>
                <span className="text-[11px] text-muted">{tx('Matnni tinglab, savolga javob bering.', 'Listen and answer the question.')}</span>
              </div>
            )}

            {type === 'pronunciation' && task.target && (
              <div className="mt-3 rounded-xl border border-line/10 bg-white/5 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t('target')}</div>
                <div className="mt-1 text-lg font-semibold">{task.target}</div>
                <div className="mt-2 flex gap-2">
                  <button className="btn btn-sm" onClick={() => speak(task.target || '', { rate: 1 })}>🔊 {t('listen')}</button>
                  <button className="btn btn-sm" onClick={() => speak(task.target || '', { rate: 0.72 })}>🐢</button>
                </div>
              </div>
            )}

            {(type === 'grammar' || type === 'listening') && task.options ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {task.options.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => setAnswer(opt)}
                    disabled={Boolean(result)}
                    className={'rounded-xl border px-3 py-2.5 text-left text-sm transition ' + (answer === opt ? 'border-brand/50 bg-brand/15' : 'border-line/10 hover:border-brand/40')}
                  >
                    <span className="mr-1 font-semibold">{String.fromCharCode(65 + oi)}.</span>{opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                {type === 'writing' ? (
                  <textarea
                    className="input min-h-[150px] resize-y"
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    placeholder={tx('Javobingizni yozing...', 'Write your answer...')}
                    disabled={Boolean(result)}
                  />
                ) : (
                  <input
                    className="input"
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') check(); }}
                    placeholder={tx('Javobingiz...', 'Your answer...')}
                    disabled={Boolean(result)}
                  />
                )}
                {type === 'writing' && (
                  <div className="mt-1 text-right text-[11px] text-muted">
                    {answer.trim().split(/\s+/).filter(Boolean).length} / {task.minWords || 60} {t('words')}
                  </div>
                )}
              </div>
            )}

            {needsMic && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  className={'btn ' + (recording ? 'border-bad/40 bg-bad/15 text-bad' : '')}
                  onClick={recording ? stopMic : startMic}
                  disabled={Boolean(result)}
                >
                  {recording ? '■' : '🎤'} {recording ? t('stopRecording') : t('record')}
                </button>
                {recording && <Waveform active />}
                {partial && <span className="text-xs text-brand">{partial}</span>}
                {!recognitionSupported() && <span className="text-[11px] text-warn">{t('micUnsupported')}</span>}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {!result ? (
                <button className="btn-primary" onClick={check} disabled={busy || !answer.trim()}>
                  {busy ? <Spinner /> : '🔍'} {busy ? t('checking') : t('check')}
                </button>
              ) : (
                <button className="btn-primary" onClick={next}>{t('next')} →</button>
              )}
              <button className="btn" onClick={() => { setAnswer(''); setResult(null); }}>{tx('Tozalash', 'Clear')}</button>
              <button className="btn" onClick={() => { if (list.length) setIdx(i => (i - 1 + list.length) % list.length); }}>←</button>
              <button className="btn" onClick={next}>→</button>
            </div>
          </section>

          <aside>
            {result ? (
              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{tx('AI natijasi', 'AI result')}</h3>
                  <Chip tone={result.engine === 'gemini' ? 'brand' : 'default'}>{result.engine === 'gemini' ? 'Gemini' : t('aiOff')}</Chip>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <ScoreRing score={result.score} size={110} />
                  <div className="text-xs leading-relaxed text-muted">{result.feedback_uz}</div>
                </div>

                {result.corrected && result.corrected !== answer && (
                  <div className="mt-3 rounded-xl border border-line/10 p-3 text-sm">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{tx('To‘g‘ri variant', 'Correct version')}</div>
                    <div className="mt-1">{result.corrected}</div>
                  </div>
                )}

                {result.errors.length > 0 && (
                  <div className="mt-3 space-y-1.5 text-xs">
                    {result.errors.map((e, i) => (
                      <div key={i} className="rounded-lg border border-line/10 p-2">
                        <mark className="wrong">{e.wrong}</mark> → <b className="text-good">{e.right}</b>
                        {e.explain_uz && <div className="mt-1 text-[11px] text-muted">{e.explain_uz}</div>}
                      </div>
                    ))}
                  </div>
                )}

                {result.detail?.words && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {result.detail.words.map((w, i) => (
                      <span key={i} className={'chip ' + (w.correct ? 'border-good/30 text-good' : 'border-bad/30 text-bad')}>{w.word}</span>
                    ))}
                  </div>
                )}

                {result.detail?.notice_uz && <p className="mt-3 text-[10px] muted leading-relaxed text-muted">{result.detail.notice_uz}</p>}
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                  <span>+{result.xpGained ?? 0} XP</span>
                  <span>{result.totalXp ?? 0} XP · 🔥 {result.streak ?? 0}</span>
                </div>
              </div>
            ) : (
              <div className="card p-5 text-sm text-muted">
                <h3 className="mb-2 text-sm font-bold text-ink">💡 {tx('Qanday ishlaydi?', 'How it works')}</h3>
                <p className="leading-relaxed">
                  {tx(
                    'Javobni yuboring — AI tekshiradi, ball qo‘yadi va xatoni o‘zbekcha izohlaydi. Xatolar faqat siz yozgan yoki aytgan matnga asoslanadi.',
                    'Submit your answer — AI checks it, scores it and explains mistakes in Uzbek. Corrections are based only on the text you wrote or spoke.'
                  )}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Chip>0–100</Chip>
                  <Chip>{tx('AI izohi', 'AI feedback')}</Chip>
                  <Chip>XP</Chip>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
