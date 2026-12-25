// POST {partId, ids: [...]} — qism ichidagi darslar tartibi (boshqa qismdan sudrab o'tkazish ham)
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, arr } from '@/lib/api';
import { revalidate, allPaths } from '@/lib/revalidate';

export default handler({
  async POST(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const partId = Number(req.body?.partId);
    const ids = arr(req.body?.ids).map(String);
    await prisma.$transaction(ids.map((id, order) => prisma.lesson.update({ where: { id }, data: { order, partId } })));
    await revalidate(res, await allPaths());
    res.json({ ok: true });
  },
});
