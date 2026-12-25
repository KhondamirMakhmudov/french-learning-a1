import Link from 'next/link';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import { allLessons, withSite } from '@/lib/data';
import { useStore, useAccount } from '@/lib/store';
import { sayList } from '@/lib/utils';
import { ExerciseList, Play, RuleBlocks } from '@/components/ui';
import { gated } from '@/lib/gate';


// Faqat shu darsning ma'lumoti sahifaga qo'shiladi
async function load({ params }) {
  const all = await allLessons();
  const i = all.findIndex((l) => l.id === params.id);
  if (i < 0) return { notFound: true };
  const l = all[i];
  const nav = (x) => (x ? { id: x.id, s: x.s } : null);
  return withSite({
    lesson: { ...l, items: l.x.map((x) => ({ id: x.id, x, lid: l.id, ls: l.s })) },
    prev: nav(all[i - 1]),
    next: nav(all[i + 1]),
    index: i,
  });
}
export const getServerSideProps = (ctx) => gated(ctx, load, { lessonId: ctx.params.id });

function Vocab({ list }) {
  const { st, update } = useStore();
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState({});
  const toggleKnown = (k) => update((n) => {
    const c = n.cards[k];
    n.cards[k] = c && c.b >= 3 ? { b: 0, d: 0, t: Date.now() } : { b: 3, d: Date.now() + 7 * 864e5, t: Date.now() };
  });
  return (
    <>
      <div className="flex flex-wrap gap-2 mb-3">
        <button className="btn-ghost" onClick={() => sayList(list.map((r) => r[0]))}>▶ Hammasini tinglash</button>
        <button className="btn-ghost" onClick={() => { setHide(!hide); setShown({}); }}>{hide ? "Tarjimani ko'rsatish" : 'Tarjimani yashirish'}</button>
      </div>
      <div className="grid gap-2">
        {list.map((r) => {
          const known = (st.cards[r[0]] || {}).b >= 3;
          return (
            <div key={r[0]} className="card grid grid-cols-[44px_minmax(0,1fr)_44px] gap-2.5 items-center px-2.5 py-2">
              <Play text={r[0]} />
              <div>
                <div className="font-semibold">{r[0]}</div>
                <div className="text-red italic text-sm">{r[1]}</div>
                <div onClick={() => setShown({ ...shown, [r[0]]: true })} className={`text-mute text-[15px] ${hide && !shown[r[0]] ? 'blur-uz' : ''}`}>{r[2]}</div>
              </div>
              <button onClick={() => toggleKnown(r[0])} aria-pressed={known} aria-label="Yodladim" title="Yodladim"
                className={`w-10 h-10 rounded-full border-2 font-bold ${known ? 'bg-ok border-ok text-white' : 'border-line text-mute'}`}>✓</button>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Lesson({ lesson: l, prev, next, index, site }) {
  const { st, update } = useStore();
  const { account } = useAccount();
  const S = site.settings;
  // Mehmon ochiq darsda: keyingi dars yopiq bo'lsa, ro'yxatdan o'tishni taklif qilamiz
  const nextLocked = S.requireLogin && account === null && next && index + 1 >= (Number(S.freeLessons) || 0);
  const [tab, setTab] = useState('r');
  useEffect(() => { setTab('r'); update((n) => { n.last = { v: l.id, t: Date.now() }; }); }, [l.id]); // eslint-disable-line
  const doneN = l.items.filter((it) => st.done[it.id]).length;

  return (
    <div>
      <Head><title>{`${l.id}. ${l.s} — Fransuz daftari`}</title></Head>
      <div className="flex items-center gap-2 flex-wrap mb-4">
        <Link className="btn-ghost" href="/lessons/">← Darslar</Link>
        <span className="flex-1" />
        {prev && <Link className="btn-ghost" href={`/lessons/${prev.id}/`} aria-label="Oldingi dars">‹ {prev.id}</Link>}
        {next && <Link className="btn-ghost" href={`/lessons/${next.id}/`} aria-label="Keyingi dars">{next.id} ›</Link>}
      </div>
      <div className="mb-4">
        <span className="eyebrow">{l.part}-qism · {l.id}-dars{l.p && site.settings.showBookPages ? ` · kitobda ${l.p}-bet` : ''}</span>
        <h1 className="text-[clamp(26px,4vw,36px)] mt-0.5 mb-1.5">{l.s}</h1>
        <p className="italic text-[17px] text-mute">{l.t}</p>
      </div>
      {l.d && (
        <div className="card paper mb-[18px]">
          <b className="font-hand font-bold text-[22px] text-red">Bu dars nima haqida?</b>
          <p className="mt-0.5 max-w-[68ch]">{l.d}</p>
          {l.en && <p className="text-mute text-sm italic mt-1.5">EN: {l.en}</p>}
        </div>
      )}
      <div className="tabs" role="tablist">
        <button className="tab" role="tab" aria-selected={tab === 'r'} onClick={() => setTab('r')}>Qoida</button>
        <button className="tab" role="tab" aria-selected={tab === 'v'} onClick={() => setTab('v')}>Lug'at ({(l.v || []).length})</button>
        <button className="tab" role="tab" aria-selected={tab === 'x'} onClick={() => setTab('x')}>Mashqlar ({doneN}/{l.items.length})</button>
      </div>
      {tab === 'r' && <RuleBlocks rule={l.rule || []} />}
      {tab === 'v' && <Vocab list={l.v || []} />}
      {tab === 'x' && <ExerciseList key={l.id} items={l.items} />}
      {nextLocked ? (
        <div className="card paper mt-[18px] flex flex-wrap items-center gap-4 justify-between">
          <div>
            <b className="font-hand font-bold text-[22px] text-red">Davom etamizmi?</b>
            <p className="text-[15px]">Keyingi dars, <b>{next.s}</b>, va qolgan barcha darslar bepul akkaunt bilan ochiladi. Progressingiz ham saqlanadi.</p>
          </div>
          <Link className="btn" href={`/kirish/?tab=register&next=${encodeURIComponent(`/lessons/${next.id}/`)}`}>Bepul ro'yxatdan o'tish <ArrowForward fontSize="small" /></Link>
        </div>
      ) : next && (
        <div className="mt-[18px] text-right">
          <Link className="btn-ghost" href={`/lessons/${next.id}/`}>Keyingi dars: {next.s} <ArrowForward fontSize="small" /></Link>
        </div>
      )}
    </div>
  );
}
