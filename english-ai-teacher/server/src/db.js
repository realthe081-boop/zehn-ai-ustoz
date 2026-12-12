import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '..', 'data.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'A2',
  native_lang TEXT NOT NULL DEFAULT 'uz',
  theme TEXT NOT NULL DEFAULT 'dark',
  voice_uri TEXT NOT NULL DEFAULT '',
  rate REAL NOT NULL DEFAULT 0.9,
  xp INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  last_active TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  meta TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id, created_at);

CREATE TABLE IF NOT EXISTS vocab (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  word TEXT NOT NULL,
  translation TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  UNIQUE(user_id, word),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS challenge_done (
  user_id INTEGER NOT NULL,
  day TEXT NOT NULL,
  key TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  done_at TEXT NOT NULL,
  PRIMARY KEY(user_id, day, key),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
`);

export const nowIso = () => new Date().toISOString();

export function dayKey(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}

export function getUserById(id) {
  return db.prepare('SELECT id, name, email, level, native_lang, theme, voice_uri, rate, xp, streak, last_active, created_at FROM users WHERE id = ?').get(id);
}

export function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email);
}

export function recordActivity(userId, { kind, ref = '', score = 0, xp = 0, meta = {} }) {
  const at = nowIso();
  db.prepare('INSERT INTO progress (user_id, kind, ref, score, xp, meta, created_at) VALUES (?,?,?,?,?,?,?)')
    .run(userId, kind, ref, Math.round(score), Math.round(xp), JSON.stringify(meta), at);

  const u = getUserById(userId);
  if (!u) return null;
  const today = dayKey();
  let streak = u.streak || 0;
  if (u.last_active !== today) {
    const yesterday = dayKey(new Date(Date.now() - 86400000));
    streak = u.last_active === yesterday ? streak + 1 : 1;
  } else if (streak === 0) {
    streak = 1;
  }
  const totalXp = (u.xp || 0) + Math.max(0, Math.round(xp));
  db.prepare('UPDATE users SET xp = ?, streak = ?, last_active = ? WHERE id = ?').run(totalXp, streak, today, userId);
  return { xp: totalXp, streak, lastActive: today };
}

export function addVocab(userId, word, translation = '') {
  try {
    db.prepare('INSERT OR IGNORE INTO vocab (user_id, word, translation, created_at) VALUES (?,?,?,?)')
      .run(userId, String(word).slice(0, 80), String(translation).slice(0, 160), nowIso());
  } catch {
    /* ignore duplicates */
  }
}

export function markChallenge(userId, key, xp = 0) {
  const day = dayKey();
  const res = db.prepare('INSERT OR IGNORE INTO challenge_done (user_id, day, key, xp, done_at) VALUES (?,?,?,?,?)')
    .run(userId, day, key, xp, nowIso());
  return res.changes > 0;
}

export function todaysChallenges(userId) {
  const day = dayKey();
  return db.prepare('SELECT key, xp, done_at FROM challenge_done WHERE user_id = ? AND day = ?').all(userId, day);
}
