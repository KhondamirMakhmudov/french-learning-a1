import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getParts, allExercises, withSite } from '@/lib/data';
import { useStore, bump } from '@/lib/store';
import { check, shuffle } from '@/lib/utils';
import { trackAttempt } from '@/lib/track';
import { Bar, Md } from '@/components/ui';

export async function getStaticPaths() {
  return { paths: (await getParts()).map((p) => ({ params: { part: String(p.n) } })), fallback: 'blocking' };
}
export async function getStaticProps({ params }) {
  const n = Number(params.part);
  const part = (await getParts()).find((p) => p.n === n);
  if (!part) return { notFound: true, revalidate: 60 };
  return withSite({ part, items: await allExercises((l) => l.part === n) });
}

export default function Bilan({ part, items }) {
  const { update } = useStore();
  const [q, setQ] = useState([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState([]);
  const [val, setVal] = useState('');
  const [chosen, setChosen] = useState('');
  const inp = useRef(null);
  const restart = () => { setQ(shuffle(items).slice(0, 20)); setI(0); setAns([]); setVal(''); setChosen(''); };
  useEffect(restart, [part.n]); // eslint-disable-line
  useEffect(() => { inp.current?.focus({ preventScroll: true }); }, [i]);

  if (!items.length) return <div className="card p-7 text-center text-mute">Bu qismda hozircha mashq yo'q.</div>;
  if (!q.length) return null;
  const finished = i >= q.length;

  const nextQ = () => {
    const it = q[i], x = it.x;
    const r = x.c ? (chosen === x.a ? 'ok' : 'bad') : check(val, x.a) || 'bad';
    const all = [...ans, { it, val: x.c ? chosen : val, r }];
    trackAttempt(it.lid, it.id, r !== 'bad');
    update((n) => {
      bump(n);
      if (r !== 'bad') n.done[it.id] = n.done[it.id] || Date.now(); else n.wrong[it.id] = { v: 1, t: Date.now() };
      if (all.length === q.length) {
        const sc = Math.round((all.filter((a) => a.r !== 'bad').length / all.length) * 100);
        if (!n.best[part.n] || sc > n.best[part.n].s) n.best[part.n] = { s: sc, t: Date.now() };
      }
    });
    setAns(all); setI(i + 1); setVal(''); setChosen('');
    window.scrollTo(0, 0);
  };

  if (finished) {
    const ok = ans.filter((a) => a.r !== 'bad').length, sc = Math.round((ok / ans.length) * 100);
    const by = {};
    ans.forEach((a) => { const k = a.it.lid; by[k] = by[k] || { id: k, s: a.it.ls, ok: 0, n: 0 }; by[k].n++; if (a.r !== 'bad') by[k].ok++; });
    const rows = Object.values(by).sort((a, b) => a.ok / a.n - b.ok / b.n);
    const wrong = ans.filter((a) => a.r === 'bad');
    return (
      <div>
        <div className="mb-4"><Link className="btn-ghost" href="/tests/">← Testlar</Link></div>
        <div className="card paper flex gap-6 items-center flex-wrap mb-[18px]">
          <div className="font-hand font-bold text-[72px] leading-none text-blue">{sc}%</div>
          <div>
            <span className="eyebrow">{part.n}-qism natijasi</span>
            <h2 className="mb-1.5">{sc >= 80 ? "A'lo! Bu qism o'zlashtirilgan." : sc >= 60 ? 'Yaxshi, lekin ayrim darslarni takrorlang.' : "Bu qismni yana bir bor ko'rib chiqing."}</h2>
            <p className="text-mute">{ok} / {ans.length} to'g'ri javob</p>
          </div>
        </div>
        <h2 className="sec">Darslar bo'yicha</h2>
        <div className="card px-[18px] py-1.5">
          {rows.map((r) => (
            <Link key={r.id} href={`/lessons/${r.id}/`} className="grid grid-cols-[minmax(0,1fr)_90px_48px] gap-2.5 items-center text-sm py-2">
              <span>{r.id}. {r.s}</span><Bar value={(r.ok / r.n) * 100} red={r.ok < r.n} /><span className="text-right text-mute">{r.ok}/{r.n}</span>
            </Link>
          ))}
        </div>
        {wrong.length > 0 && (
          <>
            <h2 className="sec mt-[22px]">Xatolar tahlili</h2>
            <div className="grid gap-3">
              {wrong.map((a) => {
                const x = a.it.x, c = Array.isArray(x.a) ? x.a[0] : x.a;
                return (
                  <div key={a.it.id} className="card p-4 border-2 border-bad">
                    <div className="font-medium">{x.i && <span className="block text-mute text-[13px]"><Md text={x.i} /></span>}<Md text={x.q} blank /></div>
                    <div className="fb-bad">Sizning javobingiz: <b>{a.val || '—'}</b> · To'g'ri: <b>{c}</b>{x.e && <span className="block text-ink mt-1"><Md text={x.e} /></span>}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        <div className="mt-[18px] flex gap-2.5 flex-wrap">
          <button className="btn" onClick={restart}>Qayta topshirish</button>
          <Link className="btn-ghost" href="/tests/">Boshqa test</Link>
        </div>
      </div>
    );
  }

  const x = q[i].x;
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Link className="btn-ghost" href="/tests/">← Testlar</Link><span className="flex-1" />
        <span className="text-mute font-semibold">{i + 1} / {q.length}</span>
      </div>
      <span className="eyebrow">{part.n}-qism nazorati</span>
      <h1 className="text-[26px] mb-3.5">{part.t}</h1>
      <div className="mb-4"><Bar value={(i / q.length) * 100} /></div>
      <div className="card p-4 border-2 border-line">
        <div className="flex gap-3 items-start mb-3">
          <span className="font-hand font-bold text-2xl text-red w-[26px]">{i + 1}.</span>
          <span className="font-medium text-[17px]">{x.i && <span className="block text-mute text-[13px]"><Md text={x.i} /></span>}<Md text={x.q} blank /></span>
        </div>
        {x.c ? (
          <div className="flex flex-wrap gap-2">
            {x.c.map((o) => <button key={o} onClick={() => setChosen(o)} className={`border-2 font-semibold px-4 rounded-xl min-h-[44px] ${chosen === o ? 'border-blue text-blue' : 'border-line bg-paper'}`}>{o}</button>)}
          </div>
        ) : (
          <input ref={inp} className="inp w-full" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && nextQ()}
            placeholder="Javobni yozing" aria-label="Javob" autoComplete="off" autoCapitalize="off" spellCheck={false} />
        )}
      </div>
      <div className="mt-3.5 text-right"><button className="btn" onClick={nextQ}>{i + 1 < q.length ? 'Keyingi →' : 'Yakunlash'}</button></div>
    </div>
  );
}
