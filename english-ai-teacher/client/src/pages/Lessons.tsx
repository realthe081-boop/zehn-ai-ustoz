import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { LessonMeta } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { PageHead, ProgressBar, Spinner } from '../components/ui';

const SECTION_ICONS: Record<string, string> = {
  grammar: '📐', vocab: '🔤', dialogue: '💬', reading: '📖', listening: '🎧', speaking: '🗣️', writing: '✍️'
};
const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-Intermediate', C1: 'Advanced'
};

export default function Lessons() {
  const { user } = useAuth();
  const { t, tx } = useI18n();
  const [lessons, setLessons] = useState<LessonMeta[]>([]);
  const [levels, setLevels] = useState<string[]>(['A1', 'A2', 'B1', 'B2', 'C1']);
  const [active, setActive] = useState<string>('all');
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([api.lessons(), api.progress().catch(() => null)])
      .then(([l, p]) => {
        if (!alive) return;
        setLessons(l.lessons);
        setLevels(l.levels);
        if (p) setCompleted(new Set(p.lessonHistory.map(h => h.ref)));
      })
      .catch(e => { if (alive) setErr(e instanceof ApiError ? e.message : 'Error'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  if (loading) {
    return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>;
  }

  const filtered = active === 'all' ? lessons : lessons.filter(l => l.level === active);
  const doneCount = filtered.filter(l => completed.has(l.id)).length;
  const pct = filtered.length ? Math.round((doneCount / filtered.length) * 100) : 0;

  return (
    <>
      <PageHead
        title={t('lessons')}
        sub={tx(
          'A1 dan C1 gacha tayyor darslar: grammatika, lug‘at, o‘qish, tinglash, gapirish va yozish.',
          'Ready-made A1–C1 lessons: grammar, vocabulary, reading, listening, speaking and writing.'
        )}
        right={<span className="chip">🎯 {doneCount}/{filtered.length} {t('completed').toLowerCase()}</span>}
      />

      {err && <div className="card mb-4 border-bad/30 p-4 text-sm text-bad">{err}</div>}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button className={'btn btn-sm ' + (active === 'all' ? 'border-brand/40 bg-brand/15' : '')} onClick={() => setActive('all')}>
          {tx('Hammasi', 'All')}
        </button>
        {levels.map(l => (
          <button
            key={l}
            className={'btn btn-sm ' + (active === l ? 'border-brand/40 bg-brand/15' : '') + (l === user?.level ? ' ring-1 ring-brand/30' : '')}
            onClick={() => setActive(l)}
          >
            {l}
            {l === user?.level && <span className="ml-1 text-[9px] text-brand">●</span>}
          </button>
        ))}
        <div className="ml-auto w-full sm:w-48">
          <ProgressBar percent={pct} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map(lesson => {
          const done = completed.has(lesson.id);
          return (
            <Link
              key={lesson.id}
              to={`/lessons/${lesson.id}`}
              className="card group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-gradient-to-r from-brand to-brand2 px-2 py-0.5 text-[11px] font-bold text-white">{lesson.level}</span>
                    <span className="text-[11px] text-muted">{LEVEL_NAMES[lesson.level]}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">{lesson.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{lesson.subtitle}</p>
                </div>
                {done && <span className="chip border-good/30 text-good">✓</span>}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                {lesson.sections.map(s => <span key={s} className="chip">{SECTION_ICONS[s] || '•'} {s}</span>)}
                <span className="ml-auto">⏱ {lesson.minutes} {t('minutes')}</span>
              </div>
              <div className="mt-3 text-xs font-semibold text-brand opacity-0 transition group-hover:opacity-100">
                {t('open')} →
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
