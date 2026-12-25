import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import ArrowBack from '@mui/icons-material/ArrowBackRounded';
import PlayArrow from '@mui/icons-material/PlayArrowRounded';
import OpenInNew from '@mui/icons-material/OpenInNewRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { say } from '@/lib/utils';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Card, Empty, Field, IconBtn, Input, RowTools, SaveBar, Select, Spinner, Switch, Textarea, move, removeAt, setAt, useEditorGuards, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage;

const pick = (t) => ({ title: t.title, lead: t.lead, note: t.note, qhint: t.qhint, published: t.published, parts: t.parts, questions: t.questions, vocab: t.vocab });
const qType = (q) => (q.c ? 'choice' : q.names ? 'names' : 'keys');
const csv = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

function PartsEditor({ parts, onChange }) {
  return (
    <div className="grid gap-4">
      {parts.map((p, pi) => (
        <Card key={pi} title={null}>
          <div className="flex gap-2 items-end mb-3 flex-wrap">
            <Field label="So'zlovchi / sarlavha" className="flex-1 min-w-[160px]"><Input value={p.who} onChange={(e) => onChange(setAt(parts, pi, { ...p, who: e.target.value }))} /></Field>
            <Field label="Rang"><input type="color" value={p.c} onChange={(e) => onChange(setAt(parts, pi, { ...p, c: e.target.value }))} className="w-12 h-10 rounded-lg border border-line bg-paper p-1 cursor-pointer" /></Field>
            <RowTools i={pi} n={parts.length} onMove={(a, z) => onChange(move(parts, a, z))} onDelete={(k) => onChange(removeAt(parts, k))} />
          </div>
          <div className="grid gap-2">
            {p.s.map((x, si) => (
              <div key={si} className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-center">
                <Input value={x[0]} placeholder="Fransuzcha gap" onChange={(e) => onChange(setAt(parts, pi, { ...p, s: setAt(p.s, si, [e.target.value, x[1]]) }))} />
                <Input value={x[1]} placeholder="Tarjimasi" onChange={(e) => onChange(setAt(parts, pi, { ...p, s: setAt(p.s, si, [x[0], e.target.value]) }))} />
                <div className="flex">
                  <IconBtn title="Tinglash" onClick={() => x[0] && say(x[0])}><PlayArrow sx={{ fontSize: 18 }} /></IconBtn>
                  <RowTools i={si} n={p.s.length} onMove={(a, z) => onChange(setAt(parts, pi, { ...p, s: move(p.s, a, z) }))} onDelete={(k) => onChange(setAt(parts, pi, { ...p, s: removeAt(p.s, k) }))} />
                </div>
              </div>
            ))}
            <div><Btn size="sm" variant="ghost" onClick={() => onChange(setAt(parts, pi, { ...p, s: [...p.s, ['', '']] }))}>+ Gap</Btn></div>
          </div>
        </Card>
      ))}
      <div><Btn variant="ghost" onClick={() => onChange([...parts, { who: "Yangi so'zlovchi", c: '#2747d4', s: [['', '']] }])}>+ So'zlovchi / qism</Btn></div>
    </div>
  );
}

function QuestionsEditor({ qs, onChange }) {
  const upd = (i, patch) => onChange(setAt(qs, i, { ...qs[i], ...patch }));
  const changeType = (i, t) => {
    const { names, keys, c, a, ...rest } = qs[i];
    onChange(setAt(qs, i, t === 'names' ? { ...rest, names: [] } : t === 'choice' ? { ...rest, c: ['', ''], a: '' } : { ...rest, keys: [] }));
  };
  return (
    <div className="grid gap-4">
      {!qs.length && <Card><Empty>Savollar yo'q.</Empty></Card>}
      {qs.map((q, i) => (
        <Card key={i}>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="font-hand font-bold text-2xl text-red w-7">{i + 1}.</span>
            <Select value={qType(q)} onChange={(e) => changeType(i, e.target.value)} className="!w-auto">
              <option value="names">Ism(lar) bilan javob</option><option value="choice">Variant tanlash</option><option value="keys">To'liq gap (kalit so'zlar)</option>
            </Select>
            <span className="flex-1" />
            <RowTools i={i} n={qs.length} onMove={(a, z) => onChange(move(qs, a, z))} onDelete={(k) => onChange(removeAt(qs, k))} />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Savol (fransuzcha)"><Input value={q.q} onChange={(e) => upd(i, { q: e.target.value })} /></Field>
            <Field label="Tarjimasi"><Input value={q.uz} onChange={(e) => upd(i, { uz: e.target.value })} /></Field>
            {qType(q) === 'names' && <Field label="To'g'ri ism(lar)" hint="Vergul bilan, kichik harfda: claire, omar"><Input value={(q.names || []).join(', ')} onChange={(e) => upd(i, { names: csv(e.target.value.toLowerCase()) })} /></Field>}
            {qType(q) === 'keys' && <Field label="Javobda bo'lishi shart so'zlar" hint="Vergul bilan: livres, lisent"><Input value={(q.keys || []).join(', ')} onChange={(e) => upd(i, { keys: csv(e.target.value) })} /></Field>}
            {qType(q) === 'choice' && (
              <>
                <Field label="Variantlar" hint="Vergul bilan"><Input value={q.c.join(', ')} onChange={(e) => { const c = csv(e.target.value); upd(i, { c, a: c.includes(q.a) ? q.a : c[0] || '' }); }} /></Field>
                <Field label="To'g'ri variant"><Select value={q.a} onChange={(e) => upd(i, { a: e.target.value })}>{q.c.map((o) => <option key={o}>{o}</option>)}</Select></Field>
              </>
            )}
            <Field label="Namuna javob (ovoz bilan o'qiladi)"><Input value={q.m} onChange={(e) => upd(i, { m: e.target.value })} /></Field>
            <Field label="Izoh"><Textarea value={q.e} onChange={(e) => upd(i, { e: e.target.value })} /></Field>
          </div>
        </Card>
      ))}
      <div><Btn variant="ghost" onClick={() => onChange([...qs, { q: '', uz: '', keys: [], m: '', e: '' }])}>+ Savol</Btn></div>
    </div>
  );
}

function VocabEditor({ vocab, onChange }) {
  return (
    <Card title={`Yangi so'zlar (${vocab.length})`} actions={<Btn size="sm" onClick={() => onChange([...vocab, ['', '', '']])}>+ So'z</Btn>}>
      <div className="grid gap-2">
        {vocab.map((r, i) => (
          <div key={i} className="grid md:grid-cols-[1.2fr_1fr_1.2fr_auto] gap-2 items-center">
            <Input value={r[0]} placeholder="Fransuzcha" onChange={(e) => onChange(setAt(vocab, i, [e.target.value, r[1], r[2]]))} className="font-semibold" />
            <Input value={r[1]} placeholder="O'qilishi" onChange={(e) => onChange(setAt(vocab, i, [r[0], e.target.value, r[2]]))} className="italic" />
            <Input value={r[2]} placeholder="O'zbekcha" onChange={(e) => onChange(setAt(vocab, i, [r[0], r[1], e.target.value]))} />
            <RowTools i={i} n={vocab.length} onMove={(a, z) => onChange(move(vocab, a, z))} onDelete={(k) => onChange(removeAt(vocab, k))} />
          </div>
        ))}
      </div>
    </Card>
  );
}

const TABS = [['b', 'Asosiy'], ['p', 'Matn'], ['q', 'Savollar'], ['v', "Lug'at"]];

export default function TextEditor() {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['text', id], url: `/api/admin/texts/${id}`, enabled: !!id });
  const [f, setF] = useState(null);
  const [snap, setSnap] = useState('');
  const [tab, setTab] = useState('b');
  useEffect(() => { if (data) { const v = pick(data); setF(v); setSnap(JSON.stringify(v)); } }, [data]);
  const dirty = !!f && JSON.stringify(f) !== snap;
  const save = usePostQuery({ invalidate: [['texts']] });
  const doSave = useCallback(() => {
    if (!dirty) return;
    save.mutate({ url: `/api/admin/texts/${id}`, method: 'PUT', body: f }, {
      onSuccess: (t) => { const v = pick(t); setF(v); setSnap(JSON.stringify(v)); toast('Matn saqlandi'); }, onError: (e) => toast(e.message, 'err'),
    });
  }, [dirty, f, id, save, toast]);
  useEditorGuards(dirty, doSave);
  if (isLoading || !f) return <Spinner />;
  const set = (patch) => setF({ ...f, ...patch });
  return (
    <div>
      <Link href="/admin/texts" className="inline-flex items-center gap-1 text-sm text-mute hover:text-blue font-semibold mb-3"><ArrowBack sx={{ fontSize: 18 }} />Matnlar</Link>
      <AdminHead title={f.title || 'Nomsiz matn'} sub={f.published ? "Saytda ko'rinadi" : 'Yashirin'}>
        <a href="/reading/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl font-semibold bg-soft text-blue min-h-[40px] px-4"><OpenInNew fontSize="small" />Saytda ochish</a>
      </AdminHead>
      <div className="tabs !mb-5" role="tablist">{TABS.map(([k, l]) => <button key={k} className="tab" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'b' && (
        <Card>
          <div className="grid gap-4">
            <Field label="Sarlavha"><Input value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
            <Field label="Kirish matni" hint="Sarlavha ostida chiqadi"><Textarea value={f.lead} onChange={(e) => set({ lead: e.target.value })} /></Field>
            <Field label="Savollar uchun ko'rsatma" hint="HTML ruxsat: <b>qalin</b>"><Input value={f.qhint} onChange={(e) => set({ qhint: e.target.value })} /></Field>
            <Field label="Qo'shimcha eslatma (ixtiyoriy)"><Textarea value={f.note} onChange={(e) => set({ note: e.target.value })} /></Field>
            <Switch checked={f.published} onChange={(v) => set({ published: v })} label={f.published ? "Saytda ko'rinadi" : 'Yashirin'} />
          </div>
        </Card>
      )}
      {tab === 'p' && <PartsEditor parts={f.parts} onChange={(parts) => set({ parts })} />}
      {tab === 'q' && <QuestionsEditor qs={f.questions} onChange={(questions) => set({ questions })} />}
      {tab === 'v' && <VocabEditor vocab={f.vocab} onChange={(vocab) => set({ vocab })} />}
      <SaveBar dirty={dirty} saving={save.isPending} onSave={doSave} onReset={() => setF(JSON.parse(snap))} />
    </div>
  );
}
