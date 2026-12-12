import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type Kind = 'info' | 'success' | 'error';

interface ToastItem { id: number; message: string; kind: Kind }

const ToastCtx = createContext<{ push: (message: string, kind?: Kind) => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(1);

  const push = useCallback((message: string, kind: Kind = 'info') => {
    const id = idRef.current++;
    setItems(prev => [...prev.slice(-3), { id, message, kind }]);
    window.setTimeout(() => {
      setItems(prev => prev.filter(t => t.id !== id));
    }, 3800);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2 px-4">
        {items.map(t => (
          <div
            key={t.id}
            className={
              'pointer-events-auto animate-popIn max-w-md rounded-xl border px-4 py-3 text-sm font-medium shadow-card backdrop-blur-xl ' +
              (t.kind === 'success'
                ? 'border-good/30 bg-good/15 text-good'
                : t.kind === 'error'
                  ? 'border-bad/30 bg-bad/15 text-bad'
                  : 'border-brand/30 bg-panel/90 text-ink')
            }
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
