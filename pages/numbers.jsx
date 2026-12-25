import { useRef, useState } from 'react';
import { useStore, bump } from '@/lib/store';
import { numFr, say, sayList, stopSpeech } from '@/lib/utils';
import { PageHead } from '@/components/ui';
import { withSite } from '@/lib/data';

export async function getStaticProps() {
  return withSite({});
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const GROUPS = [
  ['0 – 20', range(0, 20)],
  ['21 – 69', range(21, 69)],
  ['70 – 100', range(70, 100)],
  ['Katta sonlar', [101, 110, 200, 250, 300, 500, 999, 1000, 2000, 2025, 2026, 10000]],
];
const randomN = () => { const r = Math.random(); return r < 0.5 ? Math.floor(Math.random() * 101) : r < 0.8 ? Math.floor(Math.random() * 1000) : 1900 + Math.floor(Math.random() * 130); };

function Dictation() {
  const { update } = useStore();
  const [n, setN] = useState(randomN);
  const [val, setVal] = useState('');
  const [res, setRes] = useState(null);
  const inp = useRef(null);
  const go = () => {
    if (res !== null) { const m = randomN(); setN(m); setVal(''); setRes(null); say(numFr(m), 0.85); inp.current?.focus(); return; }
    const v = parseInt(val.replace(/\D/g, ''), 10);
    if (Number.isNaN(v)) return;
    setRes(v === n);
    update(bump);
  };
  return (
    <div className="card paper text-center !py-7">
      <p className="text-mute mb-3">Sonni tinglang va raqam bilan yozing.</p>
      <div className="flex gap-2 justify-center flex-wrap">
        <button className="btn-ghost" onClick={() => say(numFr(n), 0.85)}>▶ Tinglash</button>
        <input ref={inp} className="inp !flex-none w-40" inputMode="numeric" value={val} readOnly={res !== null}
          onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} placeholder="Masalan: 75" aria-label="Son" />
        <button className="btn" onClick={go}>{res === null ? 'Tekshirish' : 'Keyingi →'}</button>
      </div>
      {res !== null && <div className={res ? 'fb-ok' : 'fb-bad'}>{res ? "✓ To'g'ri: " : '✗ Bu son: '}<b>{n}</b> — {numFr(n)}</div>}
    </div>
  );
}

export default function Numbers() {
  const [g, setG] = useState(0);
  const list = GROUPS[g][1];
  return (
    <div>
      <PageHead eyebrow="Les nombres" title="Sonlar"
        lead="Sonni bosing va qanday aytilishini eshiting. 0–16 gacha yodlanadi, qolganlari shulardan yasaladi. 70 = 60+10, 80 = 4×20, 90 = 4×20+10." />
      <div className="tabs" role="tablist">
        {GROUPS.map((x, i) => <button key={x[0]} className="tab" role="tab" aria-selected={i === g} onClick={() => setG(i)}>{x[0]}</button>)}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        <button className="btn" onClick={() => sayList(list.map(numFr))}>▶ Hammasini tartib bilan tinglash</button>
        <button className="btn-ghost" onClick={stopSpeech}>■ To'xtatish</button>
      </div>
      <div className="grid gap-2 mb-7 grid-cols-[repeat(auto-fill,minmax(min(100%,150px),1fr))]">
        {list.map((n) => (
          <button key={n} onClick={() => say(numFr(n))} className="card px-3 py-2.5 text-left flex flex-col gap-0.5 min-h-[70px] hover:border-blue">
            <span className="font-hand font-bold text-[28px] text-blue leading-none">{n}</span>
            <span className="text-sm font-semibold">{numFr(n)}</span>
          </button>
        ))}
      </div>
      <h2 className="sec">Eshitib yozing</h2>
      <Dictation />
    </div>
  );
}
