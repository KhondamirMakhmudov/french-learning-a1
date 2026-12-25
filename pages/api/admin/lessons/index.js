// GET: barcha darslar ro'yxati (yashirinlari ham) · POST: yangi dars
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, str } from '@/lib/api';
import { revalidate, COMMON } from '@/lib/revalidate';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const [parts, lessons] = await Promise.all([
      prisma.part.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }),
      prisma.lesson.findMany({ orderBy: [{ partId: 'asc' }, { order: 'asc' }] }),
    ]);
    res.json({
      parts,
      lessons: lessons.map((l) => ({
        id: l.id, partId: l.partId, order: l.order, title: l.title, topic: l.topic, published: l.published,
        nRule: l.rule.length, nVocab: l.vocab.length, nEx: l.exercises.length, updatedAt: l.updatedAt,
      })),
    });
  },

  async POST(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const { partId, topic, title, copyFrom } = req.body || {};
    // Keyingi bo'sh raqamli id
    const ids = (await prisma.lesson.findMany({ select: { id: true } })).map((l) => Number(l.id)).filter(Number.isFinite);
    const id = String((ids.length ? Math.max(...ids) : 0) + 1);
    const order = await prisma.lesson.count({ where: { partId: Number(partId) } });
    let base = { rule: [], vocab: [], exercises: [], description: '', en: '', page: null };
    if (copyFrom) {
      const src = await prisma.lesson.findUnique({ where: { id: String(copyFrom) } });
      if (src) base = { rule: src.rule, vocab: src.vocab, description: src.description, en: src.en, page: src.page,
        exercises: src.exercises.map((x, i) => ({ ...x, id: `${id}-${i}` })) };
    }
    const lesson = await prisma.lesson.create({
      data: { id, partId: Number(partId), order, topic: str(topic, 'Yangi dars'), title: str(title), published: false, ...base },
    });
    await revalidate(res, [...COMMON, `/tests/${lesson.partId}`]);
    res.status(201).json(lesson);
  },
});
