// Ikki qurilmadagi progressni birlashtirish (brauzer va server uchun bir xil).
// Hech narsa yo'qolmaydi: bajarilgan mashqlar qo'shiladi, yozuvlardan eng yangisi (t) olinadi,
// kunlik hisob va test natijalaridan kattasi olinadi.
export const EMPTY_PROGRESS = { done: {}, wrong: {}, cards: {}, days: {}, best: {}, goal: { v: 20, t: 0 }, last: { v: '', t: 0 } };

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const newer = (a, b) => (!a ? b : !b ? a : (Number(b.t) || 0) > (Number(a.t) || 0) ? b : a);

export function mergeProgress(a, b) {
  a = { ...EMPTY_PROGRESS, ...obj(a) };
  b = { ...EMPTY_PROGRESS, ...obj(b) };
  const out = { done: { ...obj(a.done), ...obj(b.done) }, wrong: {}, cards: {}, days: {}, best: {} };
  for (const k of ['wrong', 'cards']) {
    const x = obj(a[k]), y = obj(b[k]);
    for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) out[k][id] = newer(x[id], y[id]);
  }
  for (const k of ['days', 'best']) {
    const x = obj(a[k]), y = obj(b[k]);
    for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) out[k][id] = Math.max(Number(x[id]) || 0, Number(y[id]) || 0);
  }
  out.goal = newer(a.goal, b.goal) || EMPTY_PROGRESS.goal;
  out.last = newer(a.last, b.last) || EMPTY_PROGRESS.last;
  return out;
}

export const hasProgress = (p) => !!p && ['done', 'wrong', 'cards', 'days', 'best'].some((k) => Object.keys(obj(p[k])).length);

// Bir xil progressmi (keraksiz saqlashlarning oldini olish uchun; kalitlar tartibidan qat'i nazar)
const sortDeep = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, k) => ((o[k] = sortDeep(v[k])), o), {}) : v);
export const sameProgress = (a, b) => JSON.stringify(sortDeep(a)) === JSON.stringify(sortDeep(b));

// Admin ro'yxati uchun qisqa ko'rsatkichlar
export function progressSummary(p) {
  p = { ...EMPTY_PROGRESS, ...obj(p) };
  return {
    doneCount: Object.keys(obj(p.done)).length,
    wrongCount: Object.values(obj(p.wrong)).filter((w) => w && w.v).length,
    activeDays: Object.values(obj(p.days)).filter((n) => Number(n) > 0).length,
  };
}
