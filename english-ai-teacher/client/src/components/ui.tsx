import { useEffect, useId } from 'react';
import type { ReactNode } from 'react';

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={'inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ' + className}
      role="status"
      aria-label="loading"
    />
  );
}

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fadeUp">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}

export function StatCard({
  icon, label, value, sub, tone = 'brand'
}: { icon: string; label: string; value: ReactNode; sub?: string; tone?: 'brand' | 'good' | 'warn' | 'bad' }) {
  const tones: Record<string, string> = {
    brand: 'from-brand/25 to-brand2/10 text-brand',
    good: 'from-good/25 to-good/5 text-good',
    warn: 'from-warn/25 to-warn/5 text-warn',
    bad: 'from-bad/25 to-bad/5 text-bad'
  };
  return (
    <div className="card relative overflow-hidden p-4">
      <div className={'absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br blur-xl ' + tones[tone]} />
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
        <span className="text-base">{icon}</span>{label}
      </div>
      <div className="mt-2 text-2xl font-extrabold">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function ProgressBar({ percent, className = '' }: { percent: number; className?: string }) {
  return (
    <div className={'h-2 w-full overflow-hidden rounded-full bg-line/10 ' + className}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand to-brand2 transition-all duration-700"
        style={{ width: Math.max(0, Math.min(100, percent)) + '%' }}
      />
    </div>
  );
}

export function ScoreRing({ score, size = 132, label }: { score: number; size?: number; label?: string }) {
  const id = useId().replace(/:/g, '');
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const color = pct >= 80 ? 'rgb(var(--c-good))' : pct >= 60 ? 'rgb(var(--c-warn))' : 'rgb(var(--c-bad))';
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`ring${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-brand))" />
            <stop offset="100%" stopColor="rgb(var(--c-brand2))" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-line) / 0.12)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={`url(#ring${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          style={{ transition: 'stroke-dashoffset .9s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold" style={{ color }}>{Math.round(pct)}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label || '/100'}</span>
      </div>
    </div>
  );
}

export function Modal({
  open, onClose, title, children, wide = false
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className={'card w-full animate-popIn p-5 sm:p-6 ' + (wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">{title}</h3>
          <button className="btn btn-sm" onClick={onClose} aria-label="close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'good' | 'warn' | 'bad' | 'brand' }) {
  const tones: Record<string, string> = {
    default: '',
    good: 'text-good border-good/30 bg-good/10',
    warn: 'text-warn border-warn/30 bg-warn/10',
    bad: 'text-bad border-bad/30 bg-bad/10',
    brand: 'text-brand border-brand/30 bg-brand/10'
  };
  return <span className={'chip ' + tones[tone]}>{children}</span>;
}

export function Empty({ icon = '🌿', title, sub }: { icon?: string; title: string; sub?: string }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="text-4xl">{icon}</div>
      <div className="font-semibold">{title}</div>
      {sub && <div className="max-w-md text-sm text-muted">{sub}</div>}
    </div>
  );
}
