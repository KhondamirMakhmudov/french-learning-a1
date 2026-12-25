import { useMemo, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import AutoFixHigh from '@mui/icons-material/AutoFixHighRounded';
import PlayArrow from '@mui/icons-material/PlayArrowRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { conjugate } from '@/lib/conjugate';
import { say } from '@/lib/utils';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Field, IconBtn, Input, Modal, Select, Spinner, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage;

const TN = { pr: 'Hozirgi (présent)', pc: "O'tgan (passé composé)", im: "O'tgan davomli (imparfait)", fp: 'Yaqin kelasi (futur proche)', fu: 'Kelasi (futur simple)' };
const GN = { er: '-er', ir: '-ir (finir)', irr: "Noto'g'ri" };
const PRO = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];
const empty = () => ({ infinitive: '', uz: '', group: 'er', tenses: { pr: Array(6).fill(''), pc: Array(6).fill(''), im: Array(6).fill(''), fp: Array(6).fill(''), fu: Array(6).fill('') } });

function VerbForm({ verb, onClose }) {
  const { toast, ask } = useUi();
  const [f, setF] = useState(() => structuredClone(verb));
  const isNew = !verb.id;
  const mut = usePostQuery({ invalidate: [['verbs']] });
  const setForm = (t, i, val) => setF((o) => ({ ...o, tenses: { ...o.tenses, [t]: o.tenses[t].map((x, k) => (k === i ? val : x)) } }));
  const auto = async () => {
    if (!f.infinitive.trim()) return toast("Avval fe'lni yozing", 'err');
    const filled = Object.values(f.tenses).flat().some(Boolean);
    if (filled && !(await ask({ title: "Avtomatik to'ldirish", text: "Mavjud shakllar almashtiriladi.", ok: "To'ldirish" }))) return;
    setF((o) => ({ ...o, tenses: conjugate(o.infinitive, o.group) }));
    if (f.group === 'irr') toast("Noto'g'ri fe'l: natijani albatta tekshiring");
  };
  const save = () => mut.mutate(
    { url: isNew ? '/api/admin/verbs' : `/api/admin/verbs/${verb.id}`, method: isNew ? 'POST' : 'PUT', body: f },
    { onSuccess: () => { toast(isNew ? "Fe'l qo'shildi" : 'Saqlandi'); onClose(); }, onError: (e) => toast(e.message, 'err') }
  );
  const remove = async () => {
    if (!(await ask({ title: "Fe'lni o'chirish", text: `«${verb.infinitive}» o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/verbs/${verb.id}`, method: 'DELETE' }, { onSuccess: () => { toast("O'chirildi"); onClose(); } });
  };
  return (
    <Modal title={isNew ? "Yangi fe'l" : f.infinitive} onClose={onClose} width={900}>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_180px_auto] items-end mb-5">
        <Field label="Fe'l (infinitiv)"><Input value={f.infinitive} onChange={(e) => setF({ ...f, infinitive: e.target.value })} placeholder="parler" className="font-semibold" /></Field>
        <Field label="O'zbekcha"><Input value={f.uz} onChange={(e) => setF({ ...f, uz: e.target.value })} placeholder="gapirmoq" /></Field>
        <Field label="Turi"><Select value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })}>{Object.entries(GN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
        <Btn variant="ghost" onClick={auto} title="To'g'ri fe'llar uchun avtomatik tuslash"><AutoFixHigh fontSize="small" />Avto-tuslash</Btn>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Object.keys(TN).map((t) => (
          <div key={t} className="rounded-xl border border-line p-3">
            <div className="text-sm font-semibold text-blue mb-2">{TN[t]}</div>
            <div className="grid gap-1.5">
              {PRO.map((p, i) => (
                <div key={i} className="grid grid-cols-[64px_minmax(0,1fr)_28px] gap-1.5 items-center">
                  <span className="text-xs text-mute text-right">{p}</span>
                  <input value={f.tenses[t][i]} onChange={(e) => setForm(t, i, e.target.value)} className="rounded-lg border border-line bg-paper px-2 py-1 text-sm outline-none focus:border-blue min-w-0" />
                  <IconBtn title="Tinglash" className="!w-7 !h-7" onClick={() => f.tenses[t][i] && say(`${i === 0 && /^[aeiouéèêh]/i.test(f.tenses[t][i]) ? "j'" : ['je ', 'tu ', 'il ', 'nous ', 'vous ', 'ils '][i]}${f.tenses[t][i]}`)}><PlayArrow sx={{ fontSize: 16 }} /></IconBtn>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 justify-end mt-5">
        {!isNew && <Btn variant="plain" className="!text-bad mr-auto" onClick={remove}>O'chirish</Btn>}
        <Btn variant="ghost" onClick={onClose}>Bekor qilish</Btn>
        <Btn onClick={save} disabled={mut.isPending || !f.infinitive.trim()}>{mut.isPending ? 'Saqlanmoqda…' : 'Saqlash'}</Btn>
      </div>
    </Modal>
  );
}

export default function AdminVerbs() {
  const { data, isLoading } = useGetQuery({ key: ['verbs'], url: '/api/admin/verbs' });
  const [q, setQ] = useState('');
  const [g, setG] = useState('');
  const [edit, setEdit] = useState(null);
  const list = useMemo(() => (data || []).filter((v) => (!g || v.group === g) && (!q || `${v.infinitive} ${v.uz}`.toLowerCase().includes(q.toLowerCase()))), [data, q, g]);
  if (isLoading || !data) return <Spinner />;
  return (
    <div>
      <AdminHead title="Fe'llar" sub={`${data.length} ta fe'l. Fe'l trenajyori va tuslanish jadvali shu ro'yxatdan foydalanadi.`}>
        <Btn onClick={() => setEdit(empty())}><AddRounded fontSize="small" />Yangi fe'l</Btn>
      </AdminHead>
      <div className="flex gap-2 mb-4 flex-wrap">
        <label className="flex-1 min-w-[220px] flex items-center gap-2 card px-3 text-mute"><SearchRounded fontSize="small" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish" aria-label="Qidirish" className="bg-transparent outline-none min-h-[44px] w-full text-ink" /></label>
        <Select value={g} onChange={(e) => setG(e.target.value)} className="!w-auto !min-h-[46px]"><option value="">Barcha turlar</option>{Object.entries(GN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead><tr className="text-left text-xs text-mute border-b border-line"><th className="px-4 py-2.5">Fe'l</th><th className="px-4 py-2.5">O'zbekcha</th><th className="px-4 py-2.5">Turi</th><th className="px-4 py-2.5">je (présent)</th><th className="px-4 py-2.5">passé composé</th></tr></thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id} onClick={() => setEdit(v)} className="border-b border-line last:border-0 hover:bg-soft cursor-pointer">
                  <td className="px-4 py-2.5 font-semibold">{v.infinitive}</td>
                  <td className="px-4 py-2.5 text-mute">{v.uz}</td>
                  <td className="px-4 py-2.5"><span className="text-xs font-semibold bg-soft text-blue rounded-md px-2 py-0.5">{GN[v.group]}</span></td>
                  <td className="px-4 py-2.5">{v.tenses.pr?.[0]}</td>
                  <td className="px-4 py-2.5">{v.tenses.pc?.[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {edit && <VerbForm verb={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}
