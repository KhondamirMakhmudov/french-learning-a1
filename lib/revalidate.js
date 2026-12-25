// Admin saqlagandan keyin tegishli statik sahifalarni darhol qayta yaratadi (on-demand ISR)
export const COMMON = ['/', '/lessons', '/search'];
// Faqat statik (ISR) sahifalar qayta yaratiladi; yopiq sahifalar har so'rovda serverda yig'iladi
const ISR = new Set(['/', '/lessons', '/search', '/numbers', '/kirish', '/profil']);

export async function revalidate(res, paths) {
  const uniq = [...new Set(paths)].filter((p) => ISR.has(p));
  const results = await Promise.allSettled(uniq.map((p) => res.revalidate(p)));
  const failed = uniq.filter((_, i) => results[i].status === 'rejected');
  if (failed.length) console.warn('Revalidate failed:', failed.join(', '));
  return { ok: uniq.length - failed.length, failed };
}

// Menyu yoki sozlama o'zgarsa: barcha sahifalar
export async function allPaths() {
  return [...ISR];
}
