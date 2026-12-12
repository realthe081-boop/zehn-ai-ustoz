import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { Challenge } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { PageHead, ProgressBar, Spinner } from '../components/ui';

export default function Challenges() {
  const { t, tx, lang } = useI18n();
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [items, setItems] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [day, setDay] = useState('');

  async function load() {
    try {
      const r = await api.challenges();
      setItems(r.challenges);
      setDay(r.day);
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function complete(key: string) {
    setBusy(key);
    try {
      const r = await api.completeChallenge(key);
      push(r.alreadyDone ? tx('Allaqachon bajarilgan.', 'Already done.') : tx(`+${r.xpGained} XP qo‘shildi!`, `+${r.xpGained} XP added!`), r.alreadyDone ? 'info' : 'success');
      await load();
      await refresh();
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setBusy('');
    }
  }

  if (loading) {
    return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>;
  }

  const done = items.filter(i => i.done).length;
  const totalXp = items.reduce((s, i) => s + (i.done ? i.xp : 0), 0);
  const maxXp = items.reduce((s, i) => s + i.xp, 0);

  return (
    <>
      <PageHead
        title={t('challenges')}
        sub={tx('Har kuni 5 ta topshiriq. Hammasini bajarsangiz, seriya va XP oshadi.', 'Five challenges every day. Complete them all to grow your streak and XP.')}
        right={
          <>
            <span className="chip">📅 {day}</span>
            <span className="chip">🔥 {user?.streak ?? 0}</span>
            <span className="chip">⚡ {user?.xp ?? 0} XP</span>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">{tx('Bajarildi', 'Completed')}</div>
          <div className="mt-1 text-2xl font-extrabold">{done}/{items.length}</div>
          <ProgressBar percent={items.length ? (done / items.length) * 100 : 0} className="mt-2" />
        </div>
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t('earnedXp')}</div>
          <div className="mt-1 text-2xl font-extrabold text-warn">+{totalXp}</div>
          <div className="mt-2 text-xs text-muted">{tx('Bugun yig‘ishingiz mumkin', 'Possible today')}: {maxXp} XP</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t('streak')}</div>
          <div className="mt-1 text-2xl font-extrabold">🔥 {user?.streak ?? 0} {tx('kun', 'days')}</div>
          <div className="mt-2 text-xs text-muted">{tx('Har kuni mashq qilsangiz seriya o‘sadi.', 'Practise daily to grow the streak.')}</div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map(c => (
          <div key={c.key} className={'card relative overflow-hidden p-5 ' + (c.done ? 'border-good/25 bg-good/5' : '')}>
            <div className="flex items-start gap-3">
              <div className={'flex h-11 w-11 items-center justify-center rounded-xl text-xl ' + (c.done ? 'bg-good/20' : 'bg-brand/15')}>{c.icon}</div>
              <div className="min-w-0 flex-1">
                <h3 className={'font-bold ' + (c.done ? 'text-muted line-through' : '')}>{lang === 'uz' ? c.titleUz : c.title}</h3>
                <div className="mt-0.5 text-xs text-muted">+{c.xp} XP</div>
              </div>
              {c.done && <span className="chip border-good/30 text-good">✓ {t('done')}</span>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={c.path} className="btn btn-sm">→ {tx('Mashqqa o‘tish', 'Go to practice')}</Link>
              {!c.done && (
                <button className="btn-primary btn-sm" onClick={() => complete(c.key)} disabled={busy === c.key}>
                  {busy === c.key ? <Spinner /> : '✓'} {t('complete')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-4 p-5 text-sm text-muted">
        <b className="text-ink">💡 {tx('Diqqat', 'Note')}</b>
        <p className="mt-1 text-xs leading-relaxed">
          {tx(
            'Ko‘p topshiriqlar mashq paytida avtomatik bajariladi: talaffuz mashqi, grammatika testi, dars lug‘ati va suhbat. “Bajarish” tugmasi qo‘lda belgilash uchun.',
            'Most challenges complete automatically during practice: pronunciation, grammar tests, lesson vocabulary and conversation. The “Complete” button is for manual marking.'
          )}
        </p>
      </div>
    </>
  );
}
