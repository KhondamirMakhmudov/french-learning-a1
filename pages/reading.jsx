import { useState } from 'react';
import { texts as loadTexts, withSite } from '@/lib/data';
import { useStore, bump } from '@/lib/store';
import { plain, say, sayList } from '@/lib/utils';
import { Play, PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  return withSite({ texts: await loadTexts() });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

// Savol: ism(lar), variant tanlash yoki kalit so'zli to'liq gap
function Question({ q, index, names: known }) {
  const { update } = useStore();
  const [val, setVal] = useState('');
  const [picked, setPicked] = useState(null);
  const [ok, setOk] = useState(null);

  const show = (good) => { setOk(good); if (good) update(bump); say(q.m); };
  const submit = () => {
    const v = plain(val);
    if (!v) return;
    if (q.names) {
      const names = known.filter((n) => new RegExp(`\\b${n}\\b`).test(v));
      show(names.length === q.names.length && q.names.every((n) => names.includes(n)));
    } else show(q.keys.every((k) => v.includes(plain(k))));
  };

  return (
    <div className={`card p-4 border-2 ${ok === null ? 'border-line' : ok ? 'border-ok' : 'border-bad'}`}>
      <div className="flex gap-3 items-start mb-3">
        <span className="font-hand font-bold text-2xl text-red w-[26px]">{index + 1}.</span>
        <span className="font-medium text-[17px]">
          {q.q} <Play text={q.q} size={32} className="inline-grid align-middle ml-1" label="Savolni tinglash" />
          <span className="block text-mute text-[13px]">{q.uz}</span>
        </span>
      </div>
      {q.c ? (
        <div className="flex flex-wrap gap-2">
          {q.c.map((o) => {
            const cls = ok !== null && o === q.a ? 'bg-ok border-ok text-white' : ok !== null && o === picked ? 'bg-bad border-bad text-white' : 'bg-paper border-line';
            return <button key={o} onClick={() => { if (ok !== null) return; setPicked(o); show(o === q.a); }} className={`border-2 font-semibold px-4 rounded-xl min-h-[44px] ${cls}`}>{o}</button>;
          })}
        </div>
      ) : (
        <div className="flex gap-2 flex-wrap">
          <input className="inp" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={q.names ? 'Ism(lar)' : 'Javobni yozing'} aria-label="Javob" autoComplete="off" spellCheck={false} />
          <button className="btn" onClick={submit}>Tekshirish</button>
        </div>
      )}
      {ok !== null && (
        <div className={ok ? 'fb-ok' : 'fb-bad'}>
          {ok ? "✓ To'g'ri! Namuna javob: " : "✗ To'g'ri javob: "}<b>{q.m}</b>
          <span className="block text-ink mt-1">{q.e}</span>
        </div>
      )}
    </div>
  );
}

export default function Reading({ texts }) {
  const [ti, setTi] = useState(0);
  const [uz, setUz] = useState(true);
  const T = texts[ti];
  if (!T) return <div><PageHead eyebrow="Compréhension" title="Matn tinglash" /><div className="card p-7 text-center text-mute">Hozircha matn yo'q.</div></div>;
  // Ism savollari uchun: matndagi so'zlovchilar ismlari
  const known = [...new Set(T.parts.map((p) => plain(p.who)).concat(T.qs.flatMap((q) => q.names || [])))];
  const allSentences = T.parts.flatMap((p) => p.s.map((x) => x[0]));
  return (
    <div>
      <PageHead eyebrow="Compréhension" title="Matn tinglash" />
      <div className="tabs" role="tablist">
        {texts.map((t, i) => <button key={t.title} className="tab" role="tab" aria-selected={i === ti} onClick={() => setTi(i)}>{t.title}</button>)}
      </div>
      <h2 className="text-[26px] mb-1.5">{T.title}</h2>
      <p className="lead">{T.lead} Gapni bosib, alohida eshitish mumkin.</p>
      <div className="flex flex-wrap gap-2 mb-3">
        <button className="btn" onClick={() => sayList(allSentences, 0.9)}>▶ Butun matnni tinglash</button>
        <button className="btn-ghost" onClick={() => sayList(allSentences, 0.6)}>▶ Sekin</button>
        <button className="btn-ghost" onClick={() => setUz(!uz)}>{uz ? 'Tarjimani yashirish' : "Tarjimani ko'rsatish"}</button>
      </div>
      <div className="grid gap-3.5 mb-[18px] grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))]">
        {T.parts.map((p) => (
          <div key={p.who} className="card p-4" style={{ borderTop: `6px solid ${p.c}` }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl">{p.who}</h3>
              <button className="btn-ghost !min-h-[40px] !px-3" onClick={() => sayList(p.s.map((x) => x[0]), 0.9)} aria-label={`${p.who} matnini tinglash`}>▶</button>
            </div>
            {p.s.map((x) => (
              <button key={x[0]} onClick={() => say(x[0])} className="block w-full text-left px-2 py-1.5 rounded-[10px] hover:bg-soft">
                <span className="font-medium text-[17px]">{x[0]}</span>
                {uz && <span className="block text-mute text-sm">{x[1]}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      {T.note && <p className="text-mute text-[13px]" dangerouslySetInnerHTML={{ __html: T.note }} />}
      <h2 className="sec mt-[22px]">Savollar</h2>
      <p className="text-mute -mt-1.5 mb-3" dangerouslySetInnerHTML={{ __html: T.qhint }} />
      <div className="grid gap-3" key={ti}>{T.qs.map((q, i) => <Question key={q.q + i} q={q} index={i} names={known} />)}</div>
      <h2 className="sec mt-[22px]">Matndagi yangi so'zlar</h2>
      <div className="grid gap-2">
        {T.v.map((r) => (
          <div key={r[0]} className="card grid grid-cols-[44px_minmax(0,1fr)] gap-2.5 items-center px-2.5 py-2">
            <Play text={r[0]} />
            <div><div className="font-semibold">{r[0]}</div><div className="text-red italic text-sm">{r[1]}</div><div className="text-mute text-[15px]">{r[2]}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
