// Bitta fe'l: PUT, DELETE
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, str } from '@/lib/api';
import { revalidate } from '@/lib/revalidate';

const TENSES = ['pr', 'pc', 'im', 'fp', 'fu'];

export default handler({
  async PUT(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const b = req.body || {};
    const tenses = {};
    TENSES.forEach((t) => (tenses[t] = Array.from({ length: 6 }, (_, i) => str(b.tenses?.[t]?.[i]).trim())));
    const v = await prisma.verb.update({
      where: { id: req.query.id },
      data: { infinitive: str(b.infinitive).trim().toLowerCase(), uz: str(b.uz), group: str(b.group, 'er'), tenses, alt: b.alt || null },
    });
    await revalidate(res, ['/verbs', '/search']);
    res.json(v);
  },
  async DELETE(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    await prisma.verb.delete({ where: { id: req.query.id } });
    await revalidate(res, ['/verbs', '/search', '/']);
    res.json({ ok: true });
  },
});
