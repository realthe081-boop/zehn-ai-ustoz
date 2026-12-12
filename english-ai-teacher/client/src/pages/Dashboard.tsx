import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { DashboardData } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { PageHead, StatCard, ProgressBar, Spinner } from '../components/ui';
import { BarChart } from '../components/Charts';

const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-Intermediate', C1: 'Advanced'
};

export default function Dashboard() {
  const { t, tx, lang } = useI18n();
  const { user } = useAuth();
  const { push } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [busyKey, setBusyKey] = useState('');

  async function load() {
    try {
      setErr('');
      const d = await api.dashboard();
      setData(d);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function completeChallenge(key: string) {
    setBusyKey(key);
    try {
      const r = await api.completeChallenge(key);
      push(
        r.alreadyDone
          ? tx('Bu topshiriq allaqachon bajarilgan.', 'This challenge is already done today.')
          : tx(`Ajoyib! +${r.xpGained} XP`, `Great! +${r.xpGained} XP`),
        r.alreadyDone ? 'info' : 'success'
      );
      await load();
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setBusyKey('');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted">
        <Spinner className="h-6 w-6 text-brand" />
        {t('loading')}
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="card p-8 text-center">
        <div className="text-3xl">⚠️</div>
        <p className="mt-2 text-sm text-bad">{err || t('error')}</p>
        <button className="btn-primary mt-4" onClick={load}>{t('retry')}</button>
      </div>
    );
  }

  const s = data.stats;
  const hour = new Date().getHours();
  const greeting = hour < 12
    ? tx('Xayrli tong', 'Good morning')
    : hour < 18
      ? tx('Xayrli kun', 'Good afternoon')
      : tx('Xayrli kech', 'Good evening');

  const week = data.week.map((d, i) => ({
    label: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'][new Date(d.day + 'T12:00:00').getDay() === 0 ? 6 : new Date(d.day + 'T12:00:00').getDay() - 1] || String(i + 1),
    value: d.count
  }));

  const quick = [
    { to: '/voice', icon: '🎙️', title: tx('Ovozli suhbat', 'Voice conversation'), sub: tx('AI ustoz bilan gaplashing', 'Talk with the AI teacher') },
    { to: '/pronunciation', icon: '🗣️', title: tx('Talaffuz mashqi', 'Pronunciation'), sub: tx('Gapiring va ball oling', 'Speak and get a score') },
    { to: '/lessons', icon: '📚', title: tx('Darslar', 'Lessons'), sub: tx(`${s.lessonsTotal} ta CEFR darsi`, `${s.lessonsTotal} CEFR lessons`) },
    { to: '/homework', icon: '📝', title: tx('Uyga vazifa', 'Homework'), sub: tx('AI tekshiradi va izohlaydi', 'AI checks and explains') }
  ];

  return (
    <>
      <PageHead
        title={`${greeting}, ${user?.name?.split(' ')[0] || ''}! 👋`}
        sub={tx(
          `Bugun ${data.challenges.filter(c => !c.done).length} ta kunlik topshiriq qoldi. Davom eting!`,
          `${data.challenges.filter(c => !c.done).length} daily challenges left today. Keep going!`
        )}
        right={
          <>
            <span className="chip">🔥 {s.streak} {t('streakDays')}</span>
            <span className="chip">⚡ {s.xp} XP</span>
            <Link to="/voice" className="btn-primary btn-sm">🎙️ {tx('Suhbatni boshlash', 'Start speaking')}</Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon="📚" label={t('lessonsDone')} value={`${s.lessonsCompleted}/${s.lessonsTotal}`} tone="brand" />
        <StatCard icon="🔤" label={t('vocabLearned')} value={s.vocabLearned} tone="good" />
        <StatCard icon="🔥" label={t('streak')} value={`${s.streak} ${tx('kun', 'days')}`} tone="warn" />
        <StatCard icon="🗣️" label={t('pronAvg')} value={`${s.pronunciationAvg}/100`} sub={`${s.pronunciationTries} ${tx('urinish', 'tries')}`} tone="brand" />
        <StatCard icon="⏱️" label={t('speakingTime')} value={`${s.speakingMinutes} ${tx('daq', 'min')}`} tone="good" />
        <StatCard icon="🎯" label={tx('Vazifa o‘rtachasi', 'Homework avg')} value={`${s.homeworkAvg}/100`} sub={`${s.mistakesCount} ${t('mistakesCount')}`} tone="warn" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">{t('weekly')}</h2>
            <span className="chip">{tx('kunlik mashg‘ulotlar', 'sessions per day')}</span>
          </div>
          <BarChart data={week} height={190} />
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-bold">{t('levelProgress')}</h2>
          <div className="space-y-3">
            {data.levelProgress.map(lp => (
              <div key={lp.level}>
                <div className="mb-1 flex items-baseline justify-between text-sm">
                  <span className="font-semibold">
                    {lp.level} <span className="text-xs font-normal text-muted">· {LEVEL_NAMES[lp.level]}</span>
                  </span>
                  <span className="text-xs text-muted">{lp.completed}/{lp.total}</span>
                </div>
                <ProgressBar percent={lp.percent} className={lp.level === user?.level ? 'ring-1 ring-brand/40' : ''} />
              </div>
            ))}
          </div>
          <Link to="/lessons" className="btn mt-4 w-full">{tx('Darslarni ochish', 'Open lessons')} →</Link>
        </section>
      </div>

      <section className="mt-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">{t('quickStart')}</h2>
          <Link to="/challenges" className="text-xs font-semibold text-brand hover:underline">
            {tx('Barcha topshiriqlar', 'All challenges')} →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quick.map(q => (
            <Link key={q.to} to={q.to} className="card group p-4 transition hover:-translate-y-1 hover:border-brand/30">
              <div className="text-2xl">{q.icon}</div>
              <div className="mt-2 font-semibold">{q.title}</div>
              <div className="text-xs text-muted">{q.sub}</div>
              <div className="mt-3 text-xs font-semibold text-brand opacity-0 transition group-hover:opacity-100">
                {tx('Boshlash', 'Start')} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">{t('todaysChallenges')}</h2>
            <span className="chip">{data.challengesDone}/5</span>
          </div>
          <ul className="space-y-2">
            {data.challenges.map(c => (
              <li key={c.key} className="flex items-center gap-3 rounded-xl border border-line/10 px-3 py-2.5">
                <span className="text-lg">{c.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className={'truncate text-sm font-medium ' + (c.done ? 'text-muted line-through' : '')}>
                    {lang === 'uz' ? c.titleUz : c.title}
                  </div>
                  <div className="text-[11px] text-muted">+{c.xp} XP</div>
                </div>
                {c.done ? (
                  <span className="chip border-good/30 text-good">✓ {t('done')}</span>
                ) : (
                  <button className="btn btn-sm" disabled={busyKey === c.key} onClick={() => completeChallenge(c.key)}>
                    {busyKey === c.key ? <Spinner /> : t('complete')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="card overflow-hidden p-0">
          <div className="grad-border m-1 rounded-2xl">
            <div className="bg-panel p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-xl text-white shadow-glow">🎤</div>
                <div>
                  <h2 className="font-bold">{tx('Bugungi maqsad', 'Today’s goal')}</h2>
                  <p className="text-xs text-muted">{tx('5 daqiqa inglizcha gapiring', 'Speak English for 5 minutes')}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-muted">
                  <span>{t('speakingTime')}</span>
                  <span>{Math.min(5, Math.round(s.speakingMinutes))}/5 {tx('daq', 'min')}</span>
                </div>
                <ProgressBar percent={Math.min(100, (s.speakingMinutes / 5) * 100)} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                {tx(
                  'Mikrofon bilan gapiring yoki yozib yuboring — har bir mashq hisobingizda saqlanadi.',
                  'Speak with the mic or type — every practice session is saved to your account.'
                )}
              </p>
              <Link to="/voice" className="btn-primary mt-4 w-full">🎙️ {tx('Gapirishni boshlash', 'Start speaking')}</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
