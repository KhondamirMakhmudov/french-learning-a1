// Birinchi adminni yaratish. Faqat bazada hech qanday admin bo'lmaganda ishlaydi
// va "sozlash kaliti" sifatida NEXTAUTH_SECRET qiymatini talab qiladi.
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { adminCount, hashPassword, normEmail, validEmail, safeEqual, MIN_PASSWORD, ROLES } from '@/lib/auth';

export default handler({
  async POST(req, res) {
    if ((await adminCount()) > 0) return res.status(403).json({ error: 'Admin allaqachon yaratilgan. Kirish sahifasidan foydalaning.' });
    const { key, name, email: e, password } = req.body || {};
    if (!safeEqual(key, process.env.NEXTAUTH_SECRET)) return res.status(403).json({ error: "Sozlash kaliti noto'g'ri." });
    const email = normEmail(e);
    if (!str(name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' });
    if (!validEmail(email)) return res.status(400).json({ error: "Email noto'g'ri." });
    if (str(password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
    await prisma.adminUser.create({ data: { name: name.trim(), email, role: ROLES.ADMIN, passwordHash: await hashPassword(password) } });
    res.json({ ok: true });
  },
});
