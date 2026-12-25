// O'z profilim: ismni va parolni o'zgartirish (joriy parol talab qilinadi)
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { requireAdminApi, hashPassword, checkPassword, publicUser, MIN_PASSWORD } from '@/lib/auth';

export default handler({
  async GET(req, res) {
    const me = await requireAdminApi(req, res);
    if (me) res.json(publicUser(me));
  },
  async PUT(req, res) {
    const me = await requireAdminApi(req, res);
    if (!me) return;
    const { name, currentPassword, newPassword } = req.body || {};
    const data = {};
    if (name !== undefined) { if (!str(name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' }); data.name = name.trim(); }
    if (newPassword) {
      if (!(await checkPassword(currentPassword, me.passwordHash))) return res.status(400).json({ error: "Joriy parol noto'g'ri." });
      if (str(newPassword).length < MIN_PASSWORD) return res.status(400).json({ error: `Yangi parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
      data.passwordHash = await hashPassword(newPassword);
      data.sessionVersion = { increment: 1 }; // boshqa qurilmalardagi sessiyalar yopiladi; bu qurilmada qayta kiriladi
    }
    const saved = await prisma.adminUser.update({ where: { id: me.id }, data });
    res.json({ ...publicUser(saved), relogin: !!newPassword });
  },
});
