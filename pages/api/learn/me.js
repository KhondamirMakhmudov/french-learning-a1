// Joriy o'quvchi va uning progressi (kirmagan bo'lsa user: null)
import { handler } from '@/lib/api';
import { getLearner, publicLearner, clearLearnerCookie } from '@/lib/learnerSession';

export default handler({
  async GET(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const l = await getLearner(req);
    if (!l) { if ((req.headers.cookie || '').includes('fga_l=')) clearLearnerCookie(res); return res.json({ user: null }); }
    res.json({ user: publicLearner(l), progress: l.progress });
  },
});
