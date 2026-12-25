// O'quvchi sessiyasi: imzolangan httpOnly cookie (admin sessiyasidan butunlay alohida).
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

const COOKIE = 'fga_l';
const MAX_AGE = 90 * 24 * 3600; // 90 kun
export const LOCK_MINUTES = 15;
export const MAX_FAILS = 5;
const secret = () => crypto.createHash('sha256').update(String(process.env.NEXTAUTH_SECRET || 'dev-secret') + ':learner').digest();
const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

export function setLearnerCookie(res, learner) {
  const payload = b64(JSON.stringify({ id: learner.id, sv: learner.sessionVersion, exp: Date.now() + MAX_AGE * 1000 }));
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${payload}.${sign(payload)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`);
}
export function clearLearnerCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

function readCookie(req) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [payload, sig] = raw.slice(COOKIE.length + 1).split('.');
  if (!payload || !sig) return null;
  const good = Buffer.from(sign(payload)), got = Buffer.from(sig);
  if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return null;
  try {
    const d = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return d.exp > Date.now() ? d : null;
  } catch (e) { return null; }
}

// Joriy o'quvchi (bloklangan yoki paroli o'zgargan bo'lsa null)
export async function getLearner(req) {
  const c = readCookie(req);
  if (!c?.id) return null;
  const l = await prisma.learner.findUnique({ where: { id: c.id } });
  if (!l || !l.active || l.sessionVersion !== c.sv) return null;
  return l;
}

export const publicLearner = (l) => ({ id: l.id, username: l.username, name: l.name, createdAt: l.createdAt });

// Juda oddiy, xotiradagi cheklov (serverless'da taxminiy, lekin ommaviy urinishlarni sekinlashtiradi)
const hits = new Map();
export function rateLimit(req, key, max, windowMs) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const k = `${key}:${ip}`, now = Date.now();
  const h = (hits.get(k) || []).filter((t) => now - t < windowMs);
  h.push(now); hits.set(k, h);
  if (hits.size > 5000) hits.clear();
  return h.length > max;
}

export const hashPassword = (pw) => bcrypt.hash(pw, 11);
export const checkPassword = (pw, hash) => bcrypt.compare(pw || '', hash);
