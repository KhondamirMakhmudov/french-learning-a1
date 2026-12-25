// Adminlar ro'yxati va yangi foydalanuvchi qo'shish (faqat ADMIN)
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { requireAdminApi, hashPassword, normEmail, validEmail, publicUser, MIN_PASSWORD, ROLES } from '@/lib/auth';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res, { role: ROLES.ADMIN }))) return;
    const users = await prisma.adminUser.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(users.map(publicUser));
  },
  async POST(req, res) {
    if (!(await requireAdminApi(req, res, { role: ROLES.ADMIN }))) return;
    const { name, email: e, password, role } = req.body || {};
    const email = normEmail(e);
    if (!str(name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' });
    if (!validEmail(email)) return res.status(400).json({ error: "Email noto'g'ri." });
    if (str(password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
    const u = await prisma.adminUser.create({
      data: { name: name.trim(), email, role: role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.EDITOR, passwordHash: await hashPassword(password) },
    });
    res.json(publicUser(u));
  },
});
