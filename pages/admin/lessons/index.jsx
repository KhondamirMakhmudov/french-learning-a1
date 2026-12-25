import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import ExpandMore from '@mui/icons-material/ExpandMoreRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import ContentCopy from '@mui/icons-material/ContentCopyRounded';
import DeleteOutline from '@mui/icons-material/DeleteOutlineRounded';
import OpenInNew from '@mui/icons-material/OpenInNewRounded';
import Visibility from '@mui/icons-material/VisibilityOutlined';
import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Field, Grip, IconBtn, Input, Modal, Select, Spinner, useDragSort, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage;

// Yangi dars oynasi
function NewLesson({ parts, defaultPart, onClose, onCreated }) {
  const [form, setForm] = useState({ partId: defaultPart || parts[0]?.id, topic: '', title: '' });
  const create = usePostQuery({ invalidate: [['lessons']], onSuccess: onCreated });
  const submit = (e) => { e.preventDefault(); create.mutate({ url: '/api/admin/lessons', body: form }); };
  return (
    <Modal title="Yangi dars" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Qism"><Select value={form.partId} onChange={(e) => setForm({ ...form, partId: Number(e.target.value) })}>{parts.map((p) => <option key={p.id} value={p.id}>{p.id}. {p.title}</option>)}</Select></Field>
        <Field label="Mavzu (o'zbekcha)" hint="Masalan: Egalik: «mening … bor» (avoir)"><Input autoFocus required value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} /></Field>
        <Field label="Fransuzcha misol gap" hint="Masalan: J'ai une voiture."><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <p className="text-xs text-mute">Dars yashirin holda yaratiladi. Tayyor bo'lgach, tahrirlash sahifasida "Saytda ko'rinadi" ni yoqing.</p>
        <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={onClose}>Bekor qilish</Btn><Btn type="submit" disabled={create.isPending}>Yaratish va tahrirlash</Btn></div>
        {create.error && <div className="fb-bad">{create.error.message}</div>}
      </form>
    </Modal>
  );
}

// Bitta qism: sarlavha (nomini tahrirlash) va sudrab tartiblanadigan darslar
function PartBlock({ part, lessons, open, onToggle, q }) {
  const { toast, ask } = useUi();
  const router = useRouter();
  const [list, setList] = useState(lessons);
  const [title, setTitle] = useState(part.title);
  useEffect(() => setList(lessons), [lessons]);
  const mut = usePostQuery({ invalidate: [['lessons']] });
  const reorder = (next) => {
    setList(next);
    mut.mutate({ url: '/api/admin/lessons/reorder', body: { partId: part.id, ids: next.map((l) => l.id) } }, { onSuccess: () => toast('Tartib saqlandi'), onError: (e) => toast(e.message, 'err') });
  };
  const drag = useDragSort(list, reorder);
  const saveTitle = () => title !== part.title && mut.mutate({ url: '/api/admin/parts', method: 'PUT', body: { id: part.id, title } }, { onSuccess: () => toast('Qism nomi saqlandi') });
  const togglePublish = async (l) => {
    const full = await fetch(`/api/admin/lessons/${l.id}`).then((r) => r.json());
    mut.mutate({ url: `/api/admin/lessons/${l.id}`, method: 'PUT', body: { ...full, published: !l.published, publishedChanged: true } },
      { onSuccess: () => toast(l.published ? 'Dars yashirildi' : "Dars saytda ko'rinadi"), onError: (e) => toast(e.message, 'err') });
  };
  const duplicate = (l) => mut.mutate({ url: '/api/admin/lessons', body: { partId: part.id, topic: `${l.topic} (nusxa)`, title: l.title, copyFrom: l.id } },
    { onSuccess: (n) => { toast('Nusxa yaratildi'); router.push(`/admin/lessons/${n.id}`); } });
  const remove = async (l) => {
    if (!(await ask({ title: "Darsni o'chirish", text: `«${l.topic}» darsi va undagi ${l.nEx} ta mashq butunlay o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/lessons/${l.id}`, method: 'DELETE' }, { onSuccess: () => toast("Dars o'chirildi") });
  };
  const removePart = async () => {
    if (!(await ask({ title: "Qismni o'chirish", text: `«${part.title}» qismi o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/parts?id=${part.id}`, method: 'DELETE' }, { onSuccess: () => toast("Qism o'chirildi"), onError: (e) => toast(e.message, 'err') });
  };
  const shown = q ? list.filter((l) => `${l.id} ${l.topic} ${l.title}`.toLowerCase().includes(q)) : list;
  if (q && !shown.length) return null;

  return (
    <section className="card mb-3 overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={onToggle} aria-expanded={open || !!q} className="w-10 h-10 rounded-xl bg-soft text-blue grid place-items-center font-hand font-bold text-2xl shrink-0">{part.id}</button>
        <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={saveTitle} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} aria-label="Qism nomi"
          className="flex-1 min-w-0 bg-transparent font-head font-semibold text-[17px] outline-none rounded-lg px-2 py-1 hover:bg-soft focus:bg-soft" />
        <span className="text-sm text-mute hidden sm:inline">{list.length} dars</span>
        {!list.length && <IconBtn title="Bo'sh qismni o'chirish" onClick={removePart}><DeleteOutline fontSize="small" /></IconBtn>}
        <IconBtn title={open ? 'Yopish' : 'Ochish'} onClick={onToggle}><ExpandMore className={`transition-transform ${open || q ? 'rotate-180' : ''}`} /></IconBtn>
      </div>
      {(open || q) && (
        <div className="border-t border-line">
          {!shown.length && <div className="px-4 py-5 text-sm text-mute">Bu qismda hali dars yo'q.</div>}
          {shown.map((l) => (
            <div key={l.id} {...(q ? {} : drag(list.indexOf(l)))} className="grid grid-cols-[20px_40px_minmax(0,1fr)_auto] gap-3 items-center px-4 py-2.5 border-b border-line last:border-0 hover:bg-soft/60 bg-card">
              {q ? <span /> : <Grip />}
              <span className={`w-9 h-9 rounded-full border-2 grid place-items-center text-[13px] font-bold ${l.published ? 'border-ok text-ok' : 'border-line text-mute'}`}>{l.id}</span>
              <Link href={`/admin/lessons/${l.id}`} className="min-w-0">
                <span className="block font-semibold truncate hover:text-blue">{l.topic}</span>
                <span className="block text-xs text-mute truncate">{l.title || '—'} · {l.nRule} blok · {l.nVocab} so'z · {l.nEx} mashq{!l.published && ' · yashirin'}</span>
              </Link>
              <div className="flex items-center gap-0.5">
                <IconBtn title={l.published ? "Saytda ko'rinadi (yashirish)" : "Yashirin (ko'rsatish)"} onClick={() => togglePublish(l)} className={l.published ? '!text-ok' : ''}>{l.published ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}</IconBtn>
                <a href={`/lessons/${l.id}/`} target="_blank" rel="noreferrer" title="Saytda ochish" aria-label="Saytda ochish" className="w-8 h-8 grid place-items-center rounded-lg text-mute hover:bg-soft hidden sm:grid"><OpenInNew sx={{ fontSize: 18 }} /></a>
                <IconBtn title="Nusxa olish" onClick={() => duplicate(l)}><ContentCopy sx={{ fontSize: 17 }} /></IconBtn>
                <Link href={`/admin/lessons/${l.id}`} title="Tahrirlash" aria-label="Tahrirlash" className="w-8 h-8 grid place-items-center rounded-lg text-mute hover:bg-soft"><EditRounded sx={{ fontSize: 18 }} /></Link>
                <IconBtn title="O'chirish" className="hover:!text-bad" onClick={() => remove(l)}><DeleteOutline sx={{ fontSize: 19 }} /></IconBtn>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminLessons() {
  const router = useRouter();
  const { toast } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['lessons'], url: '/api/admin/lessons' });
  const [open, setOpen] = useState({ 1: true });
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const addPart = usePostQuery({ invalidate: [['lessons']], onSuccess: () => toast("Yangi qism qo'shildi") });
  useEffect(() => { if (router.query.new) setCreating(true); }, [router.query.new]);
  const byPart = useMemo(() => {
    const m = {};
    (data?.lessons || []).forEach((l) => (m[l.partId] = m[l.partId] || []).push(l));
    return m;
  }, [data]);
  if (isLoading || !data) return <Spinner />;
  const total = data.lessons.length, hidden = data.lessons.filter((l) => !l.published).length;

  return (
    <div>
      <AdminHead title="Darslar" sub={`${total} dars, ${data.parts.length} qism${hidden ? `, ${hidden} ta yashirin` : ''}. Tartibni o'zgartirish uchun darsni sudrang.`}>
        <Btn variant="ghost" onClick={() => addPart.mutate({ url: '/api/admin/parts', body: { title: 'Yangi qism' } })}><AddRounded fontSize="small" />Qism</Btn>
        <Btn onClick={() => setCreating(true)}><AddRounded fontSize="small" />Yangi dars</Btn>
      </AdminHead>
      <label className="flex items-center gap-2 card px-3 mb-4 text-mute">
        <SearchRounded fontSize="small" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dars raqami, mavzu yoki fransuzcha gap bo'yicha qidirish" aria-label="Qidirish" className="bg-transparent outline-none min-h-[44px] w-full text-ink" />
      </label>
      {data.parts.map((p) => (
        <PartBlock key={p.id} part={p} lessons={byPart[p.id] || []} open={!!open[p.id]} q={q.trim().toLowerCase()}
          onToggle={() => setOpen((o) => ({ ...o, [p.id]: !o[p.id] }))} />
      ))}
      {creating && (
        <NewLesson parts={data.parts} onClose={() => { setCreating(false); router.replace('/admin/lessons', undefined, { shallow: true }); }}
          onCreated={(l) => router.push(`/admin/lessons/${l.id}`)} />
      )}
    </div>
  );
}
