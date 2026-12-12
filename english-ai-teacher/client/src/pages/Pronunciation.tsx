import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type { HomeworkTask, PronScore } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import {
  createRecognizer, micErrorMessage, micPermission, recognitionSupported, speak, stopSpeak
} from '../lib/speech';
import type { Recognizer } from '../lib/speech';
import { PageHead, ScoreRing, Spinner } from '../components/ui';
import { Waveform } from '../components/Charts';

const FALLBACK = [
  'I went to the market with my mother yesterday.',
  'She works in a bank in the city centre.',
  'The weather is beautiful today.',
  'Would you like a cup of tea?',
  'Learning a language takes time and practice.'
];

export default function Pronunciation() {
  const { user } = useAuth();
  const { t, tx, lang } = useI18n();
  const { push } = useToast();

  const [tasks, setTasks] = useState<HomeworkTask[]>([]);
  const [idx, setIdx] = useState(0);
  const [heard, setHeard] = useState('');
  const [partial, setPartial] = useState('');
  const [result, setResult] = useState<PronScore | null>(null);
  const [recording, setRecording] = useState(false);
  const [checking, setChecking] = useState(false);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [manual, setManual] = useState('');
  const [micState, setMicState] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');

  const recRef = useRef<Recognizer | null>(null);

  const target = tasks[idx]?.target || FALLBACK[idx % FALLBACK.length];

  useEffect(() => {
    api.homework(user?.level || 'A2')
      .then(r => {
        const list = r.tasks.pronunciation || [];
        setTasks(list.length ? list : FALLBACK.map((t2, i) => ({ id: 'f' + i, type: 'pronunciation', prompt: '', target: t2 })));
      })
      .catch(() => {
        setTasks(FALLBACK.map((t2, i) => ({ id: 'f' + i, type: 'pronunciation', prompt: '', target: t2 })));
      });
    micPermission().then(setMicState);
  }, [user?.level]);

  useEffect(() => {
    setHeard('');
    setPartial('');
    setResult(null);
    setAttempts([]);
    setManual('');
    stopSpeak();
  }, [idx]);

  useEffect(() => () => { stopSpeak(); recRef.current?.stop(); }, []);

  async function score(text: string) {
    const value = text.trim();
    if (!value) return;
    setHeard(value);
    setChecking(true);
    try {
      const r = await api.scorePronunciation({ target, heard: value });
      setResult(r);
      setAttempts(prev => [...prev, r.score]);
      micPermission().then(setMicState);
      if (r.score >= 80) push(tx('Zo‘r talaffuz! +XP', 'Excellent pronunciation! +XP'), 'success');
    } catch (e) {
      if (e instanceof ApiError && e.code === 'no_speech') {
        push(e.message, 'error');
      } else {
        push(e instanceof ApiError ? e.message : 'Error', 'error');
      }
    } finally {
      setChecking(false);
    }
  }

  function startRecording() {
    if (!recognitionSupported()) {
      push(tx('Bu brauzer nutqni tanimaydi. Pastdagi matn maydonidan foydalaning.', 'This browser cannot recognise speech. Use the text box below.'), 'info');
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
        recRef.current = null;
        setRecording(false);
        setPartial('');
        score(text);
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
      onEnd: () => {
        recRef.current = null;
        if (!finalized) setRecording(false);
      }
    });
    recRef.current = rec;
    setRecording(true);
    rec.start();
  }

  function stopRecording() {
    try { recRef.current?.stop(); } catch { /* ignore */ }
    recRef.current = null;
    setRecording(false);
    setPartial('');
  }

  const best = attempts.length ? Math.max(...attempts) : null;
  const last = attempts.length ? attempts[attempts.length - 1] : null;
  const improved = attempts.length > 1 && last === best && attempts[0] !== best;

  return (
    <>
      <PageHead
        title={t('pronunciation')}
        sub={tx(
          'Gapni tinglang, takror ayting va 0–100 ball oling. Xato so‘zlar qizil rangda ko‘rsatiladi.',
          'Listen to the sentence, repeat it, and get a 0–100 score. Unclear words are shown in red.'
        )}
        right={
          <>
            <span className="chip">{idx + 1}/{tasks.length || 1}</span>
            {best !== null && <span className="chip border-good/30 text-good">🏅 {tx('Eng yaxshi', 'Best')}: {best}</span>}
          </>
        }
      />

      {micState === 'denied' && (
        <div className="card mb-4 border-bad/30 bg-bad/5 p-4 text-sm">
          <b>🎤 {t('micDenied')}</b>
          <p className="mt-1 text-xs text-muted">
            {tx('Brauzer manzil satridagi 🔒 → Mikrofon → Ruxsat bering, so‘ng sahifani yangilang.', 'Use the 🔒 icon → Microphone → Allow, then reload the page.')}
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section className="card p-5 sm:p-6">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('target')}</div>
          <p className="text-xl font-bold leading-snug sm:text-2xl">{target}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn" onClick={() => speak(target, { rate: 1 })}>🔊 {t('listen')}</button>
            <button className="btn" onClick={() => speak(target, { rate: 0.72 })}>🐢 {t('listenSlow')}</button>
          </div>

          <div className="my-7 flex flex-col items-center">
            <button
              onClick={recording ? stopRecording : startRecording}
              className={'orb flex h-28 w-28 items-center justify-center text-4xl transition ' + (recording ? 'quiet scale-105' : 'hover:scale-105')}
              aria-label={recording ? t('stopRecording') : t('record')}
            >
              {recording ? '■' : '🎤'}
            </button>
            <div className="mt-4 flex items-center gap-2 text-sm text-muted">
              {recording && <Waveform active />}
              {recording
                ? (partial || t('recording'))
                : tx('Bosing va gapni takror ayting', 'Tap and repeat the sentence')}
            </div>
            {!recognitionSupported() && <div className="mt-1 text-[11px] text-warn">{t('micUnsupported')}</div>}
          </div>

          {checking && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted">
              <Spinner className="text-brand" /> {t('checking')}
            </div>
          )}

          <details className="mt-2 rounded-xl border border-line/10 p-3 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-muted">⌨️ {t('textFallback')}</summary>
            <div className="mt-3 flex gap-2">
              <input
                className="input"
                value={manual}
                onChange={e => setManual(e.target.value)}
                placeholder={tx('Gapni yozib yuboring...', 'Type the sentence...')}
                onKeyDown={e => { if (e.key === 'Enter') score(manual); }}
              />
              <button className="btn-primary" onClick={() => score(manual)} disabled={!manual.trim()}>{t('check')}</button>
            </div>
            <p className="mt-2 text-[11px] text-muted">
              {tx('Mikrofon ishlamasa, yozib tekshirish ham mumkin. Ball baribir matn solishtirish asosida hisoblanadi.', 'If the mic fails, typing still checks the text. The score is based on text alignment either way.')}
            </p>
          </details>
        </section>

        <aside className="space-y-4">
          <div className="card p-5 text-center">
            {result ? (
              <>
                <ScoreRing score={result.score} />
                <div className="mt-2 text-xs text-muted">
                  {attempts.length > 1 && (
                    <span className={improved ? 'font-semibold text-good' : ''}>
                      {improved ? tx('Yaxshilandingiz! 🎉', 'You improved! 🎉') : `${tx('Urinishlar', 'Attempts')}: ${attempts.map(a => a).join(' → ')}`}
                    </span>
                  )}
                </div>
                {result.missed.length > 0 && (
                  <div className="mt-3 text-left">
                    <div className="mb-1 text-xs font-semibold text-muted">{t('missedWords')}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {result.missed.map(w => <span key={w} className="chip border-bad/30 bg-bad/10 text-bad">{w}</span>)}
                    </div>
                  </div>
                )}
                <div className="mt-3 text-left">
                  <div className="mb-1 text-xs font-semibold text-muted">{tx('So‘zlar bo‘yicha', 'Word by word')}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.words.map((w, i) => (
                      <span
                        key={i}
                        title={`${tx('Eshitildi', 'Heard')}: ${w.heard || '—'} · ${w.similarity}%`}
                        className={'chip ' + (w.correct ? 'border-good/30 bg-good/10 text-good' : 'border-bad/30 bg-bad/10 text-bad')}
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                </div>
                {result.tip_uz && (
                  <div className="mt-3 rounded-xl border border-brand/25 bg-brand/5 p-3 text-left text-xs">
                    <b>💡 {tx('Maslahat', 'Tip')}</b>
                    <p className="mt-1 leading-relaxed text-muted">{result.tip_uz}</p>
                  </div>
                )}
                <p className="mt-3 text-left text-[10px] leading-relaxed text-muted">{result.notice_uz || result.note}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button className="btn" onClick={() => { setResult(null); setHeard(''); }}>🔁 {tx('Qayta', 'Retry')}</button>
                  <button className="btn-primary" onClick={() => setIdx(i => (i + 1) % Math.max(1, tasks.length))}>
                    {t('next')} →
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-line/20 text-3xl text-muted">🗣️</div>
                <p className="mt-3 text-sm text-muted">
                  {tx('Natija shu yerda chiqadi: ball, so‘zlar va maslahat.', 'Your result appears here: score, words and tips.')}
                </p>
              </>
            )}
          </div>

          <div className="card p-4 text-xs text-muted">
            <b className="text-ink">ℹ️ {tx('Qanday baholanadi?', 'How is it scored?')}</b>
            <p className="mt-1.5 leading-relaxed">
              {tx(
                'Brauzer tanigan matn maqsad gap bilan so‘zma-so‘z solishtiriladi. Bu talaffuzning matn darajasidagi aniqligini ko‘rsatadi; fonema darajasidagi akustik o‘lchov emas.',
                'The browser’s recognised text is aligned word-by-word with the target. This measures text-level accuracy, not phoneme-level acoustic analysis.'
              )}
            </p>
          </div>

          {heard && (
            <div className="card p-4">
              <div className="text-xs font-semibold text-muted">{t('yourSpeech')}</div>
              <p className="mt-1 text-sm">{heard}</p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
