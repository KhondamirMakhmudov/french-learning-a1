// Faqat serverda (build paytida) ishlaydi: getStaticProps ichidan chaqiriladi.
// Har bir sahifa faqat o'ziga kerakli ma'lumotni oladi, shuning uchun brauzerga kam narsa yuklanadi.
import fs from 'fs';
import path from 'path';
import { plain } from './utils';

export const PARTS = [
  { n: 1, t: "être, sifatlar, -er fe'llar" },
  { n: 2, t: 'Otlar, artikllar, avoir' },
  { n: 3, t: "Joy, il y a, c'est" },
  { n: 4, t: 'Sonlar, vaqt, miqdor, solishtirish' },
  { n: 5, t: "-ir, -re, -oir fe'llar, faire, aller" },
  { n: 6, t: 'Zamonlar' },
  { n: 7, t: 'Vaqt predloglari, savol, inkor' },
  { n: 8, t: 'Olmoshlar' },
];

const read = (f) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', f), 'utf8'));

let cache = null;
export function allLessons() {
  if (cache) return cache;
  cache = PARTS.flatMap((p) =>
    read(`p${p.n}.json`).map((l) => ({
      ...l,
      part: p.n,
      rule: (l.rule || []).map(({ _pre, ...b }) => (_pre ? { ...b, pre: true } : b)),
    }))
  );
  return cache;
}

// Darslar ro'yxati uchun yengil ma'lumot (qoida va mashqlarsiz)
export const lessonMeta = () =>
  allLessons().map((l) => ({ id: l.id, s: l.s, t: l.t, d: l.d || '', part: l.part, n: (l.x || []).length }));

// Barcha mashqlar: {id, x, lid, ls}
export function allExercises(filter) {
  return allLessons()
    .filter((l) => !filter || filter(l))
    .flatMap((l) => (l.x || []).map((x, i) => ({ id: `${l.id}-${i}`, x, lid: l.id, ls: l.s })));
}

export function vocab() {
  const seen = new Set();
  const out = [];
  allLessons().forEach((l) =>
    (l.v || []).forEach((v) => {
      if (seen.has(v[0])) return;
      seen.add(v[0]);
      out.push({ k: v[0], fr: v[0], pr: v[1], uz: v[2], lid: l.id, part: l.part });
    })
  );
  return out;
}

export const verbs = () => read('verbs.json');
export const texts = () => read('texts.json');

export function searchIndex() {
  const ls = allLessons().map((l) => {
    const ruleTxt = (l.rule || [])
      .map((b) => b.h || b.p || b.w || (b.t || []).flat().join(' ') || (b.e || []).flat().join(' '))
      .join(' ');
    const idx = plain([l.s, l.t, l.d, l.en, ruleTxt, (l.v || []).map((v) => v.join(' ')).join(' ')].join(' ').replace(/\*\*/g, ''));
    return { id: l.id, s: l.s, t: l.t, idx };
  });
  return { lessons: ls, words: vocab(), verbs: verbs().map((v) => ({ v: v.v, uz: v.uz })) };
}
