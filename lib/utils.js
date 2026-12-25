// Umumiy yordamchi funksiyalar: javobni tekshirish, ovoz, sonlar, sana.

// ---------- Javobni tekshirish ----------
export const norm = (s) =>
  String(s).normalize('NFC').toLowerCase()
    .replace(/[’`´ʼ]/g, "'")
    .replace(/[«»"“”.,!?;:…]/g, ' ')
    .replace(/\s*'\s*/g, "'")
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

// Accent va chiziqchalarsiz shakl (deyarli to'g'ri javobni topish uchun)
export const plain = (s) =>
  norm(s).replace(/-/g, ' ').replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// 'ok' | 'warn' (accent xato) | 'bad' | null (bo'sh)
export function check(value, answers) {
  const v = norm(value);
  if (!v) return null;
  if (answers.some((a) => norm(a) === v)) return 'ok';
  if (answers.some((a) => plain(a) === plain(v))) return 'warn';
  return 'bad';
}

// Bo'sh joyni javob bilan to'ldirib, butun gapni qaytaradi (ovoz uchun)
export const fullSentence = (x, correct) =>
  x.q.includes('___') ? x.q.replace(/\s*\([^)]*\)/g, '').replace('___', correct) : correct;

// ---------- Ovoz (brauzerning fransuzcha ovozi) ----------
let voice = null;
function pickVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const v = window.speechSynthesis.getVoices();
  voice = v.find((x) => /^fr[-_]FR/i.test(x.lang)) || v.find((x) => /^fr/i.test(x.lang)) || null;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}
function utter(text, rate = 0.9) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'fr-FR';
  u.rate = rate;
  if (voice) u.voice = voice;
  return u;
}
export function say(text, rate) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter(text, rate));
}
export function sayList(list, rate = 0.85) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  list.forEach((t) => window.speechSynthesis.speak(utter(t, rate)));
}
export function stopSpeech() {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}

// ---------- Sana ----------
export const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => dayKey(new Date());

// ---------- Sonlar: raqam → fransuzcha so'z ----------
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function under100(n) {
  if (n < 20) return U[n];
  const t = Math.floor(n / 10), u = n % 10;
  if (t === 7 || t === 9) {
    const base = t === 7 ? 'soixante' : 'quatre-vingt';
    return base + (t === 7 && u === 1 ? ' et ' : '-') + U[10 + u];
  }
  if (t === 8) return u ? 'quatre-vingt-' + U[u] : 'quatre-vingts';
  return T[t] + (u === 1 ? ' et un' : u ? '-' + U[u] : '');
}
export function numFr(n) {
  if (n < 100) return under100(n);
  if (n < 1000) {
    const h = Math.floor(n / 100), r = n % 100;
    const hs = (h > 1 ? U[h] + ' cent' : 'cent') + (h > 1 && !r ? 's' : '');
    return r ? hs + ' ' + under100(r) : hs;
  }
  const th = Math.floor(n / 1000), r = n % 1000;
  const ts = th > 1 ? numFr(th) + ' mille' : 'mille';
  return r ? ts + ' ' + numFr(r) : ts;
}

export const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
