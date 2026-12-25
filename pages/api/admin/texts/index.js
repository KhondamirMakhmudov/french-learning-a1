// Matnlar ro'yxati va yangi matn
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler, str } from '@/lib/api';
import { revalidate } from '@/lib/revalidate';

export const slugify = (s) =>
  String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'matn';

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const rows = await prisma.readingText.findMany({ orderBy: { order: 'asc' } });
    res.json(rows.map((t) => ({ id: t.id, slug: t.slug, title: t.title, published: t.published, order: t.order,
      nParts: t.parts.length, nQ: t.questions.length, updatedAt: t.updatedAt })));
  },
  async POST(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const title = str(req.body?.title, 'Yangi matn');
    let slug = slugify(title);
    if (await prisma.readingText.findUnique({ where: { slug } })) slug += '-' + Date.now().toString(36);
    const order = await prisma.readingText.count();
    const t = await prisma.readingText.create({
      data: { title, slug, order, published: false, parts: [{ who: 'Le texte', c: '#2747d4', s: [['', '']] }], questions: [], vocab: [] },
    });
    await revalidate(res, ['/reading']);
    res.status(201).json(t);
  },
});
