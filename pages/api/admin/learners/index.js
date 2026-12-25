// O'quvchilar ro'yxati (qidiruv va saralash bilan)
import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { requireAdminApi } from '@/lib/auth';

const pub = (l) => ({
  id: l.id, username: l.username, name: l.name, active: l.active, locked: !!(l.lockedUntil && l.lockedUntil > new Date()),
  doneCount: l.doneCount, wrongCount: l.wrongCount, activeDays: l.activeDays,
  lastActiveAt: l.lastActiveAt, lastLoginAt: l.lastLoginAt, createdAt: l.createdAt,
});

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const q = String(req.query.q || '').trim();
    const sort = { recent: { lastActiveAt: { sort: 'desc', nulls: 'last' } }, new: { createdAt: 'desc' }, progress: { doneCount: 'desc' }, name: { name: 'asc' } }[req.query.sort] || { createdAt: 'desc' };
    const where = q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { username: { contains: q.toLowerCase() } }] } : {};
    const week = new Date(Date.now() - 7 * 864e5);
    const [rows, total, active7, new7, exTotal] = await Promise.all([
      prisma.learner.findMany({ where, orderBy: sort, take: 500, omit: { progress: true, passwordHash: true } }),
      prisma.learner.count(),
      prisma.learner.count({ where: { lastActiveAt: { gte: week } } }),
      prisma.learner.count({ where: { createdAt: { gte: week } } }),
      prisma.lesson.findMany({ where: { published: true }, select: { exercises: true } }).then((ls) => ls.reduce((a, l) => a + (Array.isArray(l.exercises) ? l.exercises.length : 0), 0)),
    ]);
    res.json({ learners: rows.map(pub), total, active7, new7, exTotal });
  },
});
