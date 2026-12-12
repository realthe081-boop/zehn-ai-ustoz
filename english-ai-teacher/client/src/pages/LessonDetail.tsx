import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { Correction, HomeworkResult, Lesson, LessonSection, ListeningExercise, QuizQuestion } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import { speak, stopSpeak, ttsSupported } from '../lib/speech';
import { Chip, PageHead, ProgressBar, ScoreRing, Spinner } from '../components/ui';

function Quiz({ questions, label, onScore }: {
  questions: QuizQuestion[];
  label: string;
  onScore: (label: string, pct: number) => void;
}) {
  const { tx } = useI18n();
  const [picked, setPicked] = useState<Record<number, number>>({});
  const correct = questions.reduce((n, q, i) => n + (picked[i] === q.a ? 1 : 0), 0);
  const answered = Object.keys(picked).length;

  useEffect(() => {
    if (answered === questions.length && questions.length) {
      onScore(label, Math.round((correct / questions.length) * 100));
    }
  }, [answered, correct, questions.length, label, onScore]);

  return (
    <div className="space-y-3">
      {questions.map((q, qi) => {
        const sel = picked[qi];
        return (
          <div key={qi} className="rounded-xl border border-line/10 p-3">
            <div className="text-sm font-semibold">{qi + 1}. {q.q}</div>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const isSel = sel === oi;
                const show = sel !== undefined;
                const right = oi === q.a;
                return (
                  <button
                    key={oi}
                    onClick={() => setPicked(p => (p[qi] !== undefined ? p : { ...p, [qi]: oi }))}
                    disabled={sel !== undefined}
                    className={
                      'rounded-lg border px-3 py-2 text-left text-xs transition ' +
                      (show
                        ? right
                          ? 'border-good/40 bg-good/10 text-good'
                          : isSel
                            ? 'border-bad/40 bg-bad/10 text-bad'
                            : 'border-line/10 opacity-60'
                        : 'border-line/10 hover:border-brand/40 hover:bg-brand/5')
                    }
                  >
                    {String.fromCharCode(65 + oi)}. {opt}
                    {show && right && ' ✓'}
                  </button>
                );
              })}
            </div>
            {sel !== undefined && q.explain_uz && (
              <p className="mt-2 text-[11px] text-muted">💡 {q.explain_uz}</p>
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{tx('Javob berildi', 'Answered')}: {answered}/{questions.length}</span>
        {answered > 0 && <Chip tone={correct === questions.length ? 'good' : 'warn'}>{correct}/{questions.length} ✓</Chip>}
      </div>
    </div>
  );
}

function ListeningBlock({ section, level, onScore }: { section: LessonSection; level: string; onScore: (label: string, pct: number) => void }) {
  const { t, tx } = useI18n();
  const { push } = useToast();
  const base = useMemo<ListeningExercise>(() => ({
    title: section.title,
    passage: section.passage || '',
    questions: (section.questions || []).map(q => ({ q: q.q, options: q.options, a: q.a, explain_uz: q.explain_uz || '' }))
  }), [section]);

  const [ex, setEx] = useState<ListeningExercise>(base);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; correct: number; total: number } | null>(null);
  const [source, setSource] = useState<'lesson' | 'ai' | 'offline'>('lesson');

  const answered = Object.keys(picked).length;
  useEffect(() => {
    if (answered === ex.questions.length && ex.questions.length && !result) {
      const correct = ex.questions.reduce((n, q, i) => n + (picked[i] === q.a ? 1 : 0), 0);
      const pct = Math.round((correct / ex.questions.length) * 100);
      onScore(section.title, pct);
      setResult({ score: pct, correct, total: ex.questions.length });
      api.listeningCheck({
        answers: ex.questions.map((q, i) => ({
          answer: q.options[picked[i]] || '',
          expected: q.options[q.a],
          explain_uz: q.explain_uz
        }))
      }).catch(() => {});
    }
  }, [answered, ex, picked, result, section.title, onScore]);

  async function generate() {
    setLoading(true);
    try {
      const r = await api.listeningGenerate({ level });
      setEx(r.exercise);
      setSource(r.source === 'gemini' ? 'ai' : 'offline');
      setPicked({});
      setResult(null);
      push(r.source === 'gemini' ? tx('AI yangi tinglash mashqi tayyorladi.', 'AI created a new listening exercise.') : tx('Offline tinglash mashqi yuklandi.', 'Offline listening exercise loaded.'), 'success');
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="rounded-xl border border-line/10 bg-white/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold">🎧 {ex.title}</h4>
          <div className="flex gap-1.5">
            <button className="btn btn-sm" onClick={() => speak(ex.passage, { rate: 1 })}>🔊 {t('listen')}</button>
            <button className="btn btn-sm" onClick={() => speak(ex.passage, { rate: 0.72 })}>🐢</button>
            <button className="btn btn-sm" onClick={generate} disabled={loading}>
              {loading ? <Spinner /> : '✨'} {tx('Yangi mashq', 'New exercise')}
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">{ex.passage}</p>
        <div className="mt-2 flex gap-1.5">
          <Chip tone={source === 'ai' ? 'brand' : 'default'}>{source === 'ai' ? 'Gemini' : source === 'offline' ? t('aiOff') : tx('Dars matni', 'Lesson audio')}</Chip>
          <Chip>{ex.questions.length} {tx('savol', 'questions')}</Chip>
        </div>
      </div>
      <div className="mt-3">
        <Quiz questions={ex.questions} label={section.title} onScore={onScore} />
      </div>
      {result && (
        <div className="mt-2 rounded-xl border border-brand/25 bg-brand/5 p-3 text-sm">
          🎯 {result.correct}/{result.total} — {result.score}% {result.score >= 60 ? '✅' : '🔁'}
        </div>
      )}
    </div>
  );
}

export default function LessonDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { t, tx } = useI18n();
  const { push } = useToast();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [addedWords, setAddedWords] = useState<Set<string>>(new Set());
  const [speakingText, setSpeakingText] = useState<Record<number, string>>({});
  const [corrections, setCorrections] = useState<Record<number, Correction>>({});
  const [writingText, setWritingText] = useState('');
  const [writingResult, setWritingResult] = useState<HomeworkResult | null>(null);
  const [writingBusy, setWritingBusy] = useState(false);
  const [speakingBusy, setSpeakingBusy] = useState(false);
  const playRef = useRef(false);

  useEffect(() => {
    let alive = true;
    api.lesson(id)
      .then(r => { if (alive) setLesson(r.lesson); })
      .catch(e => { if (alive) setErr(e instanceof ApiError ? e.message : 'Error'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; stopSpeak(); playRef.current = false; };
  }, [id]);

  const onScore = useMemo(() => (label: string, pct: number) => {
    setScores(prev => (prev[label] === pct ? prev : { ...prev, [label]: pct }));
  }, []);

  async function addWord(word: string, uz: string) {
    try {
      const r = await api.addVocab({ word, translation: uz });
      setAddedWords(prev => new Set(prev).add(word));
      push(r.added ? tx(`“${word}” lug‘atingizga qo‘shildi.`, `“${word}” added to your vocabulary.`) : tx('Bu so‘z allaqachon saqlangan.', 'Already saved.'), r.added ? 'success' : 'info');
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    }
  }

  async function playDialogue(lines: { en: string }[]) {
    playRef.current = true;
    for (const line of lines) {
      if (!playRef.current) break;
      await new Promise<void>(resolve => speak(line.en, { rate: 0.95, onEnd: resolve }));
    }
  }

  async function checkSpeaking(i: number, prompt: string) {
    const text = (speakingText[i] || '').trim();
    if (!text) return;
    setSpeakingBusy(true);
    try {
      const c = await api.correct({ text, level: user?.level });
      setCorrections(prev => ({ ...prev, [i]: c }));
      onScore(`speaking-${i}`, c.score ?? (c.errors.length ? 60 : 100));
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setSpeakingBusy(false);
    }
  }

  async function checkWriting(section: LessonSection) {
    if (!writingText.trim()) return;
    setWritingBusy(true);
    try {
      const r = await api.checkHomework({
        type: 'writing',
        prompt: section.prompt || '',
        answer: writingText,
        minWords: section.minWords || 60
      });
      setWritingResult(r);
      onScore(section.title, r.score);
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setWritingBusy(false);
    }
  }

  async function complete() {
    const vals = Object.values(scores);
    const finalScore = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 100;
    setCompleting(true);
    try {
      const r = await api.completeLesson(id, finalScore);
      push(tx(`Dars yakunlandi! +${r.xp} XP`, `Lesson completed! +${r.xp} XP`), 'success');
      setCompleted(true);
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>;
  }

  if (err || !lesson) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-bad">{err || t('notFound')}</p>
        <Link to="/lessons" className="btn mt-4">← {t('lessons')}</Link>
      </div>
    );
  }

  const avg = Object.values(scores).length ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length) : null;

  return (
    <>
      <PageHead
        title={`${lesson.level} · ${lesson.title}`}
        sub={`${lesson.levelName} · ${lesson.subtitle} · ⏱ ${lesson.minutes} ${t('minutes')}`}
        right={
          <>
            {avg !== null && <Chip tone="brand">{tx('O‘rtacha', 'Avg')}: {avg}%</Chip>}
            <button className="btn-primary" onClick={complete} disabled={completing || completed}>
              {completing ? <Spinner /> : completed ? '✓' : '✅'} {completed ? t('completed') : t('complete')}
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {lesson.sections.map(s => <a key={s.key} href={`#sec-${s.key}`} className="chip hover:border-brand/40">{s.title}</a>)}
      </div>

      <div className="space-y-4">
        {lesson.sections.map((sec, si) => (
          <section key={sec.key} id={`sec-${sec.key}`} className="card scroll-mt-20 p-5">
            <h3 className="mb-3 text-base font-bold">{sec.title}</h3>

            {sec.key === 'grammar' && (
              <div>
                <p className="text-sm leading-relaxed text-muted">{sec.body}</p>
                {sec.examples && sec.examples.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {sec.examples.map((ex, i) => (
                      <div key={i} className="rounded-xl border border-line/10 p-3">
                        <div className="flex items-start gap-2">
                          <button className="text-sm" title={t('listen')} onClick={() => speak(ex.en, { rate: 0.92 })}>🔊</button>
                          <div>
                            <div className="text-sm font-medium">“{ex.en}”</div>
                            {ex.uz && <div className="text-xs text-muted">{ex.uz}</div>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {sec.quiz && sec.quiz.length > 0 && (
                  <div className="mt-4 border-t border-line/10 pt-4">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">✅ {tx('Mashq', 'Practice')}</div>
                    <Quiz questions={sec.quiz} label={sec.title} onScore={onScore} />
                  </div>
                )}
              </div>
            )}

            {sec.key === 'vocab' && sec.items && (
              <div className="grid gap-2 sm:grid-cols-2">
                {sec.items.map(it => (
                  <div key={it.word} className="flex items-start gap-2 rounded-xl border border-line/10 p-3">
                    <button className="text-sm" title={t('listen')} onClick={() => speak(it.word, { rate: 0.9 })}>🔊</button>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{it.word} <span className="font-normal text-muted">— {it.uz}</span></div>
                      {it.example && <div className="mt-0.5 text-xs text-muted">“{it.example}”</div>}
                    </div>
                    <button
                      className="btn btn-sm"
                      onClick={() => addWord(it.word, it.uz)}
                      disabled={addedWords.has(it.word)}
                    >
                      {addedWords.has(it.word) ? '✓' : '+'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {sec.key === 'dialogue' && sec.lines && (
              <div>
                <div className="mb-3 flex gap-2">
                  <button className="btn btn-sm" onClick={() => playDialogue(sec.lines || [])} disabled={!ttsSupported}>
                    ▶ {tx('Dialogni tinglash', 'Play dialogue')}
                  </button>
                  <button className="btn btn-sm" onClick={() => { playRef.current = false; stopSpeak(); }}>■ {t('stop')}</button>
                </div>
                <div className="space-y-2">
                  {sec.lines.map((line, i) => (
                    <div key={i} className={'flex gap-2 ' + (line.who === 'You' ? 'justify-end' : '')}>
                      <div className={'max-w-[85%] rounded-xl px-3 py-2 text-sm ' + (line.who === 'You' ? 'bg-brand/15' : 'border border-line/10 bg-white/5')}>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{line.who}</div>
                        <div className="mt-0.5">{line.en}</div>
                        <div className="text-xs text-muted">{line.uz}</div>
                        <button className="mt-1 text-[11px] text-brand" onClick={() => speak(line.en, { rate: 0.9 })}>🔊 {t('listen')}</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sec.key === 'reading' && (
              <div>
                <p className="rounded-xl border border-line/10 bg-white/5 p-4 text-sm leading-relaxed">{sec.text}</p>
                {sec.questions && sec.questions.length > 0 && (
                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{tx('Savollar', 'Questions')}</div>
                    <Quiz questions={sec.questions} label={sec.title} onScore={onScore} />
                  </div>
                )}
              </div>
            )}

            {sec.key === 'listening' && (
              <ListeningBlock section={sec} level={lesson.level} onScore={onScore} />
            )}

            {sec.key === 'speaking' && sec.prompts && (
              <div className="space-y-3">
                {sec.prompts.map((p, i) => (
                  <div key={i} className="rounded-xl border border-line/10 p-3">
                    <div className="flex items-start gap-2">
                      <button className="text-sm" onClick={() => speak(p, { rate: 0.9 })}>🔊</button>
                      <div className="text-sm font-medium">{p}</div>
                    </div>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input
                        className="input py-2"
                        placeholder={tx('Javobingizni yozing yoki ovozli sahifada gapiring...', 'Write your answer or speak it on the voice page...')}
                        value={speakingText[i] || ''}
                        onChange={e => setSpeakingText(prev => ({ ...prev, [i]: e.target.value }))}
                      />
                      <button className="btn btn-sm shrink-0" disabled={speakingBusy} onClick={() => checkSpeaking(i, p)}>
                        {speakingBusy ? <Spinner /> : '🔍'} {t('check')}
                      </button>
                    </div>
                    {corrections[i] && (
                      <div className="mt-2 rounded-lg border border-warn/25 bg-warn/5 p-2 text-xs">
                        <div className="font-semibold text-warn">{tx('Tuzatilgan', 'Corrected')}:</div>
                        <div>{corrections[i].corrected}</div>
                        {corrections[i].errors.map((e, k) => (
                          <div key={k} className="mt-1 text-muted"><mark className="wrong">{e.wrong}</mark> → <b className="text-good">{e.right}</b> — {e.explain_uz}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link to="/voice" className="btn btn-sm">🎙️ {tx('Ovozli ustoz bilan gapirish', 'Speak with the voice tutor')} →</Link>
              </div>
            )}

            {sec.key === 'writing' && (
              <div>
                <p className="text-sm font-medium">{sec.prompt}</p>
                <p className="mt-1 text-xs text-muted">{tx('Kamida', 'At least')} {sec.minWords || 60} {t('words')}</p>
                <textarea
                  className="input mt-3 min-h-[140px] resize-y"
                  value={writingText}
                  onChange={e => setWritingText(e.target.value)}
                  placeholder={tx('Inshoingizni shu yerga yozing...', 'Write your essay here...')}
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button className="btn-primary btn-sm" onClick={() => checkWriting(sec)} disabled={writingBusy || !writingText.trim()}>
                    {writingBusy ? <Spinner /> : '🔍'} {tx('AI tekshiruvi', 'AI check')}
                  </button>
                  <span className="text-xs text-muted">{writingText.trim().split(/\s+/).filter(Boolean).length} {t('words')}</span>
                </div>
                {writingResult && (
                  <div className="mt-3 rounded-xl border border-brand/25 bg-brand/5 p-3">
                    <div className="flex items-center gap-3">
                      <ScoreRing score={writingResult.score} size={84} />
                      <div className="text-xs leading-relaxed text-muted">{writingResult.feedback_uz}</div>
                    </div>
                    {writingResult.errors.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs">
                        {writingResult.errors.map((e, i) => (
                          <li key={i}><mark className="wrong">{e.wrong}</mark> → <b className="text-good">{e.right}</b> — {e.explain_uz}</li>
                        ))}
                      </ul>
                    )}
                    <Chip tone={writingResult.engine === 'gemini' ? 'brand' : 'default'}>
                      {writingResult.engine === 'gemini' ? 'Gemini' : t('aiOff')}
                    </Chip>
                  </div>
                )}
              </div>
            )}
          </section>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button className="btn" onClick={() => nav('/lessons')}>← {t('lessons')}</button>
        <div className="flex items-center gap-3">
          {avg !== null && (
            <div className="hidden w-40 sm:block">
              <div className="mb-1 text-right text-[10px] text-muted">{avg}%</div>
              <ProgressBar percent={avg} />
            </div>
          )}
          <button className="btn-primary" onClick={complete} disabled={completing || completed}>
            {completed ? '✓ ' + t('completed') : (completing ? <Spinner /> : '✅ ' + t('complete'))}
          </button>
        </div>
      </div>
    </>
  );
}
