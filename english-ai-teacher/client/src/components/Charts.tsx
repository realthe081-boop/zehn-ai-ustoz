import { useId } from 'react';

export interface BarPoint { label: string; value: number }

export function BarChart({ data, height = 150 }: { data: BarPoint[]; height?: number }) {
  const id = useId().replace(/:/g, '');
  const max = Math.max(1, ...data.map(d => d.value));
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => {
        const h = Math.max(4, Math.round((d.value / max) * (height - 30)));
        return (
          <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1.5" title={`${d.label}: ${d.value}`}>
            <div className="text-[10px] font-semibold text-muted opacity-0 transition group-hover:opacity-100">{d.value}</div>
            <div
              className="w-full max-w-[34px] rounded-t-lg bg-gradient-to-t from-brand to-brand2 transition-all duration-500 group-hover:brightness-125"
              style={{ height: h }}
              id={`${id}-${i}`}
            />
            <div className="text-[10px] text-muted">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}

export function LineChart({
  points, labels, height = 170, suffix = ''
}: { points: number[]; labels?: string[]; height?: number; suffix?: string }) {
  const id = useId().replace(/:/g, '');
  const w = 600;
  const h = height;
  const pad = 26;
  if (!points.length) {
    return <div className="flex h-40 items-center justify-center text-sm text-muted">—</div>;
  }
  const max = Math.max(100, ...points);
  const min = 0;
  const stepX = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0;
  const y = (v: number) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
  const x = (i: number) => pad + i * stepX;
  const coords = points.map((p, i) => `${x(i)},${y(p)}`).join(' ');
  const area = `${pad},${h - pad} ${coords} ${x(points.length - 1)},${h - pad}`;
  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="chart">
        <defs>
          <linearGradient id={`lg${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-brand))" stopOpacity="0.45" />
            <stop offset="100%" stopColor="rgb(var(--c-brand))" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f, i) => (
          <line key={i} x1={pad} x2={w - pad} y1={pad + f * (h - pad * 2)} y2={pad + f * (h - pad * 2)} stroke="rgb(var(--c-line) / .1)" strokeDasharray="4 5" />
        ))}
        <polygon points={area} fill={`url(#lg${id})`} />
        <polyline points={coords} fill="none" stroke="rgb(var(--c-brand2))" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p)} r="4" fill="rgb(var(--c-brand2))" stroke="rgb(var(--c-surface))" strokeWidth="2" />
            {(labels && labels[i]) && (
              <text x={x(i)} y={h - 6} textAnchor="middle" fontSize="9" fill="rgb(var(--c-muted))">{labels[i]}</text>
            )}
          </g>
        ))}
        <text x={pad} y={12} fontSize="10" fill="rgb(var(--c-muted))">{Math.round(max)}{suffix}</text>
      </svg>
    </div>
  );
}

export function Waveform({ active, bars = 5 }: { active: boolean; bars?: number }) {
  return (
    <span className="inline-flex h-6 items-center gap-[3px] align-middle">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={'w-[3px] rounded-full bg-current ' + (active ? 'wave-bar' : 'opacity-40')}
          style={{ height: 18, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
