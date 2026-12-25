// Ochiq endpoint: anonim statistika. Body: {v: visitorId, a: [{l, e, c}]}
import { prisma } from '@/lib/prisma';

const ID = /^[a-z0-9-]{8,64}$/i;

export default async function track(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const v = String(body.v || '');
    if (!ID.test(v)) return res.status(400).end();
    await prisma.visitor.upsert({ where: { id: v }, update: { lastSeen: new Date() }, create: { id: v } });
    const a = (Array.isArray(body.a) ? body.a : []).slice(0, 50).filter((x) => x && x.l && x.e);
    if (a.length) {
      await prisma.attempt.createMany({
        data: a.map((x) => ({ visitorId: v, lessonId: String(x.l).slice(0, 20), exerciseId: String(x.e).slice(0, 60), correct: !!x.c })),
      });
    }
    res.status(204).end();
  } catch (e) {
    console.error(e);
    res.status(204).end(); // statistika xatosi foydalanuvchiga ta'sir qilmasin
  }
}
