import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import ArrowBack from '@mui/icons-material/ArrowBackRounded';
import OpenInNew from '@mui/icons-material/OpenInNewRounded';
import WarningAmber from '@mui/icons-material/WarningAmberRounded';
import PlaylistAdd from '@mui/icons-material/PlaylistAddRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { say } from '@/lib/utils';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Card, Empty, Field, IconBtn, Input, Modal, RowTools, SaveBar, Select, Spinner, Switch, Textarea, insertAt, move, removeAt, setAt, useEditorGuards, useUi } from '@/components/admin/kit';
import { ExerciseList, Play, RuleBlocks } from '@/components/ui';
import PlayArrow from '@mui/icons-material/PlayArrowRounded';

export const getServerSideProps = requireAdminPage;

const pick = (l) => ({ partId: l.partId, title: l.title, topic: l.topic, description: l.description, en: l.en, page: l.page ?? '', published: l.published, rule: l.rule, vocab: l.vocab, exercises: l.exercises });
const newId = (lid) => `${lid}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

// ---------------- Asosiy ma'lumotlar ----------------
function BasicTab({ form, set, parts }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Card title="Mavzu">
        <div className="grid gap-4">
          <Field label="Mavzu nomi (o'zbekcha)" hint="Darslar ro'yxatida va sahifa sarlavhasida katta harflar bilan chiqadi"><Input value={form.topic} onChange={(e) => set({ topic: e.target.value })} /></Field>
          <Field label="Fransuzcha misol gap" hint="Sarlavha ostida kursivda chiqadi"><Input value={form.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="«Bu dars nima haqida?» izohi" hint="1–2 gap: mavzu nima va nima uchun kerak"><Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} /></Field>
          <Field label="Inglizcha qisqa izoh (EN)" hint="Masalan: Possession with avoir (to have)"><Input value={form.en} onChange={(e) => set({ en: e.target.value })} /></Field>
        </div>
      </Card>
      <div className="grid gap-5 content-start">
        <Card title="Joylashuv">
          <div className="grid gap-4">
            <Field label="Qism"><Select value={form.partId} onChange={(e) => set({ partId: Number(e.target.value) })}>{parts.map((p) => <option key={p.id} value={p.id}>{p.id}. {p.title}</option>)}</Select></Field>
            <Field label="Kitobdagi bet" hint="Bo'sh qoldirsangiz ko'rsatilmaydi"><Input type="number" min="1" value={form.page} onChange={(e) => set({ page: e.target.value })} /></Field>
          </div>
        </Card>
        <Card title="Holati">
          <Switch checked={form.published} onChange={(v) => set({ published: v })} label={form.published ? "Saytda ko'rinadi" : 'Yashirin (qoralama)'} />
          <p className="text-xs text-mute mt-2">Yashirin dars saytda ham, qidiruvda ham chiqmaydi.</p>
        </Card>
      </div>
    </div>
  );
}

// ---------------- Qoida bloklari ----------------
const BLOCKS = {
  h: { label: 'Sarlavha', make: () => ({ h: '' }) },
  p: { label: 'Matn', make: () => ({ p: '' }) },
  w: { label: 'Ogohlantirish', make: () => ({ w: '' }) },
  t: { label: 'Jadval', make: () => ({ t: [['', ''], ['', '']] }) },
  e: { label: 'Misollar (ovozli)', make: () => ({ e: [['', '']] }) },
};
const typeOf = (b) => ['h', 'p', 'w', 't', 'e'].find((k) => k in b);

function TableEditor({ rows, onChange }) {
  const cols = rows[0]?.length || 1;
  const setCell = (r, c, v) => onChange(rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)));
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}><input value={cell} onChange={(e) => setCell(r, c, e.target.value)} placeholder={r === 0 ? 'Sarlavha' : ''}
                    className={`min-w-[120px] w-full rounded-lg border border-line px-2 py-1.5 text-sm outline-none focus:border-blue ${r === 0 ? 'bg-soft font-semibold' : 'bg-paper'}`} /></td>
                ))}
                <td><IconBtn title="Qatorni o'chirish" disabled={rows.length <= 1} onClick={() => onChange(removeAt(rows, r))}>×</IconBtn></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 mt-2 flex-wrap">
        <Btn size="sm" variant="ghost" onClick={() => onChange([...rows, Array(cols).fill('')])}>+ Qator</Btn>
        <Btn size="sm" variant="ghost" onClick={() => onChange(rows.map((r) => [...r, '']))}>+ Ustun</Btn>
        <Btn size="sm" variant="plain" disabled={cols <= 1} onClick={() => onChange(rows.map((r) => r.slice(0, -1)))}>− Oxirgi ustun</Btn>
        <span className="text-xs text-mute self-center">Birinchi qator sarlavha. Hammasi bo'sh bo'lsa, sarlavhasiz jadval.</span>
      </div>
    </div>
  );
}

function PairsEditor({ rows, onChange, a = 'Fransuzcha', b = "O'zbekcha", play = true }) {
  return (
    <div className="grid gap-2">
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-center">
          <Input value={r[0]} placeholder={a} onChange={(e) => onChange(setAt(rows, i, [e.target.value, r[1]]))} />
          <Input value={r[1]} placeholder={b} onChange={(e) => onChange(setAt(rows, i, [r[0], e.target.value]))} />
          <div className="flex">
            {play && <IconBtn title="Tinglash" onClick={() => r[0] && say(r[0])}><PlayArrow sx={{ fontSize: 18 }} /></IconBtn>}
            <IconBtn title="O'chirish" className="hover:!text-bad" onClick={() => onChange(removeAt(rows, i))}>×</IconBtn>
          </div>
        </div>
      ))}
      <div><Btn size="sm" variant="ghost" onClick={() => onChange([...rows, ['', '']])}>+ Qator</Btn></div>
    </div>
  );
}

function RuleTab({ rule, onChange }) {
  const [adding, setAdding] = useState(null); // qaysi joyga qo'shiladi
  const setBlock = (i, b) => onChange(setAt(rule, i, b));
  const add = (type, at = rule.length) => { onChange(insertAt(rule, at, BLOCKS[type].make())); setAdding(null); };
  const AddMenu = ({ at }) => (
    <div className="flex flex-wrap gap-1.5 justify-center py-1">
      {Object.entries(BLOCKS).map(([k, v]) => <Btn key={k} size="sm" variant="ghost" onClick={() => add(k, at)}>+ {v.label}</Btn>)}
    </div>
  );
  return (
    <div className="grid gap-3">
      <div className="text-sm text-mute card px-4 py-3">
        Matnda <b>**qalin**</b> yozish uchun so'zni ikki yulduzcha orasiga oling. «Asosiy g'oya» belgilangan bloklar qoida boshida alohida rangli qutida chiqadi.
      </div>
      {!rule.length && <Card><Empty>Qoida hali bo'sh. Quyidan birinchi blokni qo'shing.</Empty></Card>}
      {rule.map((b, i) => {
        const t = typeOf(b);
        return (
          <div key={i}>
            <div className={`card p-4 ${b.pre ? 'border-l-4 !border-l-red' : ''}`}>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wide text-blue bg-soft rounded-md px-2 py-1">{BLOCKS[t]?.label || t}</span>
                <label className="flex items-center gap-1.5 text-sm text-mute cursor-pointer select-none">
                  <input type="checkbox" checked={!!b.pre} onChange={(e) => setBlock(i, { ...b, pre: e.target.checked || undefined })} className="accent-[rgb(var(--red))]" />Asosiy g'oya
                </label>
                <span className="flex-1" />
                <RowTools i={i} n={rule.length} onMove={(a, z) => onChange(move(rule, a, z))} onCopy={(k) => onChange(insertAt(rule, k + 1, structuredClone(rule[k])))} onDelete={(k) => onChange(removeAt(rule, k))} />
              </div>
              {t === 'h' && <Input value={b.h} onChange={(e) => setBlock(i, { ...b, h: e.target.value })} placeholder="Bo'lim sarlavhasi" className="font-semibold" />}
              {t === 'p' && <Textarea value={b.p} onChange={(e) => setBlock(i, { ...b, p: e.target.value })} placeholder="Tushuntirish matni" />}
              {t === 'w' && <Textarea value={b.w} onChange={(e) => setBlock(i, { ...b, w: e.target.value })} placeholder="Diqqat qilish kerak bo'lgan narsa" className="!bg-warnbg" />}
              {t === 't' && <TableEditor rows={b.t} onChange={(rows) => setBlock(i, { ...b, t: rows })} />}
              {t === 'e' && <PairsEditor rows={b.e} onChange={(rows) => setBlock(i, { ...b, e: rows })} />}
            </div>
            <div className="h-6 flex items-center justify-center group">
              {adding === i ? <AddMenu at={i + 1} /> : <button onClick={() => setAdding(i)} className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs text-blue font-semibold">+ shu yerga blok qo'shish</button>}
            </div>
          </div>
        );
      })}
      <Card><div className="text-sm font-semibold mb-2 text-center">Blok qo'shish</div><AddMenu /></Card>
    </div>
  );
}

// ---------------- Lug'at ----------------
function VocabTab({ vocab, onChange }) {
  const [bulk, setBulk] = useState(null);
  const applyBulk = () => {
    const rows = bulk.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((r) => r[0]).map((r) => [r[0], r[1] || '', r[2] || '']);
    onChange([...vocab, ...rows]);
    setBulk(null);
  };
  return (
    <Card title={`Lug'at (${vocab.length})`} actions={<div className="flex gap-2"><Btn size="sm" variant="ghost" onClick={() => setBulk('')}><PlaylistAdd fontSize="small" />Ommaviy qo'shish</Btn><Btn size="sm" onClick={() => onChange([...vocab, ['', '', '']])}>+ So'z</Btn></div>}>
      {!vocab.length ? <Empty>Lug'at bo'sh.</Empty> : (
        <div className="grid gap-2">
          <div className="hidden md:grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-2 text-xs font-semibold text-mute px-1">
            <span>Fransuzcha</span><span>O'qilishi</span><span>O'zbekcha</span><span className="w-[150px]" />
          </div>
          {vocab.map((r, i) => (
            <div key={i} className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-2 items-center p-2 md:p-0 rounded-xl bg-soft md:bg-transparent">
              <Input value={r[0]} placeholder="une voiture" onChange={(e) => onChange(setAt(vocab, i, [e.target.value, r[1], r[2]]))} className="font-semibold" />
              <Input value={r[1]} placeholder="ün vuatür" onChange={(e) => onChange(setAt(vocab, i, [r[0], e.target.value, r[2]]))} className="italic" />
              <Input value={r[2]} placeholder="mashina" onChange={(e) => onChange(setAt(vocab, i, [r[0], r[1], e.target.value]))} />
              <div className="flex items-center">
                <IconBtn title="Tinglash" onClick={() => r[0] && say(r[0])}><PlayArrow sx={{ fontSize: 18 }} /></IconBtn>
                <RowTools i={i} n={vocab.length} onMove={(a, z) => onChange(move(vocab, a, z))} onDelete={(k) => onChange(removeAt(vocab, k))} />
              </div>
            </div>
          ))}
        </div>
      )}
      {bulk !== null && (
        <Modal title="Ommaviy qo'shish" onClose={() => setBulk(null)}>
          <p className="text-sm text-mute mb-3">Har bir qatorga bitta so'z: <code className="bg-soft px-1 rounded">fransuzcha | o'qilishi | o'zbekcha</code></p>
          <Textarea autoGrow={false} rows={8} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"une voiture | ün vuatür | mashina\nun vélo | ön velo | velosiped"} className="font-mono text-sm" />
          <div className="flex justify-end gap-2 mt-4"><Btn variant="ghost" onClick={() => setBulk(null)}>Bekor qilish</Btn><Btn onClick={applyBulk} disabled={!bulk.trim()}>Qo'shish</Btn></div>
        </Modal>
      )}
    </Card>
  );
}

// ---------------- Mashqlar ----------------
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
function problems(x) {
  const p = [];
  if (!x.q.trim()) p.push("Savol matni bo'sh");
  if (x.c) {
    if (x.c.length < 2) p.push('Kamida 2 ta variant kerak');
    if (!x.c.includes(x.a)) p.push("To'g'ri javob variantlar orasida yo'q");
  } else if (!x.a?.length) p.push("To'g'ri javob kiritilmagan");
  if (!x.c && !x.q.includes('___') && !x.i) p.push("Bo'sh joy (___) ham, topshiriq ham yo'q — o'quvchi nima yozishini bilmasligi mumkin");
  return p;
}

function ExerciseItem({ x, i, n, onChange, tools }) {
  const isChoice = Array.isArray(x.c);
  const [aText, setAText] = useState((Array.isArray(x.a) ? x.a : []).join('\n'));
  const [cText, setCText] = useState((x.c || []).join('\n'));
  useEffect(() => { if (!isChoice) setAText((x.a || []).join('\n')); }, [x.id]); // eslint-disable-line
  const warn = problems(x);
  const toChoice = () => { const c = aText ? lines(aText) : ['', '']; setCText(c.join('\n')); onChange({ ...x, c, a: c[0] || '' }); };
  const toFill = () => { const { c, ...rest } = x; onChange({ ...rest, a: x.a ? [x.a] : [] }); setAText(x.a || ''); };
  return (
    <div className={`card p-4 ${warn.length ? 'border-l-4 !border-l-warn' : ''}`}>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="font-hand font-bold text-2xl text-red w-7">{i + 1}.</span>
        <div className="flex bg-soft rounded-lg p-0.5 text-sm font-semibold">
          <button onClick={() => isChoice && toFill()} className={`px-3 py-1 rounded-md ${!isChoice ? 'bg-card text-blue shadow-card' : 'text-mute'}`}>Yozma javob</button>
          <button onClick={() => !isChoice && toChoice()} className={`px-3 py-1 rounded-md ${isChoice ? 'bg-card text-blue shadow-card' : 'text-mute'}`}>Variant tanlash</button>
        </div>
        <span className="flex-1" />
        {tools}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Topshiriq (ixtiyoriy)" hint="Masalan: Inkor qiling"><Input value={x.i || ''} onChange={(e) => onChange({ ...x, i: e.target.value || undefined })} /></Field>
        <Field label="Savol" hint="Bo'sh joy uchun ___ (uchta pastki chiziq), maslahat uchun (qavs)"><Input value={x.q} onChange={(e) => onChange({ ...x, q: e.target.value })} placeholder="Je ___ français. (être)" className="font-medium" /></Field>
        {!isChoice ? (
          <Field label="To'g'ri javob(lar)" hint="Har qatorga bitta variant. Birinchisi asosiy javob sifatida ko'rsatiladi.">
            <Textarea value={aText} onChange={(e) => { setAText(e.target.value); onChange({ ...x, a: lines(e.target.value) }); }} placeholder="suis" />
          </Field>
        ) : (
          <div className="grid gap-3">
            <Field label="Variantlar" hint="Har qatorga bitta variant">
              <Textarea value={cText} onChange={(e) => { setCText(e.target.value); const c = lines(e.target.value); onChange({ ...x, c, a: c.includes(x.a) ? x.a : c[0] || '' }); }} placeholder={'un\nune'} />
            </Field>
            <Field label="To'g'ri variant"><Select value={x.a} onChange={(e) => onChange({ ...x, a: e.target.value })}>{x.c.map((o) => <option key={o} value={o}>{o}</option>)}</Select></Field>
          </div>
        )}
        <Field label="Izoh (javobdan keyin chiqadi)" hint="Nega aynan shunday ekanini qisqa tushuntiring"><Textarea value={x.e || ''} onChange={(e) => onChange({ ...x, e: e.target.value || undefined })} /></Field>
      </div>
      {warn.length > 0 && <ul className="mt-3 text-sm text-warn grid gap-1">{warn.map((w) => <li key={w} className="flex gap-1.5 items-start"><WarningAmber sx={{ fontSize: 17 }} />{w}</li>)}</ul>}
    </div>
  );
}

function ExercisesTab({ list, onChange, lessonId }) {
  const add = (choice) => onChange([...list, choice ? { id: newId(lessonId), q: '', c: ['', ''], a: '' } : { id: newId(lessonId), q: '', a: [] }]);
  const nWarn = list.filter((x) => problems(x).length).length;
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-mute flex-1">{list.length} ta mashq{nWarn ? <b className="text-warn"> · {nWarn} tasida kamchilik bor</b> : ''}. Avvalgi foydalanuvchilar progressi o'chmasligi uchun har bir mashqning o'z id'si bor.</span>
        <Btn size="sm" variant="ghost" onClick={() => add(true)}>+ Variantli mashq</Btn>
        <Btn size="sm" onClick={() => add(false)}>+ Yozma mashq</Btn>
      </div>
      {!list.length && <Card><Empty>Mashqlar hali yo'q.</Empty></Card>}
      {list.map((x, i) => (
        <ExerciseItem key={x.id} x={x} i={i} n={list.length} onChange={(v) => onChange(setAt(list, i, v))}
          tools={<RowTools i={i} n={list.length} onMove={(a, z) => onChange(move(list, a, z))} onCopy={(k) => onChange(insertAt(list, k + 1, { ...structuredClone(list[k]), id: newId(lessonId) }))} onDelete={(k) => onChange(removeAt(list, k))} />} />
      ))}
    </div>
  );
}

// ---------------- Ko'rinish (saytdagidek) ----------------
function PreviewTab({ form, id }) {
  const items = form.exercises.map((x) => ({ id: x.id, x, lid: id, ls: form.topic }));
  return (
    <div className="max-w-[860px]">
      <p className="text-sm text-mute mb-4">Saqlanmagan o'zgarishlar bilan dars saytda shunday ko'rinadi. Bu yerda bergan javoblaringiz statistikaga yozilmaydi.</p>
      <span className="eyebrow">{form.partId}-qism · {id}-dars{form.page ? ` · kitobda ${form.page}-bet` : ''}</span>
      <h1 className="text-[clamp(26px,4vw,36px)] mt-0.5 mb-1.5">{form.topic || 'Mavzu nomi'}</h1>
      <p className="italic text-[17px] text-mute mb-4">{form.title}</p>
      {form.description && (
        <div className="card paper mb-5"><b className="font-hand text-[22px] text-red">Bu dars nima haqida?</b><p className="mt-0.5">{form.description}</p>{form.en && <p className="text-mute text-sm italic mt-1.5">EN: {form.en}</p>}</div>
      )}
      <h2 className="sec">Qoida</h2>
      <RuleBlocks rule={form.rule} />
      <h2 className="sec mt-6">Lug'at</h2>
      <div className="grid gap-2">
        {form.vocab.map((r, i) => (
          <div key={i} className="card grid grid-cols-[44px_minmax(0,1fr)] gap-2.5 items-center px-2.5 py-2"><Play text={r[0]} /><div><div className="font-semibold">{r[0]}</div><div className="text-red italic text-sm">{r[1]}</div><div className="text-mute text-[15px]">{r[2]}</div></div></div>
        ))}
      </div>
      <h2 className="sec mt-6">Mashqlar</h2>
      <ExerciseList key={JSON.stringify(form.exercises)} items={items} preview />
    </div>
  );
}

// ---------------- Sahifa ----------------
const TABS = [['b', 'Asosiy'], ['r', 'Qoida'], ['v', "Lug'at"], ['x', 'Mashqlar'], ['p', "Ko'rinish"]];

export default function LessonEditor() {
  const router = useRouter();
  const { id } = router.query;
  const { toast, ask } = useUi();
  const { data, isLoading, error } = useGetQuery({ key: ['lesson', id], url: `/api/admin/lessons/${id}`, enabled: !!id });
  const { data: listData } = useGetQuery({ key: ['lessons'], url: '/api/admin/lessons' });
  const [form, setForm] = useState(null);
  const [snap, setSnap] = useState('');
  const [tab, setTab] = useState('b');
  useEffect(() => { if (router.query.tab) setTab(String(router.query.tab)); }, [router.query.tab]);
  useEffect(() => { if (data) { const f = pick(data); setForm(f); setSnap(JSON.stringify(f)); } }, [data]);
  const dirty = !!form && JSON.stringify(form) !== snap;
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = usePostQuery({ invalidate: [['lessons'], ['stats']] });
  const doSave = useCallback(() => {
    if (!dirty || save.isPending) return;
    const wasPublished = JSON.parse(snap).published;
    save.mutate({ url: `/api/admin/lessons/${id}`, method: 'PUT', body: { ...form, publishedChanged: wasPublished !== form.published } }, {
      onSuccess: (r) => { const f = pick(r.lesson); setForm(f); setSnap(JSON.stringify(f)); toast(`Saqlandi. Saytda yangilandi (${r.revalidated} sahifa).`); },
      onError: (e) => toast(e.message, 'err'),
    });
  }, [dirty, form, id, snap, save, toast]);
  useEditorGuards(dirty, doSave);

  // Boshqa darsga o'tishda ogohlantirish
  useEffect(() => {
    const h = (url) => { if (dirty && !url.startsWith(`/admin/lessons/${id}`) && !window.confirm("Saqlanmagan o'zgarishlar yo'qoladi. Davom etasizmi?")) { router.events.emit('routeChangeError'); throw 'cancel'; } };
    router.events.on('routeChangeStart', h);
    return () => router.events.off('routeChangeStart', h);
  }, [dirty, id, router]);

  const order = useMemo(() => (listData?.lessons || []).slice().sort((a, b) => a.partId - b.partId || a.order - b.order), [listData]);
  const idx = order.findIndex((l) => l.id === id);
  const counts = form ? { r: form.rule.length, v: form.vocab.length, x: form.exercises.length } : {};

  if (error) return <div className="fb-bad">{error.message}</div>;
  if (isLoading || !form || !listData) return <Spinner />;

  return (
    <div>
      <div className="flex items-center gap-2 mb-3 text-sm flex-wrap">
        <Link href="/admin/lessons" className="inline-flex items-center gap-1 text-mute hover:text-blue font-semibold"><ArrowBack sx={{ fontSize: 18 }} />Darslar</Link>
        <span className="flex-1" />
        {idx > 0 && <Link href={`/admin/lessons/${order[idx - 1].id}`} className="text-mute hover:text-blue font-semibold">‹ {order[idx - 1].id}-dars</Link>}
        {idx >= 0 && idx < order.length - 1 && <Link href={`/admin/lessons/${order[idx + 1].id}`} className="text-mute hover:text-blue font-semibold ml-3">{order[idx + 1].id}-dars ›</Link>}
      </div>
      <AdminHead title={`${id}. ${form.topic || 'Nomsiz dars'}`} sub={form.published ? "Saytda ko'rinadi" : 'Yashirin — saytda chiqmaydi'}>
        <a href={`/lessons/${id}/`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl font-semibold bg-soft text-blue min-h-[40px] px-4"><OpenInNew fontSize="small" />Saytda ochish</a>
      </AdminHead>
      <div className="tabs !mb-5" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} className="tab" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {label}{counts[k] != null && <span className="ml-1.5 text-xs opacity-70">{counts[k]}</span>}
          </button>
        ))}
      </div>
      {tab === 'b' && <BasicTab form={form} set={set} parts={listData.parts} />}
      {tab === 'r' && <RuleTab rule={form.rule} onChange={(rule) => set({ rule })} />}
      {tab === 'v' && <VocabTab vocab={form.vocab} onChange={(vocab) => set({ vocab })} />}
      {tab === 'x' && <ExercisesTab list={form.exercises} lessonId={id} onChange={(exercises) => set({ exercises })} />}
      {tab === 'p' && <PreviewTab form={form} id={id} />}
      <SaveBar dirty={dirty} saving={save.isPending} onSave={doSave} onReset={async () => { if (await ask({ title: "O'zgarishlarni bekor qilish", text: "Oxirgi saqlangan holatga qaytiladi.", ok: 'Bekor qilish', danger: true })) setForm(JSON.parse(snap)); }} />
    </div>
  );
}
