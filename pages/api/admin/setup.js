// Birinchi adminni yaratish. Faqat bazada hech qanday admin bo'lmaganda ishlaydi
// va "sozlash kaliti" sifatida NEXTAUTH_SECRET qiymatini talab qiladi.
import { prisma } from '@/lib/prisma';
import { handler, str } from '@/lib/api';
import { adminCount, hashPassword, normUsername, validUsername, safeEqual, MIN_PASSWORD, ROLES } from '@/lib/auth';

export default handler({
  async POST(req, res) {
    if ((await adminCount()) > 0) return res.status(403).json({ error: 'Admin allaqachon yaratilgan. Kirish sahifasidan foydalaning.' });
    const { key, name, username: un, password } = req.body || {};
    if (!safeEqual(String(key || '').trim(), String(process.env.NEXTAUTH_SECRET || '').trim())) return res.status(403).json({ error: "Sozlash kaliti noto'g'ri." });
    const username = normUsername(un);
    if (!str(name).trim()) return res.status(400).json({ error: 'Ismni kiriting.' });
    if (!validUsername(username)) return res.status(400).json({ error: "Login noto'g'ri: 3–32 belgi, lotin harflari, raqamlar, . _ -" });
    if (str(password).length < MIN_PASSWORD) return res.status(400).json({ error: `Parol kamida ${MIN_PASSWORD} belgi bo'lsin.` });
    await prisma.adminUser.create({ data: { name: name.trim(), username, role: ROLES.ADMIN, passwordHash: await hashPassword(password) } });
    res.json({ ok: true });
  },
});
