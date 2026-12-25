// Statistika: tashrif buyuruvchilar, javoblar, eng qiyin darslar va mashqlar
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { handler } from '@/lib/api';

const ago = (d) => new Date(Date.now() - d * 864e5);

export default handler({
  async GET(req, res) {
    if (!(await requireAdminApi(req, res))) return;
    const [v1, v7, v30, vAll, a7, a7ok, perDay, byLesson, byEx, lessons, counts] = await Promise.all([
      prisma.visitor.count({ where: { lastSeen: { gte: ago(1) } } }),
      prisma.visitor.count({ where: { lastSeen: { gte: ago(7) } } }),
      prisma.visitor.count({ where: { lastSeen: { gte: ago(30) } } }),
      prisma.visitor.count(),
      prisma.attempt.count({ where: { createdAt: { gte: ago(7) } } }),
      prisma.attempt.count({ where: { createdAt: { gte: ago(7) }, correct: true } }),
      prisma.$queryRaw`SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day, COUNT(*)::int AS n, SUM(CASE WHEN correct THEN 1 ELSE 0 END)::int AS ok
        FROM "Attempt" WHERE "createdAt" >= ${ago(30)} GROUP BY 1 ORDER BY 1`,
      prisma.$queryRaw`SELECT "lessonId" AS id, COUNT(*)::int AS n, SUM(CASE WHEN correct THEN 1 ELSE 0 END)::int AS ok
        FROM "Attempt" GROUP BY 1 HAVING COUNT(*) >= 5 ORDER BY (SUM(CASE WHEN correct THEN 1 ELSE 0 END)::float / COUNT(*)) ASC LIMIT 10`,
      prisma.$queryRaw`SELECT "exerciseId" AS id, "lessonId" AS lid, COUNT(*)::int AS n, SUM(CASE WHEN correct THEN 1 ELSE 0 END)::int AS ok
        FROM "Attempt" GROUP BY 1, 2 HAVING COUNT(*) >= 3 ORDER BY (SUM(CASE WHEN correct THEN 1 ELSE 0 END)::float / COUNT(*)) ASC LIMIT 10`,
      prisma.lesson.findMany({ select: { id: true, topic: true, exercises: true, published: true } }),
      Promise.all([prisma.readingText.count(), prisma.verb.count(), prisma.part.count()]),
    ]);
    const lmap = Object.fromEntries(lessons.map((l) => [l.id, l]));
    res.json({
      visitors: { day: v1, week: v7, month: v30, all: vAll },
      attempts: { week: a7, accuracy: a7 ? Math.round((a7ok / a7) * 100) : null },
      perDay,
      hardLessons: byLesson.map((r) => ({ ...r, topic: lmap[r.id]?.topic || '—' })),
      hardExercises: byEx.map((r) => ({ ...r, q: lmap[r.lid]?.exercises.find((x) => x.id === r.id)?.q || '—', topic: lmap[r.lid]?.topic || '—' })),
      content: {
        lessons: lessons.length,
        hidden: lessons.filter((l) => !l.published).length,
        exercises: lessons.reduce((a, l) => a + l.exercises.length, 0),
        texts: counts[0], verbs: counts[1], parts: counts[2],
      },
    });
  },
});
