// Progressni saqlash: serverdagi bilan birlashtiriladi (boshqa qurilmadagi o'zgarishlar yo'qolmaydi)
import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { getLearner } from '@/lib/learnerSession';
import { mergeProgress, progressSummary, sameProgress } from '@/lib/progress';

export const config = { api: { bodyParser: { sizeLimit: '500kb' } } };

export default handler({
  async POST(req, res) {
    const l = await getLearner(req);
    if (!l) return res.status(401).json({ error: 'Qayta kiring' });
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } } // sendBeacon
    const merged = mergeProgress(l.progress, body?.progress);
    if (!sameProgress(merged, l.progress)) {
      await prisma.learner.update({ where: { id: l.id }, data: { progress: merged, ...progressSummary(merged), lastActiveAt: new Date() } });
    }
    res.json({ progress: merged });
  },
});
