import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getUserById } from './db.js';

const DEV_SECRET = 'dev-only-secret-change-me';

export function jwtSecret() {
  const s = (process.env.JWT_SECRET || '').trim();
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === 'production') {
    console.warn('[auth] JWT_SECRET is missing or too short — using an insecure fallback. Set JWT_SECRET in production.');
  }
  return DEV_SECRET;
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret(), { expiresIn: '30d' });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'auth_required', message: 'Please sign in first.' });
  try {
    const payload = jwt.verify(token, jwtSecret());
    const user = getUserById(payload.sub);
    if (!user) return res.status(401).json({ error: 'auth_invalid', message: 'Account not found.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'auth_invalid', message: 'Session expired. Please sign in again.' });
  }
}

export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    level: u.level,
    nativeLang: u.native_lang,
    theme: u.theme,
    voiceUri: u.voice_uri,
    rate: u.rate,
    xp: u.xp,
    streak: u.streak,
    lastActive: u.last_active,
    createdAt: u.created_at
  };
}
