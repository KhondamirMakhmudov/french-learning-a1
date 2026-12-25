import { useEffect, useRef, useState } from 'react';
import PlayArrow from '@mui/icons-material/PlayArrowRounded';
import { verbs as loadVerbs, withSite } from '@/lib/data';
import { useStore, bump } from '@/lib/store';
import { check, norm, say } from '@/lib/utils';
import { PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  return withSite({ verbs: await loadVerbs() });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

const TN = { pr: 'Hozirgi (présent)', pc: "O'tgan (passé composé)", im: "O'tgan davomli (imparfait)", fp: 'Yaqin kelasi (futur proche)', fu: 'Kelasi (futur simple)' };
const GN = { er: '-er', ir: '-ir (finir)', irr: "Noto'g'ri" };
const PRO = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'];
const vowel = (f) => /^[aeiouyéèêâîôh]/i.test(f);
const pron = (i, f) => (i === 0 && vowel(f) ? "j'" : PRO[i]);
const spoken = (i, f) => (i === 0 && vowel(f) ? "j'" : ['je ', 'tu ', 'il ', 'nous ', 'vous ', 'ils '][i]) + f;

// Bitta fe'lning 5 zamondagi jadvali
function Conj({ v, hl }) {
  return (
    <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))]">
      {Object.keys(TN).map((t) => (
        <div key={t} className="card px-4 py-3.5">
          <h3 className="text-[15px] text-blue mb-2">{TN[t]}</h3>
          <ol className="grid gap-1">
            {v.t[t].map((f, i) => (
              <li key={i} className={`grid grid-cols-[minmax(0,1fr)_32px] items-center text-[15px] ${hl && hl[0] === t && hl[1] === i ? 'bg-warnbg rounded-lg px-1.5 -mx-1.5' : ''}`}>
                <span>{pron(i, f)}{pron(i, f) === "j'" ? '' : ' '}<b className="font-semibold">{f}</b></span>
                <button onClick={() => say(spoken(i, f))} aria-label="Tinglash" className="w-[30px] h-[30px] rounded-full bg-soft text-blue grid place-items-center"><PlayArrow sx={{ fontSize: 16 }} /></button>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function Trainer({ verbs }) {
  const { update } = useStore();
  const [tenses, setTenses] = useState({ pr: 1, pc: 1 });
  const [groups, setGroups] = useState({ er: 1, ir: 1, irr: 1 });
  const [q, setQ] = useState(null);
  const [val, setVal] = useState('');
  const [res, setRes] = useState(null);
  const [stat, setStat] = useState({ ok: 0, n: 0 });
  const inp = useRef(null);

  const pick = () => {
    const ts = Object.keys(tenses).filter((k) => tenses[k]), pool = verbs.filter((v) => groups[v.g]);
    if (!ts.length || !pool.length) return null;
    return { v: pool[Math.floor(Math.random() * pool.length)], t: ts[Math.floor(Math.random() * ts.length)], i: Math.floor(Math.random() * 6) };
  };
  const next = () => { setQ(pick()); setVal(''); setRes(null); setTimeout(() => inp.current?.focus({ preventScroll: true }), 0); };
  useEffect(next, [tenses, groups]); // eslint-disable-line

  const toggle = (set, k) => set((o) => { const n = { ...o }; if (n[k]) delete n[k]; else n[k] = 1; return n; });
  const go = () => {
    if (res) return next();
    const form = q.v.t[q.t][q.i];
    const v = norm(val).replace(/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )/, '');
    const r = check(v, [form].concat(q.v.alt?.[q.t]?.[q.i] || []));
    if (!r) return;
    setRes(r);
    setStat((s) => ({ ok: s.ok + (r !== 'bad' ? 1 : 0), n: s.n + 1 }));
    update(bump);
    say(spoken(q.i, form));
  };

  return (
    <>
      <div className="card px-4 py-3.5 mb-3.5">
        <div className="text-mute text-[13px] mb-1.5">Zamonlar</div>
        <div className="flex flex-wrap gap-1.5 mb-2.5">{Object.keys(TN).map((t) => <button key={t} className="chip" aria-pressed={!!tenses[t]} onClick={() => toggle(setTenses, t)}>{TN[t]}</button>)}</div>
        <div className="text-mute text-[13px] mb-1.5">Fe'l turlari</div>
        <div className="flex flex-wrap gap-1.5">{Object.keys(GN).map((g) => <button key={g} className="chip" aria-pressed={!!groups[g]} onClick={() => toggle(setGroups, g)}>{GN[g]}</button>)}</div>
      </div>
      {!q ? <div className="card p-7 text-center text-mute">Kamida bitta zamon va fe'l turini tanlang.</div> : (
        <>
          <div className="card paper text-center !py-7">
            <div className="font-head font-bold text-[clamp(30px,6vw,44px)]">{q.v.v}</div>
            <div className="text-mute">{q.v.uz}</div>
            <span className="inline-block bg-soft text-blue rounded-full px-3 py-1 font-semibold text-sm mt-2 mb-4">{TN[q.t]}</span>
            <div className="flex gap-2 items-center max-w-[460px] mx-auto flex-wrap">
              <span className="font-hand font-bold text-[26px] text-red min-w-[70px] text-right">{pron(q.i, q.v.t[q.t][q.i])}</span>
              <input ref={inp} className="inp" value={val} readOnly={!!res} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()}
                placeholder="Fe'l shaklini yozing" aria-label="Fe'l shakli" autoComplete="off" autoCapitalize="off" spellCheck={false} />
              <button className="btn" onClick={go}>{res ? 'Keyingi →' : 'Tekshirish'}</button>
            </div>
            {res && (
              <div className={res === 'ok' ? 'fb-ok' : res === 'warn' ? 'fb-warn' : 'fb-bad'}>
                {res === 'bad' ? "✗ To'g'ri javob: " : res === 'warn' ? "✓ Deyarli to'g'ri, accentlarga qarang: " : "✓ To'g'ri: "}<b>{spoken(q.i, q.v.t[q.t][q.i])}</b>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center flex-wrap gap-2 my-3">
            <span className="text-mute">Bu mashg'ulotda: <b className="text-ink">{stat.ok} / {stat.n}</b> to'g'ri</span>
            <button className="btn-ghost" onClick={next}>O'tkazib yuborish</button>
          </div>
          {res && <><h3 className="sec text-base">{q.v.v} — to'liq jadval</h3><Conj v={q.v} hl={[q.t, q.i]} /></>}
        </>
      )}
    </>
  );
}

export default function Verbs({ verbs }) {
  const [mode, setMode] = useState('q');
  const [sel, setSel] = useState('être');
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('v');
    if (v && verbs.some((x) => x.v === v)) { setSel(v); setMode('t'); }
  }, []); // eslint-disable-line
  const v = verbs.find((x) => x.v === sel);
  return (
    <div>
      <PageHead eyebrow="Conjugaison" title="Fe'l trenajyori" lead={`Kitobdagi ${verbs.length} ta fe'lni beshta zamonda tuslashni mashq qiling yoki jadvalini ko'ring.`} />
      <div className="tabs" role="tablist">
        <button className="tab" role="tab" aria-selected={mode === 'q'} onClick={() => setMode('q')}>Mashq</button>
        <button className="tab" role="tab" aria-selected={mode === 't'} onClick={() => setMode('t')}>Tuslanish jadvali</button>
      </div>
      {mode === 'q' ? <Trainer verbs={verbs} /> : (
        <>
          <select value={sel} onChange={(e) => setSel(e.target.value)} aria-label="Fe'l" className="mb-3.5 text-base px-3 py-2.5 rounded-xl border-2 border-line bg-card min-h-[46px] max-w-full">
            {verbs.map((x) => <option key={x.v} value={x.v}>{x.v} — {x.uz}</option>)}
          </select>
          <Conj v={v} />
        </>
      )}
    </div>
  );
}
