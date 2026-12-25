import { useEffect, useState } from 'react';
import { getParts, vocab, withSite } from '@/lib/data';
import { useStore, bump, DAYMS } from '@/lib/store';
import { say, shuffle } from '@/lib/utils';
import { Bar, PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  const [words, parts] = await Promise.all([vocab(), getParts()]);
  return withSite({ words, parts });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

// Takrorlash oraliqlari (kun): bilgan sayin so'z kamroq qaytadi
const IV = [0, 1, 3, 7, 14, 30, 60];

export default function Cards({ words, parts }) {
  const { st, update } = useStore();
  const [scope, setScope] = useState(0);
  const [s, setS] = useState(null); // mashg'ulot: {q, i, ok, miss, flip}
  const now = Date.now();
  const pool = words.filter((w) => !scope || w.part === scope);
  const isDue = (w) => st.cards[w.k] && st.cards[w.k].b > 0 && st.cards[w.k].d <= now;
  const isNew = (w) => !st.cards[w.k] || !st.cards[w.k].b;
  const due = pool.filter(isDue).length, fresh = pool.filter(isNew).length;
  const learned = pool.filter((w) => (st.cards[w.k] || {}).b >= 3).length;

  const start = () => setS({ q: shuffle(pool.filter(isDue)).concat(pool.filter(isNew).slice(0, 10)).slice(0, 20), i: 0, ok: 0, miss: 0, flip: false });
  const w = s && s.q[s.i];
  useEffect(() => { if (w && !s.flip) say(w.fr); }, [s?.i, s?.flip]); // eslint-disable-line

  const answer = (ok) => {
    update((n) => {
      const c = n.cards[w.k] || { b: 0 };
      const b = ok ? Math.min(6, (c.b || 0) + 1) : 1;
      n.cards[w.k] = { b, d: ok ? Date.now() + IV[b] * DAYMS - 36e5 : Date.now() + 6e5, t: Date.now() };
      bump(n);
    });
    setS((p) => ({ ...p, q: ok ? p.q : [...p.q, w], i: p.i + 1, ok: p.ok + (ok ? 1 : 0), miss: p.miss + (ok ? 0 : 1), flip: false }));
  };

  useEffect(() => {
    if (!w) return;
    const onKey = (e) => {
      if (e.target.tagName === 'SELECT') return;
      if (!s.flip && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setS((p) => ({ ...p, flip: true })); }
      else if (s.flip && e.key === 'ArrowLeft') answer(false);
      else if (s.flip && e.key === 'ArrowRight') answer(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <PageHead eyebrow="Takrorlash tizimi" title="Kartochkalar"
        lead="So'z ko'rinadi, tarjimasini eslang, keyin kartochkani ag'daring. Bilgan so'zlaringiz tobora kamroq, bilmaganlaringiz esa tez-tez qaytariladi." />
      <div className="flex flex-wrap gap-2.5 items-center justify-between mb-3.5">
        <select value={scope} onChange={(e) => { setScope(+e.target.value); setS(null); }} aria-label="Qism"
          className="text-base px-3 py-2.5 rounded-xl border-2 border-line bg-card min-h-[46px] max-w-full">
          <option value={0}>Barcha qismlar ({words.length} so'z)</option>
          {parts.map((p) => <option key={p.n} value={p.n}>{p.n}-qism: {p.t}</option>)}
        </select>
        <div className="flex gap-2.5 flex-wrap">
          {[[due, 'takrorlash', 'text-red'], [fresh, 'yangi', 'text-blue'], [learned, 'yodlangan', 'text-ok']].map(([v, l, c]) => (
            <div key={l} className="card px-4 py-3 min-w-[110px]"><b className={`block font-hand text-3xl leading-none ${c}`}>{v}</b><span className="text-mute text-[13px]">{l}</span></div>
          ))}
        </div>
      </div>

      {!s && (
        <div className="card paper text-center py-9">
          <h2 className="mb-2">{due || fresh ? `Bugungi to'plam: ${Math.min(20, due + Math.min(10, fresh))} ta kartochka` : 'Hammasi takrorlangan'}</h2>
          <p className="text-mute mb-[18px]">{due} ta takrorlash + {Math.min(10, fresh)} ta yangi so'z</p>
          {(due > 0 || fresh > 0) && <button className="btn" onClick={start}>Boshlash</button>}
        </div>
      )}

      {s && !w && (
        <div className="card paper text-center py-9">
          <span className="eyebrow">Tugadi!</span>
          <h2 className="mb-2">{s.ok} ta bildingiz, {s.miss} ta takrorlash kerak</h2>
          <p className="text-mute mb-[18px]">Bilmagan so'zlaringiz ertaga yana chiqadi.</p>
          <button className="btn" onClick={() => setS(null)}>Yana bir to'plam</button>
        </div>
      )}

      {w && (
        <>
          <Bar value={(s.i / s.q.length) * 100} />
          <div role="button" tabIndex={0} onClick={() => !s.flip && setS({ ...s, flip: true })} aria-label="Kartochkani ag'darish"
            className="card paper my-3.5 min-h-[300px] flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer select-none">
            <div className="font-head font-bold text-[clamp(30px,6vw,46px)]">{w.fr}</div>
            {s.flip ? (
              <>
                <div className="text-red italic text-lg">{w.pr}</div>
                <div className="text-xl">{w.uz}</div>
                <div className="text-mute text-sm">{w.part}-qism · {w.lid}-dars</div>
              </>
            ) : <div className="text-mute text-sm">Tarjimasini eslang, keyin bosing (yoki Space)</div>}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {s.flip ? (
              <>
                <button className="btn-red min-h-[54px]" onClick={() => answer(false)}>Bilmadim ←</button>
                <button className="btn min-h-[54px]" onClick={() => answer(true)}>Bildim →</button>
              </>
            ) : (
              <>
                <button className="btn-ghost min-h-[54px]" onClick={() => say(w.fr)}>▶ Tinglash</button>
                <button className="btn min-h-[54px]" onClick={() => setS({ ...s, flip: true })}>Ag'darish</button>
              </>
            )}
          </div>
          <p className="text-mute text-sm text-center mt-3">{s.i + 1} / {s.q.length}</p>
        </>
      )}
    </div>
  );
}
