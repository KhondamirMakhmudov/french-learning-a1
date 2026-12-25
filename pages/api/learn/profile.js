// O'quvchi profili: ism va parolni o'zgartirish, akkauntni o'chirish
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { MIN_PASSWORD, checkPassword } from '@/lib/auth';
import { getLearner, hashPassword, setLearnerCookie, clearLearnerCookie, publicLearner } from '@/lib/learnerSession';

export default handler({
  async PUT(req, res) {
    const l = await getLearner(req);
    if (!l) return res.status(401).json({ error: 'Qayta kiring' });
    const { name, currentPassword, newPassword } = req.body || {};
    const data = {};
    if (name !== undefined) { if (!str(name).trim()) return res.status(400).json({ error: 'Ismingizni kiriting.' }); data.name = name.trim().slice(0, 60); }
    if (newPassword) {
      if (!(await checkPassword(currentPassword, l.passwordHash))) return res.status(400).json({ error: "Joriy parol noto'g'ri." });
      if (str(newPassword).length < MIN_PASSWORD) return res.status(400).json({ error: `Yangi parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
      data.passwordHash = await hashPassword(newPassword);
      data.sessionVersion = { increment: 1 }; // boshqa qurilmalardan chiqariladi
    }
    const saved = await prisma.learner.update({ where: { id: l.id }, data });
    if (newPassword) setLearnerCookie(res, saved); // shu qurilmada qolasiz
    res.json({ user: publicLearner(saved) });
  },
  async DELETE(req, res) {
    const l = await getLearner(req);
    if (!l) return res.status(401).json({ error: 'Qayta kiring' });
    if (!(await checkPassword(req.body?.password, l.passwordHash))) return res.status(400).json({ error: "Parol noto'g'ri." });
    await prisma.learner.delete({ where: { id: l.id } });
    clearLearnerCookie(res);
    res.json({ ok: true });
  },
});
