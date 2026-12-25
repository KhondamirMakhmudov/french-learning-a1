// Bitta dars: GET, PUT (saqlash), DELETE
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, arr, str } from '@/lib/api';
import { revalidate, allPaths, COMMON } from '@/lib/revalidate';

// Mashqlarni tozalash: har birida id bo'lishi shart
const cleanExercises = (lessonId, list) =>
  arr(list).map((x, i) => {
    const o = { id: str(x.id) || `${lessonId}-${Date.now().toString(36)}${i}`, q: str(x.q) };
    if (x.i) o.i = str(x.i);
    if (Array.isArray(x.c) && x.c.length) { o.c = x.c.map(String).filter(Boolean); o.a = str(x.a); }
    else o.a = arr(x.a).map(String).filter(Boolean);
    if (x.e) o.e = str(x.e);
    return o;
  });

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const lesson = await prisma.lesson.findUnique({ where: { id: req.query.id } });
    if (!lesson) return res.status(404).json({ error: 'Dars topilmadi' });
    res.json(lesson);
  },

  async PUT(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const id = req.query.id;
    const b = req.body || {};
    const old = await prisma.lesson.findUnique({ where: { id }, select: { partId: true } });
    if (!old) return res.status(404).json({ error: 'Dars topilmadi' });
    const data = {
      partId: Number(b.partId) || old.partId,
      title: str(b.title),
      topic: str(b.topic),
      description: str(b.description),
      en: str(b.en),
      page: b.page === '' || b.page == null ? null : Number(b.page),
      rule: arr(b.rule),
      vocab: arr(b.vocab).map((r) => [str(r[0]).trim(), str(r[1]).trim(), str(r[2]).trim()]).filter((r) => r[0]),
      exercises: cleanExercises(id, b.exercises),
      published: !!b.published,
    };
    if (data.partId !== old.partId) data.order = await prisma.lesson.count({ where: { partId: data.partId } });
    const lesson = await prisma.lesson.update({ where: { id }, data });
    // Qism o'zgarsa yoki ko'rinish o'zgarsa, oldingi/keyingi havolalar ham yangilanishi kerak
    const paths = data.partId !== old.partId || b.publishedChanged ? await allPaths()
      : [...COMMON, `/lessons/${id}`, `/tests/${data.partId}`];
    const rv = await revalidate(res, paths);
    res.json({ lesson, revalidated: rv.ok });
  },

  async DELETE(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    await prisma.lesson.delete({ where: { id: req.query.id } });
    await revalidate(res, await allPaths());
    res.json({ ok: true });
  },
});
