// O'quvchilar: ro'yxat, har birining progressi, bloklash, parolni tiklash, o'chirish
import { useState } from 'react';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { MIN_PASSWORD } from '@/lib/authShared';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Card, Empty, Field, Modal, Select, Spinner, useUi } from '@/components/admin/kit';
import { PasswordInput } from '@/components/admin/auth';

export const getServerSideProps = requireAdminPage;

const ago = (d) => {
  if (!d) return '—';
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 2) return 'hozirgina';
  if (m < 60) return `${m} daqiqa oldin`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} soat oldin`;
  const dd = Math.round(h / 24);
  return dd < 30 ? `${dd} kun oldin` : new Date(d).toLocaleDateString('uz-UZ');
};
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const genPassword = () => {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789';
  const a = new Uint32Array(10); crypto.getRandomValues(a);
  return Array.from(a, (x) => c[x % c.length]).join('');
};
const MiniBar = ({ v }) => <span className="block h-1.5 rounded bg-line overflow-hidden"><span className="block h-full bg-bluef rounded" style={{ width: `${Math.min(100, v)}%` }} /></span>;

function Detail({ id, me, onClose }) {
  const { toast, ask } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['learner', id], url: `/api/admin/learners/${id}` });
  const mut = usePostQuery({ invalidate: [['learners'], ['learner', id]] });
  const [pw, setPw] = useState('');
  const isAdmin = me.role === 'ADMIN';
  if (isLoading || !data) return <Modal title="O'quvchi" onClose={onClose} width={760}><Spinner /></Modal>;
  const { learner: l, byPart, lessons, last30, totals, goal } = data;
  const act = (body, okText, then) => mut.mutate({ url: `/api/admin/learners/${id}`, method: 'PUT', body }, { onSuccess: () => { toast(okText); then && then(); }, onError: (e) => toast(e.message, 'err') });
  const resetPw = () => { if (pw.length < MIN_PASSWORD) return toast(`Parol kamida ${MIN_PASSWORD} belgi bo'lsin`, 'err'); act({ password: pw }, "Yangi parol o'rnatildi. Uni o'quvchiga bering."); };
  const remove = async () => {
    if (!(await ask({ title: "O'quvchini o'chirish", text: `${l.name} (@${l.username}) va uning butun progressi o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/learners/${id}`, method: 'DELETE' }, { onSuccess: () => { toast("O'chirildi"); onClose(); } });
  };
  const max = Math.max(goal, ...last30.map((d) => d.n), 1);
  return (
    <Modal title={l.name} onClose={onClose} width={760}>
      <p className="text-mute text-sm -mt-2 mb-4">@{l.username} · ro'yxatdan o'tgan: {new Date(l.createdAt).toLocaleDateString('uz-UZ')} · oxirgi faollik: {ago(l.lastActiveAt)}
        {!l.active && <b className="text-bad"> · bloklangan</b>}{l.locked && <b className="text-warn"> · qulflangan</b>}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        {[[`${totals.done}/${totals.exercises}`, 'mashq'], [`${totals.finished}/${totals.lessons}`, 'dars tugadi'], [totals.words, "so'z yodlangan"], [totals.activeDays, 'faol kun']].map(([v, t]) => (
          <div key={t} className="rounded-xl bg-soft p-3"><div className="font-head font-bold text-xl text-blue">{v}</div><div className="text-xs text-mute">{t}</div></div>
        ))}
      </div>
      <h3 className="text-[15px] mb-2">Oxirgi 30 kun <span className="text-mute font-normal text-sm">(kunlik maqsad: {goal})</span></h3>
      <div className="flex items-end gap-[3px] h-16 mb-5">
        {last30.map((d) => <div key={d.k} title={`${d.k}: ${d.n}`} className={`flex-1 rounded-t-sm ${d.n >= goal ? 'bg-ok' : d.n ? 'bg-bluef/60' : 'bg-line'}`} style={{ height: `${Math.max(6, (d.n / max) * 100)}%` }} />)}
      </div>
      <h3 className="text-[15px] mb-2">Qismlar bo'yicha</h3>
      <div className="grid gap-2 mb-5">
        {byPart.map((p) => (
          <div key={p.n} className="grid grid-cols-[minmax(0,1fr)_110px_44px_70px] gap-3 items-center text-sm">
            <span className="truncate"><b>{p.n}.</b> {p.t}</span><MiniBar v={pctOf(p.done, p.total)} />
            <span className="text-right text-mute">{pctOf(p.done, p.total)}%</span>
            <span className="text-right text-xs text-mute">{p.best != null ? `test: ${p.best}` : ''}</span>
          </div>
        ))}
      </div>
      {lessons.some((x) => x.wrong) && (
        <>
          <h3 className="text-[15px] mb-2">Ko'p xato qilayotgan darslari</h3>
          <div className="flex flex-wrap gap-1.5 mb-5">
            {lessons.filter((x) => x.wrong).sort((a, b) => b.wrong - a.wrong).slice(0, 8).map((x) => (
              <span key={x.id} className="text-xs rounded-full bg-badbg text-bad px-2.5 py-1 font-semibold">{x.id}. {x.s} · {x.wrong} xato</span>
            ))}
          </div>
        </>
      )}
      {isAdmin && (
        <div className="border-t border-line pt-4 grid gap-4">
          <Field label="Parolni tiklash" hint="O'quvchi parolini unutsa: yangisini o'rnating va unga bering. Uning boshqa qurilmalaridagi sessiyalari yopiladi.">
            <div className="flex gap-2">
              <div className="flex-1"><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></div>
              <Btn variant="ghost" onClick={() => setPw(genPassword())}>Yaratish</Btn>
              <Btn onClick={resetPw} disabled={!pw}>O'rnatish</Btn>
            </div>
          </Field>
          <div className="flex flex-wrap gap-2 justify-between">
            <div className="flex flex-wrap gap-2">
              <Btn variant="ghost" onClick={() => act({ active: !l.active }, l.active ? 'Bloklandi' : 'Blokdan chiqarildi')}>{l.active ? 'Bloklash' : 'Blokdan chiqarish'}</Btn>
              {l.locked && <Btn variant="ghost" onClick={() => act({ unlock: true }, 'Qulf ochildi')}>Qulfni ochish</Btn>}
            </div>
            <Btn variant="danger" onClick={remove}>O'chirish</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Learners({ me }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('recent');
  const [open, setOpen] = useState(null);
  const url = `/api/admin/learners?sort=${sort}&q=${encodeURIComponent(q)}`;
  const { data, isLoading } = useGetQuery({ key: ['learners', sort, q], url, placeholderData: (prev) => prev });
  return (
    <div>
      <AdminHead title="O'quvchilar" sub="Ro'yxatdan o'tgan o'quvchilar va ularning progressi. Qatorni bosib batafsil ko'ring." />
      {data && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[[data.total, "Jami o'quvchi"], [data.active7, 'Faol (7 kun)'], [data.new7, 'Yangi (7 kun)']].map(([v, t]) => (
            <div key={t} className="card p-4"><div className="font-head font-bold text-[26px] text-blue">{v}</div><div className="text-sm text-mute">{t}</div></div>
          ))}
        </div>
      )}
      <Card>
        <div className="flex gap-2 flex-wrap mb-3">
          <label className="flex-1 min-w-[200px] flex items-center gap-2 rounded-xl border border-line bg-paper px-3 text-mute">
            <SearchRounded fontSize="small" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism yoki login bo'yicha qidirish" className="bg-transparent outline-none min-h-[40px] w-full text-ink" />
          </label>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="!w-auto">
            <option value="recent">Oxirgi faollik</option>
            <option value="new">Yangi ro'yxatdan o'tganlar</option>
            <option value="progress">Eng ko'p mashq</option>
            <option value="name">Ism bo'yicha</option>
          </Select>
        </div>
        {isLoading || !data ? <Spinner /> : !data.learners.length ? <Empty>{q ? 'Hech kim topilmadi.' : "Hali hech kim ro'yxatdan o'tmagan."}</Empty> : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-[15px]">
              <thead><tr className="text-left text-xs text-mute uppercase tracking-wide">
                <th className="p-2 font-semibold">O'quvchi</th><th className="p-2 font-semibold w-[180px]">Progress</th><th className="p-2 font-semibold">Faol kunlar</th><th className="p-2 font-semibold">Oxirgi faollik</th>
              </tr></thead>
              <tbody>
                {data.learners.map((l) => (
                  <tr key={l.id} onClick={() => setOpen(l.id)} className="border-t border-line cursor-pointer hover:bg-soft">
                    <td className="p-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 shrink-0 rounded-full bg-soft grid place-items-center font-bold text-blue">{l.name[0].toUpperCase()}</span>
                        <span className="min-w-0"><b className="block truncate">{l.name}{!l.active && <span className="text-bad text-xs font-semibold"> · bloklangan</span>}{l.locked && <span className="text-warn text-xs font-semibold"> · qulflangan</span>}</b><span className="block text-xs text-mute truncate">@{l.username}</span></span>
                      </div>
                    </td>
                    <td className="p-2"><div className="text-xs text-mute mb-1">{l.doneCount} / {data.exTotal} mashq · {pctOf(l.doneCount, data.exTotal)}%</div><MiniBar v={pctOf(l.doneCount, data.exTotal)} /></td>
                    <td className="p-2 text-sm">{l.activeDays}</td>
                    <td className="p-2 text-sm text-mute whitespace-nowrap">{ago(l.lastActiveAt || l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {open && <Detail id={open} me={me} onClose={() => setOpen(null)} />}
    </div>
  );
}
