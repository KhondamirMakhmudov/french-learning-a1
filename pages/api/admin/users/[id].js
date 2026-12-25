// Foydalanuvchini tahrirlash, bloklash, parolini tiklash, o'chirish (faqat ADMIN).
// O'zingizni bloklash/o'chirish/rolini tushirish mumkin emas; kamida bitta faol ADMIN qolishi shart.
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { requireAdminApi, hashPassword, normUsername, validUsername, publicUser, MIN_PASSWORD, ROLES } from '@/lib/auth';

const otherActiveAdmins = (id) => prisma.adminUser.count({ where: { role: ROLES.ADMIN, active: true, NOT: { id } } });

export default handler({
  async PUT(req, res) {
    const me = await requireAdminApi(req, res, { role: ROLES.ADMIN });
    if (!me) return;
    const id = String(req.query.id);
    const u = await prisma.adminUser.findUnique({ where: { id } });
    if (!u) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
    const b = req.body || {};
    const data = {};
    let kick = false;
    if (b.name !== undefined) { if (!str(b.name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' }); data.name = b.name.trim(); }
    if (b.username !== undefined) { const username = normUsername(b.username); if (!validUsername(username)) return res.status(400).json({ error: "Login noto'g'ri: 3–32 belgi, lotin harflari, raqamlar, . _ -" }); data.username = username; }
    if (b.role !== undefined) {
      const role = b.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.EDITOR;
      if (role !== u.role) {
        if (id === me.id) return res.status(400).json({ error: "O'zingizning rolingizni o'zgartira olmaysiz." });
        if (u.role === ROLES.ADMIN && !(await otherActiveAdmins(id))) return res.status(400).json({ error: 'Kamida bitta admin qolishi kerak.' });
        data.role = role;
      }
    }
    if (b.active !== undefined && !!b.active !== u.active) {
      if (id === me.id) return res.status(400).json({ error: "O'zingizni bloklay olmaysiz." });
      if (!b.active && u.role === ROLES.ADMIN && !(await otherActiveAdmins(id))) return res.status(400).json({ error: 'Kamida bitta faol admin qolishi kerak.' });
      data.active = !!b.active;
      if (!b.active) kick = true;
    }
    if (b.password) {
      if (str(b.password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
      data.passwordHash = await hashPassword(b.password);
      data.failedLogins = 0; data.lockedUntil = null;
      kick = true;
    }
    if (b.unlock) { data.failedLogins = 0; data.lockedUntil = null; }
    if (kick && id !== me.id) data.sessionVersion = { increment: 1 }; // uning ochiq sessiyalari darhol yopiladi
    const saved = await prisma.adminUser.update({ where: { id }, data });
    res.json(publicUser(saved));
  },
  async DELETE(req, res) {
    const me = await requireAdminApi(req, res, { role: ROLES.ADMIN });
    if (!me) return;
    const id = String(req.query.id);
    if (id === me.id) return res.status(400).json({ error: "O'zingizni o'chira olmaysiz." });
    const u = await prisma.adminUser.findUnique({ where: { id } });
    if (!u) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
    if (u.role === ROLES.ADMIN && u.active && !(await otherActiveAdmins(id))) return res.status(400).json({ error: 'Kamida bitta faol admin qolishi kerak.' });
    await prisma.adminUser.delete({ where: { id } });
    res.json({ ok: true });
  },
});
