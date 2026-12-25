// Fe'llar: GET ro'yxat, POST yangi fe'l
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, str } from '@/lib/api';
import { revalidate } from '@/lib/revalidate';

const EMPTY = () => ({ pr: Array(6).fill(''), pc: Array(6).fill(''), im: Array(6).fill(''), fp: Array(6).fill(''), fu: Array(6).fill('') });

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    res.json(await prisma.verb.findMany({ orderBy: [{ order: 'asc' }, { infinitive: 'asc' }] }));
  },
  async POST(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const b = req.body || {};
    const order = await prisma.verb.count();
    const v = await prisma.verb.create({
      data: { infinitive: str(b.infinitive).trim().toLowerCase(), uz: str(b.uz), group: str(b.group, 'er'), tenses: b.tenses || EMPTY(), alt: b.alt || null, order },
    });
    await revalidate(res, ['/verbs', '/search', '/']);
    res.status(201).json(v);
  },
});
