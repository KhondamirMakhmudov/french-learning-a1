// Bitta matn: GET, PUT, DELETE
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, arr, str } from '@/lib/api';
import { revalidate } from '@/lib/revalidate';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const t = await prisma.readingText.findUnique({ where: { id: req.query.id } });
    if (!t) return res.status(404).json({ error: 'Matn topilmadi' });
    res.json(t);
  },
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const b = req.body || {};
    const t = await prisma.readingText.update({
      where: { id: req.query.id },
      data: {
        title: str(b.title), lead: str(b.lead), note: str(b.note), qhint: str(b.qhint), published: !!b.published,
        ...(b.order != null && { order: Number(b.order) }),
        parts: arr(b.parts).map((p) => ({ who: str(p.who), c: str(p.c, '#2747d4'), s: arr(p.s).map((x) => [str(x[0]), str(x[1])]).filter((x) => x[0]) })),
        questions: arr(b.questions),
        vocab: arr(b.vocab).map((r) => [str(r[0]), str(r[1]), str(r[2])]).filter((r) => r[0]),
      },
    });
    await revalidate(res, ['/reading']);
    res.json(t);
  },
  async DELETE(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    await prisma.readingText.delete({ where: { id: req.query.id } });
    await revalidate(res, ['/reading']);
    res.json({ ok: true });
  },
});
