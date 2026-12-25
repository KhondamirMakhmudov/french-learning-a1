// Bitta o'quvchi: batafsil progress, bloklash, parolni tiklash, qulfni ochish, o'chirish
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { requireAdminApi, MIN_PASSWORD } from '@/lib/auth';
import { hashPassword } from '@/lib/learnerSession';
import { allLessons, getParts } from '@/lib/data';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const l = await prisma.learner.findUnique({ where: { id: String(req.query.id) } });
    if (!l) return res.status(404).json({ error: "O'quvchi topilmadi" });
    const p = l.progress || {};
    const done = p.done || {}, wrong = p.wrong || {}, days = p.days || {}, best = p.best || {};
    const [lessons, parts] = await Promise.all([allLessons(), getParts()]);
    const ls = lessons.map((x) => {
      const ids = x.x.map((e) => e.id);
      const d = ids.filter((id) => done[id]).length;
      const w = ids.filter((id) => wrong[id] && wrong[id].v).length;
      return { id: x.id, s: x.s, part: x.part, total: ids.length, done: d, wrong: w };
    });
    const byPart = parts.map((pt) => {
      const pl = ls.filter((x) => x.part === pt.n);
      return { n: pt.n, t: pt.t, total: pl.reduce((a, x) => a + x.total, 0), done: pl.reduce((a, x) => a + x.done, 0), best: best[pt.n] ?? best[String(pt.n)] ?? null };
    });
    const last30 = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(Date.now() - (29 - i) * 864e5);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { k, n: Number(days[k]) || 0 };
    });
    res.json({
      learner: { id: l.id, username: l.username, name: l.name, active: l.active, locked: !!(l.lockedUntil && l.lockedUntil > new Date()), createdAt: l.createdAt, lastActiveAt: l.lastActiveAt, lastLoginAt: l.lastLoginAt },
      byPart, lessons: ls.filter((x) => x.done || x.wrong), last30,
      goal: p.goal?.v || 20,
      totals: { done: l.doneCount, wrong: l.wrongCount, activeDays: l.activeDays, exercises: ls.reduce((a, x) => a + x.total, 0), finished: ls.filter((x) => x.total && x.done === x.total).length, lessons: ls.length, words: Object.values(p.cards || {}).filter((c) => c && c.b >= 3).length },
    });
  },
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    const id = String(req.query.id);
    const b = req.body || {};
    const data = {};
    if (b.active !== undefined) { data.active = !!b.active; if (!b.active) data.sessionVersion = { increment: 1 }; }
    if (b.password) {
      if (str(b.password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
      data.passwordHash = await hashPassword(b.password);
      data.sessionVersion = { increment: 1 };
      data.failedLogins = 0; data.lockedUntil = null;
    }
    if (b.unlock) { data.failedLogins = 0; data.lockedUntil = null; }
    if (b.resetProgress) Object.assign(data, { progress: {}, doneCount: 0, wrongCount: 0, activeDays: 0 });
    await prisma.learner.update({ where: { id }, data });
    res.json({ ok: true });
  },
  async DELETE(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    await prisma.learner.delete({ where: { id: String(req.query.id) } });
    res.json({ ok: true });
  },
});
