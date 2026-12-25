// Yopiq sahifalar: kirmagan o'quvchini kirish sahifasiga yuboradi (mazmun umuman yuborilmaydi).
// Sozlamalar: requireLogin (yoqilgan/o'chirilgan) va freeLessons (nechta birinchi dars ochiq).
import { allLessons, getSettings } from './data';
import { getLearner } from './learnerSession';

export async function freeLessonIds(n) {
  return (await allLessons()).slice(0, Math.max(0, Number(n) || 0)).map((l) => l.id);
}

export async function gated(ctx, load, { lessonId } = {}) {
  const s = await getSettings();
  if (s.requireLogin) {
    const free = lessonId ? (await freeLessonIds(s.freeLessons)).includes(String(lessonId)) : false;
    if (!free && !(await getLearner(ctx.req))) {
      return { redirect: { destination: `/kirish/?next=${encodeURIComponent(ctx.resolvedUrl)}`, permanent: false } };
    }
  }
  const r = await load(ctx);
  delete r.revalidate;
  return r;
}
