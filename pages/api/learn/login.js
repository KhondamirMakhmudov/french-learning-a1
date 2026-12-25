// O'quvchi kirishi. 5 ta noto'g'ri urinishdan keyin 15 daqiqaga qulflanadi.
import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { normUsername, checkPassword } from '@/lib/auth';
import { setLearnerCookie, publicLearner, rateLimit, MAX_FAILS, LOCK_MINUTES } from '@/lib/learnerSession';

const LOCKED = `Juda ko'p noto'g'ri urinish. ${LOCK_MINUTES} daqiqadan keyin qayta urinib ko'ring.`;

export default handler({
  async POST(req, res) {
    if (rateLimit(req, 'login', 30, 15 * 60e3)) return res.status(429).json({ error: LOCKED });
    const username = normUsername(req.body?.username);
    const l = username ? await prisma.learner.findUnique({ where: { username } }) : null;
    if (!l) { await checkPassword(req.body?.password, null); return res.status(401).json({ error: "Login yoki parol noto'g'ri." }); }
    if (l.lockedUntil && l.lockedUntil > new Date()) return res.status(423).json({ error: LOCKED });
    if (!(await checkPassword(req.body?.password, l.passwordHash))) {
      const fails = l.failedLogins + 1;
      await prisma.learner.update({ where: { id: l.id }, data: fails >= MAX_FAILS ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60e3) } : { failedLogins: fails } });
      return res.status(fails >= MAX_FAILS ? 423 : 401).json({ error: fails >= MAX_FAILS ? LOCKED : "Login yoki parol noto'g'ri." });
    }
    if (!l.active) return res.status(403).json({ error: 'Akkauntingiz bloklangan.' });
    await prisma.learner.update({ where: { id: l.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
    setLearnerCookie(res, l);
    res.json({ user: publicLearner(l), progress: l.progress });
  },
});
