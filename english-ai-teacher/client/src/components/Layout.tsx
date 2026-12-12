import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { api } from '../lib/api';
import { Waveform } from './Charts';
import type { TKey } from '../lib/i18n';

const NAV: { to: string; key: TKey; icon: string }[] = [
  { to: '/', key: 'dashboard', icon: '🏠' },
  { to: '/voice', key: 'voice', icon: '🎙️' },
  { to: '/pronunciation', key: 'pronunciation', icon: '🗣️' },
  { to: '/lessons', key: 'lessons', icon: '📚' },
  { to: '/homework', key: 'homework', icon: '📝' },
  { to: '/chat', key: 'chat', icon: '💬' },
  { to: '/progress', key: 'progress', icon: '📈' },
  { to: '/challenges', key: 'challenges', icon: '🏆' },
  { to: '/settings', key: 'settings', icon: '⚙️' },
  { to: '/api-test', key: 'apiTest', icon: '🔌' }
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand2 text-lg shadow-glow">🎓</div>
      <div className="leading-tight">
        <div className="text-sm font-extrabold tracking-wide">ENGLISH</div>
        <div className="text-[10px] font-semibold uppercase tracking-[.22em] text-muted">AI TEACHER</div>
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [aiOn, setAiOn] = useState<boolean | null>(null);
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  useEffect(() => {
    let alive = true;
    api.aiStatus().then(s => { if (alive) setAiOn(s.configured); }).catch(() => { if (alive) setAiOn(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const initials = (user?.name || '?').slice(0, 1).toUpperCase();

  const side = (
    <div className="flex h-full flex-col p-4">
      <div className="mb-6 px-1"><Brand /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => 'nav-item ' + (isActive ? 'on' : '')}
          >
            <span className="text-base">{item.icon}</span>
            <span>{t(item.key)}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-4 space-y-3 border-t border-line/10 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand2 text-sm font-bold text-white">{initials}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{user?.name}</div>
            <div className="text-[11px] text-muted">{user?.level} • {user?.xp ?? 0} XP</div>
          </div>
        </div>
        <button className="btn w-full justify-start text-bad" onClick={() => { logout(); nav('/auth'); }}>
          <span>🚪</span>{t('logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-full lg:pl-[260px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-line/10 bg-panel/60 backdrop-blur-2xl lg:block">
        {side}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[290px] animate-fadeUp border-r border-line/10 bg-panel shadow-2xl">
            {side}
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-line/10 bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <button className="btn btn-sm lg:hidden" onClick={() => setOpen(true)} aria-label={t('menu')}>☰</button>
          <div className="lg:hidden"><Brand /></div>

          <div className="ml-auto flex items-center gap-2">
            <span
              className={'chip hidden sm:inline-flex ' + (aiOn ? 'border-good/30 text-good' : 'border-warn/30 text-warn')}
              title={aiOn ? t('aiOn') : t('offlineNote')}
            >
              <span className={'h-2 w-2 rounded-full ' + (aiOn ? 'bg-good' : 'bg-warn')} />
              {aiOn ? 'Gemini' : 'Offline'}
              <Waveform active={Boolean(aiOn)} bars={3} />
            </span>

            <span className="chip" title={t('streak')}>🔥 {user?.streak ?? 0}</span>
            <span className="chip hidden sm:inline-flex" title={t('xp')}>⚡ {user?.xp ?? 0}</span>

            <button
              className="btn btn-sm"
              onClick={() => setLang(lang === 'uz' ? 'en' : 'uz')}
              title={t('language')}
            >
              {lang === 'uz' ? 'UZ' : 'EN'}
            </button>
            <button className="btn btn-sm" onClick={toggle} title={t('theme')}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <NavLink to="/settings" className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand2 text-sm font-bold text-white">
              {initials}
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
        <Outlet />
      </main>
    </div>
  );
}
