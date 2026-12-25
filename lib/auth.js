// Admin panelga kirish: o'zimizning login + parol tizimimiz (NextAuth Credentials, JWT sessiya).
// - Parollar bcrypt bilan saqlanadi.
// - 5 marta noto'g'ri urinishdan keyin akkaunt 15 daqiqaga qulflanadi.
// - Har bir so'rovda foydalanuvchi bazadan tekshiriladi: bloklangan yoki paroli o'zgargan bo'lsa, sessiya darhol bekor.
import CredentialsProvider from 'next-auth/providers/credentials';
import { getServerSession } from 'next-auth/next';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from './prisma';

import { ROLES, MIN_PASSWORD, USERNAME_RE } from './authShared';
export { ROLES, MIN_PASSWORD, USERNAME_RE };
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;
// Mavjud bo'lmagan login uchun ham bir xil vaqt sarflash (login bor-yo'qligini bildirmaslik uchun)
const DUMMY_HASH = '$2a$12$5oZxMUZDc3OvlEUdyIgst.0eaVNQNs8V0EhlJTacpuefm6LXpkMHW';

export const hashPassword = (pw) => bcrypt.hash(pw, 12);
export const checkPassword = (pw, hash) => bcrypt.compare(pw || '', hash || DUMMY_HASH);
export const normUsername = (u) => String(u || '').trim().toLowerCase();
export const validUsername = (u) => USERNAME_RE.test(u);
export const publicUser = (u) => ({
  id: u.id, username: u.username, name: u.name, role: u.role, active: u.active,
  lastLoginAt: u.lastLoginAt, createdAt: u.createdAt,
  locked: !!(u.lockedUntil && u.lockedUntil > new Date()),
});

export function safeEqual(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Login va parol',
      credentials: { username: { type: 'text' }, password: { type: 'password' } },
      async authorize(c) {
        const username = normUsername(c?.username);
        const user = username ? await prisma.adminUser.findUnique({ where: { username } }) : null;
        if (!user) { await checkPassword(c?.password, DUMMY_HASH); return null; }
        if (user.lockedUntil && user.lockedUntil > new Date()) throw new Error('Locked');
        const ok = await checkPassword(c?.password, user.passwordHash);
        if (!ok) {
          const fails = user.failedLogins + 1;
          await prisma.adminUser.update({
            where: { id: user.id },
            data: fails >= MAX_FAILS
              ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60000) }
              : { failedLogins: fails },
          });
          if (fails >= MAX_FAILS) throw new Error('Locked');
          return null;
        }
        if (!user.active) throw new Error('Blocked');
        await prisma.adminUser.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
        return { id: user.id, name: user.name, username: user.username, role: user.role, sv: user.sessionVersion };
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 7 * 24 * 3600 },
  pages: { signIn: '/admin/login', error: '/admin/login' },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) Object.assign(token, { uid: user.id, role: user.role, sv: user.sv, name: user.name, username: user.username });
      if (trigger === 'update' && session?.name) token.name = session.name;
      return token;
    },
    async session({ session, token }) {
      session.user = { id: token.uid, name: token.name, username: token.username, role: token.role, sv: token.sv };
      return session;
    },
  },
};

// Sessiyani bazadagi foydalanuvchi bilan solishtiradi. role='ADMIN' bo'lsa faqat adminlar o'tadi.
async function resolve(req, res, role) {
  const s = await getServerSession(req, res, authOptions);
  if (!s?.user?.id) return { status: 401 };
  const user = await prisma.adminUser.findUnique({ where: { id: s.user.id } });
  if (!user || !user.active || user.sessionVersion !== s.user.sv) return { status: 401 };
  if (role === ROLES.ADMIN && user.role !== ROLES.ADMIN) return { status: 403, user };
  return { status: 200, user, session: s };
}

// API route'lar uchun. Qaytaradi: foydalanuvchi yoki null (javob allaqachon yuborilgan).
export async function requireAdminApi(req, res, opts = {}) {
  const r = await resolve(req, res, opts.role);
  if (r.status === 401) { res.status(401).json({ error: 'Qayta kiring' }); return null; }
  if (r.status === 403) { res.status(403).json({ error: 'Bu amal faqat admin uchun' }); return null; }
  return r.user;
}

// Admin sahifalari uchun getServerSideProps. Faqat admin sahifalari: requireAdminPage.admin
export async function requireAdminPage(ctx, opts = {}) {
  const r = await resolve(ctx.req, ctx.res, opts.role);
  if (r.status === 401) return { redirect: { destination: '/admin/login', permanent: false } };
  if (r.status === 403) return { redirect: { destination: '/admin?denied=1', permanent: false } };
  return { props: { me: JSON.parse(JSON.stringify(publicUser(r.user))) } };
}
requireAdminPage.admin = (ctx) => requireAdminPage(ctx, { role: ROLES.ADMIN });

export const adminCount = () => prisma.adminUser.count();
// Sessiya haqiqatan ham amal qiladimi (bloklanmagan, paroli o'zgarmagan)?
export const hasValidSession = async (req, res) => (await resolve(req, res)).status === 200;
