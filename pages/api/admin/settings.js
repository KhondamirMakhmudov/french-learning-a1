// Sayt sozlamalari: GET, PUT
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler } from '@/lib/api';
import { getSettings, DEFAULT_SETTINGS } from '@/lib/data';
import { revalidate, allPaths } from '@/lib/revalidate';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    res.json(await getSettings());
  },
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res, { role: 'ADMIN' }))) return;
    const b = req.body || {};
    const keys = Object.keys(DEFAULT_SETTINGS).filter((k) => k in b);
    await prisma.$transaction(keys.map((key) => prisma.setting.upsert({ where: { key }, update: { value: b[key] }, create: { key, value: b[key] } })));
    await revalidate(res, await allPaths());
    res.json(await getSettings());
  },
});
