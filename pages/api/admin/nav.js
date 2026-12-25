// Menyu: GET ro'yxat, PUT butun ro'yxatni almashtirish (tartib bilan)
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, arr, str } from '@/lib/api';
import { revalidate, allPaths } from '@/lib/revalidate';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    res.json(await prisma.navItem.findMany({ orderBy: { order: 'asc' } }));
  },
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    const items = arr(req.body?.items).map((n, order) => ({
      href: str(n.href, '/'), label: str(n.label, 'Bo\'lim'), icon: str(n.icon, 'book'), order, visible: n.visible !== false, mobile: !!n.mobile,
    }));
    await prisma.$transaction([prisma.navItem.deleteMany(), prisma.navItem.createMany({ data: items })]);
    await revalidate(res, await allPaths());
    res.json(await prisma.navItem.findMany({ orderBy: { order: 'asc' } }));
  },
});
