import { useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type { ProgressData } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { PageHead, StatCard, ProgressBar, Spinner, Empty } from '../components/ui';
import { BarChart, LineChart } from '../components/Charts';

const KIND_LABELS: Record<string, [string, string]> = {
  lesson: ['Dars yakunlandi', 'Lesson completed'],
  pronunciation: ['Talaffuz mashqi', 'Pronunciation practice'],
  homework: ['Uyga vazifa', 'Homework checked'],
  chat: ['AI suhbat', 'AI chat'],
  listening: ['Tinglash mashqi', 'Listening practice'],
  challenge: ['Kunlik topshiriq', 'Daily challenge'],
  vocab: ['Yangi so‘z', 'New word'],
  grammar: ['Grammatika tekshiruvi', 'Grammar check'],
  voice: ['Ovozli mashg‘ulot', 'Voice session']
};

function fmt(dt: string) {
  try {
    return new Date(dt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dt; }
}

export default function Progress() {
  const { t, tx, lang } = useI18n();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.progress()
      .then(setData)
      .catch(e => setErr(e instanceof ApiError ? e.message : 'Error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>;
  }
  if (err || !data) {
    return <div className="card p-8 text-center text-sm text-bad">{err || t('error')}</div>;
  }

  const s = data.stats;
  const pron = [...data.pronunciationHistory].reverse();
  const week = data.week.map(d => ({
    label: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][new Date(d.day + 'T12:00:00').getDay()] || '',
    value: d.count
  }));

  return (
    <>
      <PageHead
        title={t('progress')}
        sub={tx('Barcha natijalar, talaffuz tarixi, vazifalar va faollik bir joyda.', 'All results, pronunciation history, homework and activity in one place.')}
        right={<span className="chip">🔥 {s.streak} {t('streakDays')}</span>}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon="📚" label={t('lessonsDone')} value={`${s.lessonsCompleted}/${s.lessonsTotal}`} tone="brand" />
        <StatCard icon="🔤" label={t('vocabLearned')} value={s.vocabLearned} tone="good" />
        <StatCard icon="🗣️" label={t('pronAvg')} value={`${s.pronunciationAvg}/100`} sub={`${s.pronunciationTries} ${tx('urinish', 'tries')}`} tone="brand" />
        <StatCard icon="📝" label={t('homeworkChecked')} value={s.homeworkChecked} sub={`${s.homeworkAvg}/100 ${tx('o‘rtacha', 'avg')}`} tone="warn" />
        <StatCard icon="⚠️" label={t('mistakes')} value={s.mistakesCount} tone="bad" />
        <StatCard icon="⚡" label={t('xp')} value={s.xp} tone="warn" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-2 font-bold">{t('pronunciationHistory')}</h2>
          <p className="mb-2 text-xs text-muted">{tx('Oxirgi 30 ta mashq, ball 0–100.', 'Last 30 practices, score 0–100.')}</p>
          {pron.length ? (
            <LineChart
              points={pron.map(p => p.score)}
              labels={pron.map(p => new Date(p.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }))}
            />
          ) : <Empty icon="🗣️" title={tx('Hali talaffuz mashqi yo‘q', 'No pronunciation practice yet')} sub={tx('Talaffuz sahifasida birinchi mashqni qiling.', 'Do your first practice on the pronunciation page.')} />}
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-bold">{t('weekly')}</h2>
          <BarChart data={week} height={190} />
          <div className="mt-3 border-t border-line/10 pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{t('levelProgress')}</h3>
            <div className="mt-2 space-y-2">
              {data.levelProgress.map(lp => (
                <div key={lp.level} className="flex items-center gap-2 text-xs">
                  <span className="w-6 font-bold">{lp.level}</span>
                  <div className="flex-1"><ProgressBar percent={lp.percent} /></div>
                  <span className="w-9 text-right text-muted">{lp.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-bold">{t('homeworkHistory')}</h2>
          {data.homeworkHistory.length ? (
            <div className="overflow-hidden rounded-xl border border-line/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-left text-[11px] uppercase tracking-wider text-muted">
                  <tr><th className="px-3 py-2">{tx('Tur', 'Type')}</th><th className="px-3 py-2">{t('score')}</th><th className="px-3 py-2">{tx('Xato', 'Errors')}</th><th className="px-3 py-2">{tx('Vaqt', 'When')}</th></tr>
                </thead>
                <tbody>
                  {data.homeworkHistory.map((h, i) => (
                    <tr key={i} className="table-row">
                      <td className="px-3 py-2 capitalize">{h.ref}</td>
                      <td className={'px-3 py-2 font-semibold ' + (h.score >= 80 ? 'text-good' : h.score >= 60 ? 'text-warn' : 'text-bad')}>{h.score}</td>
                      <td className="px-3 py-2 text-muted">{h.errors}</td>
                      <td className="px-3 py-2 text-xs text-muted">{fmt(h.at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty icon="📝" title={tx('Vazifalar hali tekshirilmagan', 'No homework checked yet')} />}
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-bold">{t('recentActivity')}</h2>
          {data.recent.length ? (
            <ul className="space-y-2">
              {data.recent.map((r, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl border border-line/10 px-3 py-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-sm">
                    {r.kind === 'lesson' ? '📚' : r.kind === 'pronunciation' ? '🗣️' : r.kind === 'homework' ? '📝' : r.kind === 'chat' ? '💬' : r.kind === 'challenge' ? '🏆' : r.kind === 'voice' ? '🎙️' : '⭐'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{KIND_LABELS[r.kind]?.[lang === 'uz' ? 0 : 1] || r.kind}</div>
                    <div className="text-[11px] text-muted">{fmt(r.created_at)}{r.ref ? ` · ${r.ref}` : ''}</div>
                  </div>
                  <div className="text-right text-xs">
                    {r.score > 0 && <div className="font-semibold">{r.score}%</div>}
                    {r.xp > 0 && <div className="text-muted">+{r.xp} XP</div>}
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty icon="🌱" title={tx('Faollik hali yo‘q', 'No activity yet')} sub={tx('Birinchi darsni boshlang!', 'Start your first lesson!')} />}

          {data.lessonHistory.length > 0 && (
            <div className="mt-4 border-t border-line/10 pt-3">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{tx('Yakunlangan darslar', 'Completed lessons')}</h3>
              <div className="flex flex-wrap gap-1.5">
                {data.lessonHistory.map((l, i) => <span key={i} className="chip border-good/25 text-good">✓ {l.ref}</span>)}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
