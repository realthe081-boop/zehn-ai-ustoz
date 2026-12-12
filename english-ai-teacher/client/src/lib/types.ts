export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface User {
  id: number;
  name: string;
  email: string;
  level: Level;
  nativeLang: string;
  theme: 'dark' | 'light' | string;
  voiceUri: string;
  rate: number;
  xp: number;
  streak: number;
  lastActive?: string;
  createdAt?: string;
}

export interface Challenge {
  key: string;
  title: string;
  titleUz: string;
  icon: string;
  xp: number;
  path: string;
  done: boolean;
  doneAt?: string | null;
}

export interface Stats {
  lessonsCompleted: number;
  lessonsTotal: number;
  vocabLearned: number;
  streak: number;
  xp: number;
  pronunciationAvg: number;
  pronunciationTries: number;
  homeworkChecked: number;
  homeworkAvg: number;
  mistakesCount: number;
  speakingMinutes: number;
}

export interface LevelProgress { level: Level; completed: number; total: number; percent: number }
export interface WeekDay { day: string; count: number; score: number; xp: number }

export interface DashboardData {
  user: User;
  stats: Stats;
  levelProgress: LevelProgress[];
  currentLevel: LevelProgress;
  week: WeekDay[];
  challenges: Challenge[];
  challengesDone: number;
}

export interface ProgressData extends DashboardData {
  pronunciationHistory: { score: number; ref: string; created_at: string }[];
  homeworkHistory: { score: number; ref: string; errors: number; at: string }[];
  lessonHistory: { ref: string; score: number; created_at: string }[];
  recent: { kind: string; ref: string; score: number; xp: number; created_at: string }[];
}

export interface QuizQuestion { q: string; options: string[]; a: number; explain_uz?: string }
export interface VocabItem { word: string; uz: string; example?: string }
export interface DialogueLine { who: string; en: string; uz: string }

export interface LessonSection {
  key: string;
  title: string;
  body?: string;
  examples?: { en: string; uz?: string }[];
  quiz?: QuizQuestion[];
  items?: VocabItem[];
  lines?: DialogueLine[];
  text?: string;
  questions?: QuizQuestion[];
  prompts?: string[];
  prompt?: string;
  minWords?: number;
  passage?: string;
}

export interface Lesson {
  id: string;
  level: Level;
  levelName: string;
  title: string;
  subtitle: string;
  minutes: number;
  sections: LessonSection[];
}

export interface LessonMeta extends Omit<Lesson, 'sections'> { sections: string[] }

export interface CorrectionError { wrong: string; right: string; explain_uz: string }
export interface Correction {
  original?: string;
  corrected: string;
  errors: CorrectionError[];
  summary_uz?: string;
  score?: number;
  changed: boolean;
  engine?: string;
  model?: string;
}

export interface ChatReply {
  reply: string;
  correction: Correction;
  engine: 'gemini' | 'offline' | string;
  model?: string | null;
  aiConfigured?: boolean;
  aiError?: string | null;
  level?: Level;
  usage?: { used: number; limit: number; resetAt: number };
}

export interface PronWord { word: string; heard: string; correct: boolean; similarity: number }
export interface PronScore {
  score: number;
  words: PronWord[];
  missed: string[];
  note: string;
  tip_uz?: string | null;
  notice_uz?: string;
  xp?: number;
  streak?: number;
}

export interface HomeworkTask {
  id: string;
  type: string;
  prompt: string;
  expected?: string;
  target?: string;
  tts?: string;
  options?: string[];
  explain_uz?: string;
  minWords?: number;
}

export interface HomeworkResult {
  score: number;
  correct: boolean;
  corrected: string;
  feedback_uz: string;
  errors: CorrectionError[];
  engine?: string;
  detail?: PronScore;
  xpGained?: number;
  totalXp?: number;
  streak?: number;
}

export interface ListeningQuestion { q: string; options: string[]; a: number; explain_uz: string }
export interface ListeningExercise { title: string; passage: string; questions: ListeningQuestion[] }

export interface AiStatus {
  configured: boolean;
  source?: 'request' | 'server' | null;
  envModel: string | null;
  discovered: string[];
  discoveryError: string | null;
  lastUsedModel: string | null;
  usage: { used: number; limit: number; resetAt: number };
  liveApi?: { available: boolean; reason: string };
}

export interface AiTestResult {
  ok: boolean;
  model?: string;
  latencyMs?: number;
  reply?: string;
  engine?: string;
  code?: string;
  message?: string;
}

export interface ApiErrorShape { error?: string; message?: string; code?: string }
