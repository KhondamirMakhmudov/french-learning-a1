// Anonim statistika: javoblarni yig'ib, har 8 soniyada bir marta yuboradi
let queue = [];
let timer = null;

function visitorId() {
  try {
    let v = localStorage.getItem('fga-vid');
    if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)); localStorage.setItem('fga-vid', v); }
    return v;
  } catch (e) { return null; }
}

function flush() {
  timer = null;
  const v = visitorId();
  if (!v) return;
  const body = JSON.stringify({ v, a: queue.splice(0, 50) });
  if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
  else fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
}

export function trackAttempt(lessonId, exerciseId, correct) {
  if (typeof window === 'undefined' || !lessonId) return;
  queue.push({ l: lessonId, e: exerciseId, c: correct });
  if (!timer) timer = setTimeout(flush, 8000);
}

// Kuniga bir marta "tashrif" belgisi
export function trackVisit() {
  if (typeof window === 'undefined') return;
  try {
    const d = new Date().toDateString();
    if (localStorage.getItem('fga-visit') === d) return;
    localStorage.setItem('fga-visit', d);
  } catch (e) {}
  flush();
}

if (typeof window !== 'undefined') {
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && queue.length) flush(); });
}
