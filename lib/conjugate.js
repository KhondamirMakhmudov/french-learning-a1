// To'g'ri (-er va finir turidagi -ir) fe'llarni 5 zamonda avtomatik tuslash.
// Noto'g'ri fe'llar uchun natijani qo'lda tekshirib, tuzatish kerak.
const AV = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];
const ET = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'];
const AL = ['vais', 'vas', 'va', 'allons', 'allez', 'vont'];
const ETRE_VERBS = ['aller', 'venir', 'partir', 'sortir', 'arriver', 'rester', 'entrer', 'tomber', 'rentrer', 'monter', 'descendre', 'naître', 'mourir', 'retourner', 'passer', 'devenir', 'revenir'];

export function conjugate(inf, group) {
  const v = inf.trim().toLowerCase();
  let pr, nousStem;
  if (group === 'ir' || (v.endsWith('ir') && group !== 'er')) {
    const s = v.slice(0, -2);
    pr = [s + 'is', s + 'is', s + 'it', s + 'issons', s + 'issez', s + 'issent'];
  } else {
    const s = v.slice(0, -2);
    const nous = s.endsWith('g') ? s + 'eons' : s.endsWith('c') ? s.slice(0, -1) + 'çons' : s + 'ons';
    pr = [s + 'e', s + 'es', s + 'e', nous, s + 'ez', s + 'ent'];
  }
  nousStem = pr[3].slice(0, -3);
  const im = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((e) => {
    let st = nousStem;
    if (e[0] === 'i' && st.endsWith('ge')) st = st.slice(0, -1);
    if (e[0] === 'i' && st.endsWith('ç')) st = st.slice(0, -1) + 'c';
    return st + e;
  });
  const fuStem = v.endsWith('re') ? v.slice(0, -1) : v;
  const fu = ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((e) => fuStem + e);
  const pp = v.endsWith('ir') ? v.slice(0, -1) : v.slice(0, -2) + 'é';
  const etre = ETRE_VERBS.includes(v);
  const pc = etre ? ET.map((a, i) => `${a} ${pp}${i >= 3 ? 's' : ''}`) : AV.map((a) => `${a} ${pp}`);
  const fp = AL.map((a) => `${a} ${v}`);
  return { pr, pc, im, fp, fu };
}
