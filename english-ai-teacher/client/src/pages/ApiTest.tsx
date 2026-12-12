import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { AiStatus, AiTestResult } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { useToast } from '../lib/toast';
import { Chip, PageHead, Spinner } from '../components/ui';

export default function ApiTest() {
  const { t, tx } = useI18n();
  const { push } = useToast();
  const nav = useNavigate();
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState('Say hello to an English student in one short sentence.');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AiTestResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load(refresh = false) {
    try {
      const [st, md] = await Promise.all([
        api.aiStatus(),
        api.aiModels(refresh).catch(() => ({ models: [] }))
      ]);
      setStatus(st);
      setModels(md.models || []);
    } catch {
      push(tx('AI holatini olib bo‘lmadi.', 'Could not load AI status.'), 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function runTest() {
    setRunning(true);
    setResult(null);
    try {
      const r = await api.aiTest(prompt);
      setResult(r);
      push(r.ok ? tx('Gemini javob berdi ✅', 'Gemini responded ✅') : tx('Javob olinmadi', 'No response'), r.ok ? 'success' : 'error');
    } catch (e) {
      if (e instanceof ApiError) {
        setResult({ ok: false, message: e.message, code: e.code });
      } else {
        setResult({ ok: false, message: 'Error' });
      }
    } finally {
      setRunning(false);
      load();
    }
  }

  if (loading) {
    return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted"><Spinner className="text-brand" /> {t('loading')}</div>;
  }

  return (
    <>
      <PageHead
        title={t('apiTest')}
        sub={tx(
          'Gemini ulanishini tekshirish, model ro‘yxati va sozlash yo‘riqnomasi. Kalit faqat serverda ishlatiladi.',
          'Check the Gemini connection, list models and follow the setup guide. The key is used only on the server.'
        )}
        right={<button className="btn btn-sm" onClick={() => { setRefreshing(true); load(true); }} disabled={refreshing}>{refreshing ? <Spinner /> : '🔄'} {t('refresh')}</button>}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <section className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-auto font-bold">🔌 {t('aiStatus')}</h2>
              <Chip tone={status?.configured ? 'good' : 'warn'}>{status?.configured ? t('configured') : t('notConfigured')}</Chip>
              {status?.usage && <Chip>AI {status.usage.used}/{status.usage.limit}</Chip>}
            </div>

            {!status?.configured ? (
              <div className="mt-4 rounded-xl border border-warn/30 bg-warn/5 p-4 text-sm">
                <b className="text-warn">⚠️ {tx('AI kaliti topilmadi', 'AI key not found')}</b>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {tx(
                    'AI suhbat, uyga vazifa izohi va tinglash mashqlari hozir offline rejimda ishlaydi. Shaxsiy bepul Gemini kalitini Sozlamalardan kiriting yoki serverda GEMINI_API_KEY sozlang.',
                    'AI chat, homework feedback and listening exercises currently run in offline mode. Add a free personal Gemini key in Settings, or set GEMINI_API_KEY on the server.'
                  )}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="btn btn-sm border-brand/40 bg-brand/15" onClick={() => nav('/settings')}>🔑 {tx('Sozlamalarda kalit kiritish', 'Add key in Settings')}</button>
                  <a className="btn btn-sm" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">{tx('Bepul kalit olish', 'Get a free key')}</a>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-good/30 bg-good/5 p-4 text-sm">
                <b className="text-good">✅ Gemini {t('configured')}</b>
                <p className="mt-1 text-xs text-muted">
                  {status.source === 'request'
                    ? tx('Shaxsiy kalit shu brauzerdan olinmoqda. So‘rovlar server orqali ketadi, kalit serverda saqlanmaydi.', 'Using the personal key from this browser. Requests go through the server; the key is not stored there.')
                    : tx('Barcha AI funksiyalari server kaliti orqali ishlaydi. Kalit brauzerga yuborilmaydi.', 'All AI features use the server key. The key is never sent to the browser.')}
                </p>
              </div>
            )}

            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-line/10 p-2.5">
                <div className="text-muted">{tx('Oxirgi ishlatilgan model', 'Last used model')}</div>
                <div className="mt-0.5 font-semibold">{status?.lastUsedModel || '—'}</div>
              </div>
              <div className="rounded-lg border border-line/10 p-2.5">
                <div className="text-muted">{tx('Majburiy model (env)', 'Forced model (env)')}</div>
                <div className="mt-0.5 font-semibold">{status?.envModel || tx('Avtomatik tanlanadi', 'Auto-selected')}</div>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="font-bold">🧪 {t('runTest')}</h2>
            <p className="mt-1 text-xs text-muted">
              {tx('Serverdagi kalit orqali qisqa so‘rov yuboriladi va javob vaqti o‘lchanadi.', 'A short request is sent using the server key, and latency is measured.')}
            </p>
            <textarea className="input mt-3 min-h-[84px]" value={prompt} onChange={e => setPrompt(e.target.value)} />
            <button className="btn-primary mt-3" onClick={runTest} disabled={running}>
              {running ? <Spinner /> : '▶'} {running ? '...' : t('runTest')}
            </button>

            {result && (
              <div className={'mt-4 rounded-xl border p-4 text-sm ' + (result.ok ? 'border-good/30 bg-good/5' : 'border-bad/30 bg-bad/5')}>
                <div className="flex flex-wrap items-center gap-2">
                  <b className={result.ok ? 'text-good' : 'text-bad'}>{result.ok ? '✅ OK' : '❌ ' + (result.code || 'error')}</b>
                  {result.model && <Chip tone="brand">{result.model}</Chip>}
                  {typeof result.latencyMs === 'number' && <Chip>⏱ {result.latencyMs} ms</Chip>}
                  {result.engine && <Chip>{result.engine}</Chip>}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">{result.reply || result.message}</p>
              </div>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">📚 {tx('Mavjud modellar', 'Available models')}</h2>
              <span className="chip">{models.length}</span>
            </div>
            <p className="mt-1 text-xs text-muted">
              {tx('Server ListModels orqali mavjud modellarni aniqlaydi — eskirgan model nomlari kodga yozilmaydi.', 'The server discovers models via ListModels — no hard-coded, retired model names.')}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {models.length ? models.map(m => <span key={m} className="chip">{m}</span>) : (
                <span className="text-xs text-muted">{categoryHint(status)}</span>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-5 text-sm">
            <h2 className="font-bold">⚙️ {tx('Sozlash yo‘riqnomasi', 'Setup guide')}</h2>
            <ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-relaxed text-muted">
              <li>{tx('Google AI Studio’da bepul kalit oling: aistudio.google.com/app/apikey', 'Get a free key at aistudio.google.com/app/apikey')}</li>
              <li>{tx('Eng oson yo‘l: Sozlamalar → Shaxsiy Gemini kaliti → kalitni qo‘yib Saqlash. Server sozlash shart emas.', 'Easiest: Settings → Personal Gemini key → paste and Save. No server setup needed.')}</li>
              <li>{tx('Yoki serverda: loyiha ildizida .env yarating va GEMINI_API_KEY=... hamda JWT_SECRET=... yozing.', 'Or on the server: create .env in the project root with GEMINI_API_KEY=... and JWT_SECRET=...')}</li>
              <li>{tx('Serverni qayta ishga tushiring: npm --prefix server start', 'Restart the server: npm --prefix server start')}</li>
            </ol>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-black/40 p-3 text-[11px] text-good">{`GEMINI_API_KEY=YOUR_API_KEY
JWT_SECRET=long-random-string
# optional
GEMINI_MODEL=
AI_HOURLY_LIMIT=60`}</pre>
            <p className="mt-2 text-[11px] text-muted">
              {tx('.env faylini hech qachon git’ga yoki frontendga qo‘shmang.', 'Never commit .env or ship it to the frontend.')}
            </p>
          </section>

          <section className="card p-5 text-xs text-muted">
            <h2 className="mb-2 text-sm font-bold text-ink">🔒 {tx('Xavfsizlik', 'Security')}</h2>
            <ul className="list-inside list-disc space-y-1.5 leading-relaxed">
              <li>{tx('Barcha AI so‘rovlar shu ilova serveri orqali ketadi.', 'All AI requests go through this app’s backend.')}</li>
              <li>{tx('Shaxsiy kalit faqat brauzerda saqlanadi, serverda saqlanmaydi va logga yozilmaydi.', 'A personal key is stored only in the browser; the server does not store or log it.')}</li>
              <li>{tx('Parollar bcrypt bilan shifrlanadi.', 'Passwords are hashed with bcrypt.')}</li>
              <li>{tx('JWT token 30 kun amal qiladi.', 'JWT tokens last 30 days.')}</li>
              <li>{tx('Soatiga AI limiti: ' + (status?.usage.limit || 60) + ' so‘rov.', 'AI limit per hour: ' + (status?.usage.limit || 60) + ' requests.')}</li>
            </ul>
          </section>

          <section className="card p-5 text-xs text-muted">
            <h2 className="mb-1 text-sm font-bold text-ink">🎙️ Gemini Live API</h2>
            <p className="leading-relaxed">
              {tx(
                'Real vaqtli ovoz uchun brauzer Web Speech API (STT/TTS) ishlatiladi, javoblar serverdagi Gemini’dan olinadi. To‘liq “Live” WebSocket rejimi alohida backend token xizmatini talab qiladi.',
                'Real-time voice uses the browser Web Speech API (STT/TTS) with replies from server-side Gemini. Full “Live” WebSocket mode requires a dedicated backend token service.'
              )}
            </p>
            {status?.liveApi?.reason && <p className="mt-2 text-[10px] opacity-70">{status.liveApi.reason}</p>}
          </section>
        </aside>
      </div>
    </>
  );
}

function categoryHint(status: AiStatus | null): string {
  if (!status?.configured) return 'Kalit sozlanganda model ro‘yxati shu yerda ko‘rinadi.';
  if (status.discoveryError) return 'Model ro‘yxatini olishda xatolik: ' + status.discoveryError;
  return 'Model ro‘yxati hozircha bo‘sh. “Yangilash” tugmasini bosing.';
}
