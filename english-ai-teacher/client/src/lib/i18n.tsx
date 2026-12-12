import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Lang = 'uz' | 'en';

const DICT = {
  appName: ['ENGLISH AI TEACHER', 'ENGLISH AI TEACHER'],
  dashboard: ['Bosh sahifa', 'Dashboard'],
  voice: ['Ovozli ustoz', 'Voice tutor'],
  pronunciation: ['Talaffuz', 'Pronunciation'],
  lessons: ['Darslar', 'Lessons'],
  homework: ['Uyga vazifa', 'Homework'],
  chat: ['AI suhbat', 'AI chat'],
  progress: ['Natijalar', 'Progress'],
  challenges: ['Kunlik topshiriq', 'Challenges'],
  settings: ['Sozlamalar', 'Settings'],
  apiTest: ['AI kalit testi', 'API test'],
  logout: ['Chiqish', 'Log out'],
  menu: ['Menyu', 'Menu'],
  close: ['Yopish', 'Close'],
  loading: ['Yuklanmoqda...', 'Loading...'],
  save: ['Saqlash', 'Save'],
  saving: ['Saqlanmoqda...', 'Saving...'],
  saved: ['Saqlandi', 'Saved'],
  cancel: ['Bekor qilish', 'Cancel'],
  next: ['Keyingi', 'Next'],
  prev: ['Oldingi', 'Previous'],
  retry: ['Qayta urinish', 'Try again'],
  refresh: ['Yangilash', 'Refresh'],
  error: ['Xatolik', 'Error'],
  start: ['Boshlash', 'Start'],
  stop: ['To\'xtatish', 'Stop'],
  listen: ['Tinglash', 'Listen'],
  listenSlow: ['Sekin tinglash', 'Listen slowly'],
  speak: ['Gapirish', 'Speak'],
  record: ['Gapiring', 'Record'],
  recording: ['Tinglanmoqda...', 'Listening...'],
  stopRecording: ['To\'xtatish', 'Stop'],
  check: ['Tekshirish', 'Check'],
  checking: ['Tekshirilmoqda...', 'Checking...'],
  correct: ['To\'g\'ri', 'Correct'],
  wrong: ['Xato', 'Wrong'],
  yourAnswer: ['Sizning javobingiz', 'Your answer'],
  score: ['Ball', 'Score'],
  xp: ['XP', 'XP'],
  streak: ['Seriya', 'Streak'],
  level: ['Daraja', 'Level'],
  minutes: ['daqiqa', 'min'],
  words: ['so\'z', 'words'],
  done: ['Bajarildi', 'Done'],
  aiOn: ['Gemini AI ulangan', 'Gemini AI connected'],
  aiOff: ['Offline ustoz rejimi', 'Offline tutor mode'],
  offlineNote: ['Kalit yo\'q — darslar offline ustoz bilan ishlaydi.', 'No key — lessons run with the offline tutor.'],
  micUnsupported: ['Brauzeringiz mikrofonni tanimaydi. Chrome yoki Edge ishlatib ko\'ring, yoki matn yozing.', 'This browser cannot recognise speech. Use Chrome/Edge or type instead.'],
  micDenied: ['Mikrofon ruxsati yopilgan. Manzil yonidagi 🔒 belgisidan mikrofonni yoqing.', 'Microphone permission is blocked. Allow it from the 🔒 icon in the address bar.'],
  textFallback: ['Matn bilan mashq qilish', 'Practise with text'],
  back: ['Orqaga', 'Back'],
  open: ['Ochish', 'Open'],
  completed: ['Yakunlangan', 'Completed'],
  complete: ['Yakunlash', 'Complete'],
  continue: ['Davom etish', 'Continue'],
  notFound: ['Topilmadi', 'Not found'],
  email: ['Email', 'Email'],
  password: ['Parol', 'Password'],
  name: ['Ism', 'Name'],
  signIn: ['Kirish', 'Sign in'],
  signUp: ['Ro\'yxatdan o\'tish', 'Create account'],
  haveAccount: ['Hisobingiz bormi?', 'Already have an account?'],
  noAccount: ['Hisobingiz yo\'qmi?', 'No account yet?'],
  profile: ['Profil', 'Profile'],
  theme: ['Mavzu', 'Theme'],
  dark: ['Tungi', 'Dark'],
  light: ['Kunduzgi', 'Light'],
  language: ['Til', 'Language'],
  voiceSettings: ['Ovoz sozlamalari', 'Voice settings'],
  teacherVoice: ['Ustoz ovozi', 'Teacher voice'],
  rate: ['Gapirish tezligi', 'Speech rate'],
  testVoice: ['Ovozni sinash', 'Test voice'],
  autoSpeak: ['AI javobini ovozda o\'qish', 'Speak AI replies'],
  today: ['Bugun', 'Today'],
  quickStart: ['Tez boshlash', 'Quick start'],
  weekly: ['Haftalik faollik', 'Weekly activity'],
  todaysChallenges: ['Bugungi topshiriqlar', 'Today\'s challenges'],
  noData: ['Ma\'lumot yo\'q', 'No data yet'],
  send: ['Yuborish', 'Send'],
  newChat: ['Yangi suhbat', 'New chat'],
  interrupt: ['To\'xtatish', 'Interrupt'],
  thinking: ['Ustoz o\'ylayapti...', 'Teacher is thinking...'],
  correction: ['Tuzatish', 'Correction'],
  explain: ['Izoh', 'Explanation'],
  aiStatus: ['AI holati', 'AI status'],
  configured: ['Sozlangan', 'Configured'],
  notConfigured: ['Sozlanmagan', 'Not configured'],
  usage: ['Limit', 'Usage'],
  runTest: ['Sinov yuborish', 'Run test'],
  latency: ['Javob vaqti', 'Latency'],
  allDone: ['Hammasi bajarildi!', 'All done!'],
  earnedXp: ['Yig\'ilgan XP', 'XP earned'],
  streakDays: ['kunlik seriya', 'day streak'],
  lessonsDone: ['Yakunlangan darslar', 'Lessons completed'],
  vocabLearned: ['O\'rganilgan so\'zlar', 'Vocabulary'],
  pronAvg: ['O\'rtacha talaffuz', 'Pronunciation avg'],
  speakingTime: ['Gapirish vaqti', 'Speaking time'],
  homeworkChecked: ['Tekshirilgan vazifa', 'Homework checked'],
  mistakes: ['Xatolar soni', 'Mistakes'],
  mistakesCount: ['Xato', 'mistakes'],
  levelProgress: ['Daraja bo\'yicha', 'Level progress'],
  recentActivity: ['So\'nggi faollik', 'Recent activity'],
  pronunciationHistory: ['Talaffuz tarixi', 'Pronunciation history'],
  homeworkHistory: ['Vazifa tarixi', 'Homework history'],
  target: ['Maqsad gap', 'Target sentence'],
  yourSpeech: ['Sizning gapingiz', 'Your speech'],
  missedWords: ['Aniq eshitilmagan so\'zlar', 'Unclear words'],
  repeat: ['Yana takrorlang', 'Repeat again'],
  signOutNote: ['Barcha natijalar hisobingizda saqlanadi.', 'All progress is saved to your account.']
} as const;

export type TKey = keyof typeof DICT;

const LangCtx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
  tx: (uz: string, en: string) => string;
} | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try { return localStorage.getItem('eat_lang') === 'en' ? 'en' : 'uz'; } catch { return 'uz'; }
  });

  useEffect(() => {
    try { localStorage.setItem('eat_lang', lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const t = useCallback((k: TKey) => DICT[k][lang === 'uz' ? 0 : 1], [lang]);
  const tx = useCallback((uz: string, en: string) => (lang === 'uz' ? uz : en), [lang]);

  const value = useMemo(() => ({ lang, setLang, t, tx }), [lang, setLang, t, tx]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useI18n() {
  const ctx = useContext(LangCtx);
  if (!ctx) throw new Error('useI18n must be used within LangProvider');
  return ctx;
}
