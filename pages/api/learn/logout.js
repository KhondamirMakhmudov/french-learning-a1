import { handler } from '@/lib/api';
import { clearLearnerCookie } from '@/lib/learnerSession';

export default handler({ async POST(req, res) { clearLearnerCookie(res); res.json({ ok: true }); } });
