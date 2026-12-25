// Adminlar ro'yxati va yangi foydalanuvchi qo'shish (faqat ADMIN)
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { requireAdminApi, hashPassword, normUsername, validUsername, publicUser, MIN_PASSWORD, ROLES } from '@/lib/auth';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res, { role: ROLES.ADMIN }))) return;
    const users = await prisma.adminUser.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(users.map(publicUser));
  },
  async POST(req, res) {
    if (!(await requireAdminApi(req, res, { role: ROLES.ADMIN }))) return;
    const { name, username: un, password, role } = req.body || {};
    const username = normUsername(un);
    if (!str(name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' });
    if (!validUsername(username)) return res.status(400).json({ error: "Login noto'g'ri: 3–32 belgi, lotin harflari, raqamlar, . _ -" });
    if (str(password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
    const u = await prisma.adminUser.create({
      data: { name: name.trim(), username, role: role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.EDITOR, passwordHash: await hashPassword(password) },
    });
    res.json(publicUser(u));
  },
});
