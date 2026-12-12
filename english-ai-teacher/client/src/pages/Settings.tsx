import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, getGeminiKey, setGeminiKey } from '../lib/api';
import type { AiStatus } from '../lib/types';
import { useAuth } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { useToast } from '../lib/toast';
import { englishVoices, loadVoices, speak, ttsSupported, GEMINI_VOICES, getGeminiVoice, setGeminiVoice } from '../lib/speech';
import { Chip, PageHead, Spinner } from '../components/ui';

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const { t, tx, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const { push } = useToast();
  const nav = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [level, setLevel] = useState(user?.level || 'A2');
  const [voiceUri, setVoiceUri] = useState(user?.voiceUri || '');
  const [rate, setRate] = useState(user?.rate || 0.9);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<AiStatus | null>(null);
  const [personalKey, setPersonalKey] = useState(() => getGeminiKey());
  const [keyInput, setKeyInput] = useState('');
  const [keyBusy, setKeyBusy] = useState(false);
  const [geminiVoice, setGeminiVoiceState] = useState(() => getGeminiVoice());

  useEffect(() => {
    loadVoices().then(v => setVoices(englishVoices(v)));
    api.aiStatus().then(setAi).catch(() => {});
  }, []);

  async function save() {
    setBusy(true);
    try {
      const r = await api.updateProfile({ name, level, voiceUri, rate, theme, nativeLang: lang });
      setUser(r.user);
      push(tx('Sozlamalar saqlandi.', 'Settings saved.'), 'success');
    } catch (e) {
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setBusy(false);
    }
  }

  function changeTheme(next: 'dark' | 'light') {
    setTheme(next);
    api.updateProfile({ theme: next }).then(r => setUser(r.user)).catch(() => {});
  }

  function changeLang(next: 'uz' | 'en') {
    setLang(next);
    api.updateProfile({ nativeLang: next }).catch(() => {});
  }

  function changeGeminiVoice(id: string) {
    setGeminiVoice(id);
    setGeminiVoiceState(id);
  }

  async function saveKey() {
    const k = keyInput.trim();
    if (k.length < 20) {
      push(tx('Kalit juda qisqa. To‘liq kalitni nusxalang.', 'The key is too short. Copy the full key.'), 'error');
      return;
    }
    setGeminiKey(k);
    setKeyBusy(true);
    try {
      const r = await api.aiModels(true);
      if (!r.models.length) {
        setPersonalKey(k);
        setKeyInput('');
        push(tx(
          'Kalit saqlandi, lekin model ro‘yxatini hozir olib bo‘lmadi. Suhbatda qayta tekshiriladi.',
          'Key saved, but the model list is unavailable right now. It will be retried in chat.'
        ), 'info');
        api.aiStatus().then(setAi).catch(() => {});
        return;
      }
      setPersonalKey(k);
      setKeyInput('');
      push(tx('Kalit ishlaydi ✅ Model: ' + r.models[0], 'Key works ✅ Model: ' + r.models[0]), 'success');
      api.aiStatus().then(setAi).catch(() => {});
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) {
        setPersonalKey(k);
        setKeyInput('');
        push(tx('Kalit saqlandi, lekin internet yo‘qligi sababli tekshirilmadi.', 'Key saved but could not be verified (no internet).'), 'info');
        return;
      }
      setGeminiKey(null);
      setPersonalKey('');
      push(e instanceof ApiError ? e.message : 'Error', 'error');
    } finally {
      setKeyBusy(false);
    }
  }

  function clearKey() {
    setGeminiKey(null);
    setPersonalKey('');
    setKeyInput('');
    push(tx('Shaxsiy kalit o‘chirildi.', 'Personal key removed.'), 'info');
    api.aiStatus().then(setAi).catch(() => {});
  }

  return (
    <>
      <PageHead
        title={t('settings')}
        sub={tx('Profil, daraja, til, mavzu va ovoz sozlamalari.', 'Profile, level, language, theme and voice settings.')}
        right={<button className="btn-primary" onClick={save} disabled={busy}>{busy ? <Spinner /> : '💾'} {t('save')}</button>}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 font-bold">👤 {t('profile')}</h2>
          <div className="space-y-3">
            <div>
              <label className="label" htmlFor="sname">{t('name')}</label>
              <input id="sname" className="input" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="label">{t('email')}</label>
              <input className="input opacity-60" value={user?.email || ''} disabled />
            </div>
            <div>
              <span className="label">{t('level')}</span>
              <div className="flex flex-wrap gap-2">
                {['A1', 'A2', 'B1', 'B2', 'C1'].map(l => (
                  <button key={l} className={'btn btn-sm ' + (l === level ? 'border-brand/40 bg-brand/15' : '')} onClick={() => setLevel(l as typeof level)}>{l}</button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-muted">{tx('Darslar, vazifalar va AI javoblari shu darajaga moslashadi.', 'Lessons, homework and AI replies adapt to this level.')}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-muted">
              <div className="rounded-lg border border-line/10 p-2">⚡ {user?.xp ?? 0} XP</div>
              <div className="rounded-lg border border-line/10 p-2">🔥 {user?.streak ?? 0} {t('streakDays')}</div>
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-bold">🎨 {t('theme')} & {t('language')}</h2>
          <span className="label">{t('theme')}</span>
          <div className="grid grid-cols-2 gap-2">
            <button className={'btn ' + (theme === 'dark' ? 'border-brand/40 bg-brand/15' : '')} onClick={() => changeTheme('dark')}>🌙 {t('dark')}</button>
            <button className={'btn ' + (theme === 'light' ? 'border-brand/40 bg-brand/15' : '')} onClick={() => changeTheme('light')}>☀️ {t('light')}</button>
          </div>
          <span className="label mt-4">{t('language')}</span>
          <div className="grid grid-cols-2 gap-2">
            <button className={'btn ' + (lang === 'uz' ? 'border-brand/40 bg-brand/15' : '')} onClick={() => changeLang('uz')}>🇺🇿 O‘zbekcha</button>
            <button className={'btn ' + (lang === 'en' ? 'border-brand/40 bg-brand/15' : '')} onClick={() => changeLang('en')}>🇬🇧 English</button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {tx('Interfeys tili darhol o‘zgaradi. Dars mazmuni ingliz tilida, xato izohlari o‘zbek tilida beriladi.', 'The interface language changes instantly. Lesson content is in English, mistake explanations in Uzbek.')}
          </p>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-bold">🔊 {t('voiceSettings')}</h2>
          <label className="label" htmlFor="sgv">{tx('Tabiiy AI ovozi (Gemini)', 'Natural AI voice (Gemini)')}</label>
          <select id="sgv" className="input py-2.5" value={geminiVoice} onChange={e => changeGeminiVoice(e.target.value)}>
            {GEMINI_VOICES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn" onClick={() => speak('Hello! I am your English teacher. Let us practise together.', { rate, geminiVoice, engine: 'auto' })}>
              🎧 {tx('Tabiiy ovozni sinash', 'Test natural voice')}
            </button>
            <button className="btn" onClick={() => speak('Hi! This is the backup browser voice.', { rate, voiceURI: voiceUri || undefined, engine: 'browser' })}>
              ▶ {tx('Zaxira ovoz', 'Backup voice')}
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            {tx(
              'Gemini tabiiy inson ovozida gapiradi. Kalit kiritilmasa yoki jonli ovoz ishlamasa, avtomatik brauzer ovozi ishlatiladi.',
              'Gemini speaks with a natural human voice. Without a key or if live audio fails, the browser voice is used automatically.'
            )}
          </p>
          {!ai?.configured && !personalKey && (
            <p className="mt-1 text-[11px] text-warn">
              {tx('Tabiiy ovoz uchun pastda Gemini kalitini kiriting.', 'For the natural voice, enter your Gemini key below.')}
            </p>
          )}
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>{t('rate')}</span><span className="font-semibold">{rate.toFixed(2)}×</span>
            </div>
            <input type="range" min={0.6} max={1.3} step={0.05} value={rate} onChange={e => setRate(Number(e.target.value))} className="w-full accent-[rgb(var(--c-brand))]" />
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-xs text-muted">{tx('Brauzer ovozi (zaxira) sozlamalari', 'Browser voice (backup) settings')}</summary>
            <label className="label mt-2" htmlFor="sv">{t('teacherVoice')}</label>
            <select id="sv" className="input py-2.5" value={voiceUri} onChange={e => setVoiceUri(e.target.value)}>
              <option value="">{tx('Avtomatik', 'Automatic')}</option>
              {voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
            </select>
            {!ttsSupported && <p className="mt-2 text-[11px] text-warn">{tx('Brauzeringiz ovoz chiqarishni qo‘llamaydi.', 'Your browser does not support speech synthesis.')}</p>}
          </details>
        </section>

        <section className="card p-5">
          <h2 className="mb-2 font-bold">🔑 {tx('Shaxsiy Gemini kaliti', 'Personal Gemini key')}</h2>
          <p className="text-xs leading-relaxed text-muted">
            {tx(
              'Serverda kalit bo‘lmasa ham, AI shu kalit bilan ishlaydi. Kalit faqat shu brauzerda saqlanadi; server uni saqlamaydi va logga yozmaydi. Bepul kalit: ',
              'Even without a server key, AI works with this key. It is stored only in this browser; the server does not keep or log it. Free key: '
            )}
            <a className="text-brand underline" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/app/apikey</a>
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              className="input flex-1"
              placeholder="Gemini API kaliti (AIza... yoki AQ...)"
              autoComplete="off"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
            />
            <button className="btn-primary" onClick={saveKey} disabled={keyBusy}>
              {keyBusy ? <Spinner /> : '💾'} {tx('Saqlash', 'Save')}
            </button>
            <button className="btn" onClick={clearKey} disabled={keyBusy || !personalKey}>
              {tx('O‘chirish', 'Remove')}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Chip tone={personalKey ? 'good' : 'warn'}>
              {personalKey ? '● ' + tx('Shaxsiy kalit ulangan', 'Personal key connected') : '● ' + tx('Shaxsiy kalit yo‘q', 'No personal key')}
            </Chip>
            {personalKey && ai?.source === 'request' && <Chip tone="brand">{tx('Tekshirildi', 'Verified')}</Chip>}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            {tx(
              'Kalit saqlashda avtomatik tekshiriladi. Xavfsizlik: u faqat shu ilova serveri orqali Google’ga uzatiladi.',
              'The key is verified when saved. Security: it is sent to Google only through this app’s backend.'
            )}
          </p>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-bold">🤖 {t('aiStatus')}</h2>
          <div className="flex items-center gap-2">
            <Chip tone={ai?.configured ? 'good' : 'warn'}>{ai?.configured ? '● ' + t('configured') : '● ' + t('notConfigured')}</Chip>
            {ai?.source === 'request' && <Chip tone="brand">{tx('Shaxsiy kalit', 'Personal key')}</Chip>}
            {ai?.source === 'server' && <Chip>{tx('Server kaliti', 'Server key')}</Chip>}
            {ai?.lastUsedModel && <Chip tone="brand">{ai.lastUsedModel}</Chip>}
            {ai?.envModel && <Chip>{tx('Model', 'Model')}: {ai.envModel}</Chip>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {tx(
              'Serverdagi GEMINI_API_KEY brauzerga yuborilmaydi. Shaxsiy kalit esa faqat shu brauzerda saqlanadi va AI so‘rovlarida shu ilova serveri orqali ishlatiladi. Kalit bo‘lmasa, darslar offline ustoz bilan ishlaydi.',
              'The server GEMINI_API_KEY is never sent to the browser. A personal key is stored only in this browser and used through this app’s backend for AI requests. Without a key, lessons run with the offline tutor.'
            )}
          </p>
          {ai?.discovered && ai.discovered.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {ai.discovered.slice(0, 5).map(m => <span key={m} className="chip">{m}</span>)}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <button className="btn btn-sm" onClick={() => nav('/api-test')}>🔌 {t('apiTest')}</button>
            <button className="btn btn-sm" onClick={() => api.aiStatus().then(setAi)}>🔄 {t('refresh')}</button>
          </div>
        </section>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-bad/20 bg-bad/5 p-4">
        <div>
          <div className="text-sm font-semibold">{tx('Hisobdan chiqish', 'Sign out')}</div>
          <div className="text-xs text-muted">{t('signOutNote')}</div>
        </div>
        <button className="btn border-bad/30 text-bad" onClick={() => { logout(); nav('/auth'); }}>🚪 {t('logout')}</button>
      </div>
    </>
  );
}
