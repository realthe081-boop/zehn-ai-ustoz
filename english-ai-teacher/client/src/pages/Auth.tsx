import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { ApiError } from '../lib/api';
import { Spinner } from '../components/ui';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function AuthPage() {
  const { login, register } = useAuth();
  const { t, tx, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const nav = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState('A2');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(email.trim(), password);
      else await register(name.trim(), email.trim(), password, level);
      nav('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tx('Xatolik yuz berdi.', 'Something went wrong.'));
    } finally {
      setBusy(false);
    }
  }

  const features = [
    ['🎙️', tx('Ovozli AI ustoz bilan real vaqtda suhbat', 'Real-time conversation with an AI voice teacher')],
    ['🗣️', tx('Talaffuz mashqi: gapiring, ball oling (0–100)', 'Pronunciation practice: speak and get a 0–100 score')],
    ['📚', tx('A1–C1 CEFR darslari: grammatika, o‘qish, tinglash', 'A1–C1 lessons: grammar, reading, listening')],
    ['📝', tx('Uyga vazifani AI tekshiradi va xatoni tushuntiradi', 'AI checks homework and explains every mistake')],
    ['📈', tx('Natijalar, seriya va kunlik topshiriqlar', 'Progress, streaks and daily challenges')]
  ];

  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand/25 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-brand2/20 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-2xl shadow-glow">🎓</div>
          <div>
            <div className="text-lg font-extrabold tracking-wide">ENGLISH</div>
            <div className="text-[10px] font-semibold uppercase tracking-[.3em] text-muted">AI TEACHER</div>
          </div>
        </div>

        <h1 className="mt-10 max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
          {tx('Ingliz tilini', 'Learn English')} <span className="h-grad">{tx('AI ustoz bilan', 'with an AI teacher')}</span> {tx('gapirib o‘rganing.', 'by speaking.')}
        </h1>
        <p className="mt-4 max-w-xl text-sm text-muted sm:text-base">
          {tx(
            'Ovozli suhbat, talaffuz tekshiruvi, A1–C1 darslar, uyga vazifa va shaxsiy natijalar — hammasi bitta joyda.',
            'Voice conversation, pronunciation scoring, A1–C1 lessons, homework checking and a personal dashboard — all in one place.'
          )}
        </p>

        <ul className="mt-8 space-y-3">
          {features.map(([icon, text]) => (
            <li key={text} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5">{icon}</span>
              <span className="text-muted">{text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex items-center gap-2">
          <button className="btn btn-sm" onClick={() => setLang(lang === 'uz' ? 'en' : 'uz')}>{lang === 'uz' ? 'UZ' : 'EN'}</button>
          <button className="btn btn-sm" onClick={toggle}>{theme === 'dark' ? '☀️' : '🌙'}</button>
          <span className="text-xs text-muted">{tx('Interfeys tili va mavzuni almashtiring', 'Switch interface language and theme')}</span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-center px-5 pb-14 pt-4 lg:pb-10">
        <div className="w-full max-w-md">
          <div className="card p-6 sm:p-7">
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-black/20 p-1">
              {(['login', 'register'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(''); }}
                  className={'rounded-lg px-3 py-2 text-sm font-semibold transition ' + (mode === m ? 'bg-gradient-to-r from-brand to-brand2 text-white shadow-glow' : 'text-muted hover:text-ink')}
                >
                  {m === 'login' ? t('signIn') : t('signUp')}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="label" htmlFor="name">{t('name')}</label>
                  <input id="name" className="input" value={name} onChange={e => setName(e.target.value)} placeholder={tx('Ismingiz', 'Your name')} autoComplete="name" required />
                </div>
              )}
              <div>
                <label className="label" htmlFor="email">{t('email')}</label>
                <input id="email" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
              </div>
              <div>
                <label className="label" htmlFor="password">{t('password')}</label>
                <input id="password" className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required />
              </div>

              {mode === 'register' && (
                <div>
                  <span className="label">{t('level')}</span>
                  <div className="flex flex-wrap gap-2">
                    {LEVELS.map(l => (
                      <button
                        type="button"
                        key={l}
                        onClick={() => setLevel(l)}
                        className={'btn btn-sm ' + (level === l ? 'border-brand/50 bg-brand/20 text-ink' : '')}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && <div className="rounded-xl border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad">{error}</div>}

              <button className="btn-primary w-full py-3" disabled={busy}>
                {busy && <Spinner />}
                {mode === 'login' ? t('signIn') : t('signUp')}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-muted">
              {mode === 'login' ? t('noAccount') : t('haveAccount')}{' '}
              <button className="font-semibold text-brand hover:underline" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
                {mode === 'login' ? t('signUp') : t('signIn')}
              </button>
            </p>
          </div>

          <p className="mx-auto mt-4 max-w-sm text-center text-[11px] leading-relaxed text-muted">
            {tx(
              'Ma’lumotlaringizni himoya qilamiz. Parol shifrlangan holda saqlanadi. Serverdagi AI kaliti brauzerga yuborilmaydi; xohlasangiz, Sozlamalarda o‘z shaxsiy Gemini kalitingizni faqat shu qurilmada saqlashingiz mumkin.',
              'Your data is protected. Passwords are hashed. The server AI key is never sent to the browser; you can optionally save your own Gemini key on this device in Settings.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
