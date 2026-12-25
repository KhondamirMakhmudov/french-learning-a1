// Admin saqlagandan keyin tegishli statik sahifalarni darhol qayta yaratadi (on-demand ISR)
import { prisma } from './prisma';

export const COMMON = ['/', '/lessons', '/search', '/mistakes', '/mix', '/cards', '/tests'];

export async function revalidate(res, paths) {
  const uniq = [...new Set(paths)];
  const results = await Promise.allSettled(uniq.map((p) => res.revalidate(p)));
  const failed = uniq.filter((_, i) => results[i].status === 'rejected');
  if (failed.length) console.warn('Revalidate failed:', failed.join(', '));
  return { ok: uniq.length - failed.length, failed };
}

// Menyu yoki sozlama o'zgarsa: barcha sahifalar
export async function allPaths() {
  const [lessons, parts] = await Promise.all([
    prisma.lesson.findMany({ select: { id: true } }),
    prisma.part.findMany({ select: { id: true } }),
  ]);
  return [
    ...COMMON, '/verbs', '/reading', '/numbers',
    ...lessons.map((l) => `/lessons/${l.id}`),
    ...parts.map((p) => `/tests/${p.id}`),
  ];
}
