// Ko'p sahifada ishlatiladigan UI bo'laklari: matn, ovoz tugmasi, progress, qoida, mashqlar.
import { useState } from 'react';
import PlayArrow from '@mui/icons-material/PlayArrowRounded';
import { useStore, bump } from '@/lib/store';
import { check, fullSentence, say } from '@/lib/utils';
import { trackAttempt } from '@/lib/track';

// **qalin** matnni <b> ga aylantiradi; ___ ni bo'sh joy chizig'i qiladi
export function Md({ text, blank }) {
  const parts = String(text).split(/(\*\*.+?\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <b key={i} className="font-semibold">{p.slice(2, -2)}</b>;
    if (!blank) return <span key={i}>{p}</span>;
    return p.split('___').map((q, j, arr) => (
      <span key={`${i}-${j}`}>{q}{j < arr.length - 1 && <u className="no-underline border-b-2 border-red px-4">&nbsp;</u>}</span>
    ));
  });
}

export function Play({ text, size = 40, label = 'Tinglash', className = '' }) {
  return (
    <button type="button" aria-label={label} onClick={(e) => { e.stopPropagation(); say(text); }}
      className={`grid place-items-center rounded-full bg-bluef text-white shrink-0 ${className}`}
      style={{ width: size, height: size, minHeight: size }}>
      <PlayArrow sx={{ fontSize: size * 0.55 }} />
    </button>
  );
}

export const Bar = ({ value, red }) => (
  <span className={`bar block ${red ? 'red' : ''}`}><i style={{ width: `${Math.min(100, value)}%` }} /></span>
);

export function Ring({ value, goal, size = 132 }) {
  const r = 56, C = 2 * Math.PI * r, p = Math.min(1, value / goal);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 132 132" width={size} height={size} className="-rotate-90">
        <circle cx="66" cy="66" r={r} fill="none" stroke="rgb(var(--line))" strokeWidth="12" />
        <circle cx="66" cy="66" r={r} fill="none" stroke="rgb(var(--red))" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - p)} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div><b className="font-hand text-[44px]">{value}</b><small className="block text-mute text-xs mt-1">/ {goal} bugun</small></div>
      </div>
    </div>
  );
}

// Dars qoidasi bloklari
export function RuleBlocks({ rule }) {
  const pre = rule.filter((b) => b.pre), rest = rule.filter((b) => !b.pre);
  const Block = ({ b }) => {
    if (b.h) return <h3><Md text={b.h} /></h3>;
    if (b.p) return <p><Md text={b.p} /></p>;
    if (b.w) return <div className="bg-warnbg text-warn rounded-xl px-3.5 py-2.5 my-2.5">⚠ <Md text={b.w} /></div>;
    if (b.t) {
      const head = b.t[0].some((c) => c);
      return (
        <div className="overflow-x-auto"><table>
          {head && <thead><tr>{b.t[0].map((c, i) => <th key={i}><Md text={c} /></th>)}</tr></thead>}
          <tbody>{b.t.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Md text={c} /></td>)}</tr>)}</tbody>
        </table></div>
      );
    }
    if (b.e) return (
      <div className="grid gap-1.5 my-1.5 mb-3.5">
        {b.e.map((r, i) => (
          <div key={i} className="grid grid-cols-[44px_minmax(0,1fr)] gap-2.5 items-center bg-soft rounded-xl px-2.5 py-1.5">
            <Play text={r[0]} />
            <div><div className="font-semibold">{r[0]}</div><div className="text-mute text-sm">{r[1]}</div></div>
          </div>
        ))}
      </div>
    );
    return null;
  };
  return (
    <div className="card rule p-[22px]">
      {pre.length > 0 && <div className="bg-soft rounded-[14px] px-[18px] py-4 mb-2">{pre.map((b, i) => <Block key={i} b={b} />)}</div>}
      {rest.map((b, i) => <Block key={i} b={b} />)}
    </div>
  );
}

// Bitta mashq kartochkasi. items: {id, x, lid, ls}
export function ExerciseCard({ item, index, showSrc, onAnswer, preview }) {
  const { st, update } = useStore();
  const { id, x } = item;
  const [val, setVal] = useState('');
  const [res, setRes] = useState(null);
  const [picked, setPicked] = useState(null);
  const correct = Array.isArray(x.a) ? x.a[0] : x.a;

  const finish = (r) => {
    setRes(r);
    onAnswer && onAnswer(r);
    if (r !== 'bad') say(fullSentence(x, correct), 0.95);
    if (preview) return; // admin ko'rinishida progress va statistika yozilmaydi
    trackAttempt(item.lid, id, r !== 'bad');
    update((n) => {
      bump(n);
      if (r !== 'bad') { n.done[id] = Date.now(); n.wrong[id] = { v: 0, t: Date.now() }; }
      else n.wrong[id] = { v: 1, t: Date.now() };
    });
  };
  const submit = () => { if (res) return; const r = check(val, x.a); if (r) finish(r); };
  const choose = (o) => { if (res) return; setPicked(o); finish(o === x.a ? 'ok' : 'bad'); };

  return (
    <div className={`card p-4 border-2 ${res === 'bad' ? 'border-bad' : res ? 'border-ok' : 'border-line'}`}>
      <div className="flex gap-3 items-start mb-3">
        <span className="shrink-0 font-hand font-bold text-2xl text-red w-[26px] leading-tight">{index + 1}.</span>
        <span className="font-medium text-[17px]">
          {x.i && <span className="block text-mute text-[13px] font-medium"><Md text={x.i} /></span>}
          <Md text={x.q} blank />
          {showSrc && <span className="block text-mute text-[13px] font-medium">{item.lid}-dars: {item.ls}</span>}
          {!showSrc && !preview && st.done[id] && !res && <span className="ml-1.5 align-middle inline-block bg-okbg text-ok text-xs font-semibold rounded-full px-2">bajarilgan</span>}
        </span>
      </div>
      {x.c ? (
        <div className="flex flex-wrap gap-2">
          {x.c.map((o) => {
            const cls = res && o === x.a ? 'bg-ok border-ok text-white' : res && o === picked ? 'bg-bad border-bad text-white' : 'bg-paper border-line';
            return <button key={o} onClick={() => choose(o)} className={`border-2 font-semibold px-4 rounded-xl min-h-[44px] ${cls}`}>{o}</button>;
          })}
        </div>
      ) : (
        <div className="flex gap-2 flex-wrap">
          <input className="inp" value={val} readOnly={!!res} onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="Javobni yozing" aria-label="Javob"
            autoComplete="off" autoCapitalize="off" spellCheck={false} />
          <button className="btn" onClick={submit}>Tekshirish</button>
        </div>
      )}
      {res && (
        <div className={res === 'ok' ? 'fb-ok' : res === 'warn' ? 'fb-warn' : 'fb-bad'} aria-live="polite">
          {res === 'ok' && "✓ To'g'ri!"}
          {res === 'warn' && <>✓ Deyarli to'g'ri, faqat accent va chiziqchalarga e'tibor bering: <b>{correct}</b></>}
          {res === 'bad' && <>✗ To'g'ri javob: <b>{correct}</b></>}
          {x.e && <span className="block text-ink mt-1"><Md text={x.e} /></span>}
        </div>
      )}
    </div>
  );
}

// Mashqlar ro'yxati + natija
export function ExerciseList({ items, showSrc, preview, empty = "Bu yerda hozircha mashq yo'q." }) {
  const [round, setRound] = useState(0);
  const [right, setRight] = useState(0);
  if (!items.length) return <div className="card p-7 text-center text-mute">{empty}</div>;
  return (
    <>
      <div className="grid gap-3" key={round}>
        {items.map((it, i) => (
          <ExerciseCard key={it.id} item={it} index={i} showSrc={showSrc} preview={preview} onAnswer={(r) => r !== 'bad' && setRight((v) => v + 1)} />
        ))}
      </div>
      <div className="card mt-4 flex flex-wrap gap-2.5 items-center justify-between px-4 py-3.5">
        <span>Natija: <b className="font-hand text-3xl text-blue">{right} / {items.length}</b></span>
        <button className="btn" onClick={() => { setRound((r) => r + 1); setRight(0); }}>Qayta boshlash</button>
      </div>
    </>
  );
}

export const PageHead = ({ eyebrow, title, lead }) => (
  <>
    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h1 className="text-[clamp(28px,4.4vw,40px)] mb-1.5">{title}</h1>
    {lead && <p className="lead">{lead}</p>}
  </>
);
