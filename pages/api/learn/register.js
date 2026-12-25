// O'quvchi ro'yxatdan o'tishi: ism, login, parol. Brauzerdagi progress akkauntga ko'chiriladi.
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { normUsername, validUsername, MIN_PASSWORD } from '@/lib/auth';
import { hashPassword, setLearnerCookie, publicLearner, rateLimit } from '@/lib/learnerSession';
import { mergeProgress, progressSummary, hasProgress } from '@/lib/progress';

export default handler({
  async POST(req, res) {
    const { name, username: un, password, progress, website } = req.body || {};
    if (website) return res.status(400).json({ error: 'Xatolik' }); // bot tuzog'i (yashirin maydon)
    if (rateLimit(req, 'reg', 8, 3600e3)) return res.status(429).json({ error: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring." });
    const username = normUsername(un);
    if (!str(name).trim()) return res.status(400).json({ error: 'Ismingizni kiriting.' });
    if (str(name).trim().length > 60) return res.status(400).json({ error: 'Ism juda uzun.' });
    if (!validUsername(username)) return res.status(400).json({ error: "Login: 3–32 belgi, lotin harflari, raqamlar, nuqta, _ yoki -" });
    if (str(password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
    if (await prisma.learner.findUnique({ where: { username } })) return res.status(409).json({ error: 'Bu login band. Boshqasini tanlang.' });
    const p = mergeProgress({}, JSON.stringify(progress || {}).length < 400e3 ? progress : {});
    const l = await prisma.learner.create({
      data: {
        name: name.trim(), username, passwordHash: await hashPassword(password),
        progress: p, ...progressSummary(p), lastActiveAt: hasProgress(p) ? new Date() : null, lastLoginAt: new Date(),
      },
    });
    setLearnerCookie(res, l);
    res.json({ user: publicLearner(l), progress: p });
  },
});
