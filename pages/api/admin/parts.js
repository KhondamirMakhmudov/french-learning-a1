// Qismlar: GET, POST (yangi), PUT (nom/tartib), DELETE (bo'sh qism)
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, str } from '@/lib/api';
import { revalidate, allPaths } from '@/lib/revalidate';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    res.json(await prisma.part.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }));
  },
  async POST(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const max = await prisma.part.aggregate({ _max: { id: true, order: true } });
    const part = await prisma.part.create({
      data: { id: (max._max.id || 0) + 1, order: (max._max.order || 0) + 1, title: str(req.body?.title, 'Yangi qism') },
    });
    await revalidate(res, await allPaths());
    res.status(201).json(part);
  },
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const { id, title, order } = req.body || {};
    const part = await prisma.part.update({
      where: { id: Number(id) },
      data: { ...(title != null && { title: str(title) }), ...(order != null && { order: Number(order) }) },
    });
    await revalidate(res, await allPaths());
    res.json(part);
  },
  async DELETE(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const id = Number(req.query.id);
    if (await prisma.lesson.count({ where: { partId: id } }))
      return res.status(400).json({ error: "Avval qism ichidagi darslarni boshqa qismga o'tkazing yoki o'chiring" });
    await prisma.part.delete({ where: { id } });
    await revalidate(res, await allPaths());
    res.json({ ok: true });
  },
});
