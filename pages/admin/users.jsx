// Adminlar: foydalanuvchi qo'shish, rol, bloklash, parolni tiklash, o'chirish (faqat ADMIN)
import { useState } from 'react';
import AddRounded from '@mui/icons-material/PersonAddAlt1Rounded';
import LockClock from '@mui/icons-material/LockClockOutlined';
import { requireAdminPage } from '@/lib/auth';
import { MIN_PASSWORD, USERNAME_HINT } from '@/lib/authShared';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { AdminHead, ROLE_NAME } from '@/components/admin/AdminLayout';
import { Btn, Card, Field, Input, Modal, Select, Spinner, Switch, useUi } from '@/components/admin/kit';
import { PasswordInput } from '@/components/admin/auth';

export const getServerSideProps = requireAdminPage.admin;

const ROLE_HINT = {
  ADMIN: "Hammasi: kontent, menyu, sozlamalar va adminlarni boshqarish.",
  EDITOR: "Faqat kontent: darslar, matnlar, fe'llar va statistika.",
};
const fmt = (d) => (d ? new Date(d).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Hali kirmagan');
const genPassword = () => {
  const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(12); crypto.getRandomValues(a);
  return Array.from(a, (x) => c[x % c.length]).join('');
};

function UserForm({ user, me, onClose }) {
  const { toast, ask } = useUi();
  const isNew = !user.id;
  const isMe = user.id === me.id;
  const [f, setF] = useState({ name: user.name || '', username: user.username || '', role: user.role || 'EDITOR', active: user.active ?? true, password: '' });
  const mut = usePostQuery({ invalidate: [['users']] });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = () => {
    if (isNew && f.password.length < MIN_PASSWORD) return toast(`Parol kamida ${MIN_PASSWORD} belgi bo'lsin`, 'err');
    const body = { name: f.name, username: f.username, role: f.role, active: f.active };
    if (f.password) body.password = f.password;
    mut.mutate(
      { url: isNew ? '/api/admin/users' : `/api/admin/users/${user.id}`, method: isNew ? 'POST' : 'PUT', body },
      { onSuccess: () => { toast(isNew ? "Foydalanuvchi qo'shildi" : 'Saqlandi'); onClose(); }, onError: (e) => toast(e.message, 'err') }
    );
  };
  const remove = async () => {
    if (!(await ask({ title: "Foydalanuvchini o'chirish", text: `${user.name} (@${user.username}) butunlay o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/users/${user.id}`, method: 'DELETE' }, { onSuccess: () => { toast("O'chirildi"); onClose(); }, onError: (e) => toast(e.message, 'err') });
  };
  const unlock = () => mut.mutate({ url: `/api/admin/users/${user.id}`, method: 'PUT', body: { unlock: true } }, { onSuccess: () => { toast('Qulf ochildi'); onClose(); } });
  return (
    <Modal title={isNew ? 'Yangi foydalanuvchi' : user.name} onClose={onClose} width={520}>
      <div className="grid gap-4">
        <Field label="Ism"><Input value={f.name} onChange={set('name')} autoFocus={isNew} /></Field>
        <Field label="Login" hint={USERNAME_HINT}><Input value={f.username} onChange={set('username')} autoCapitalize="none" spellCheck={false} placeholder="masalan: aziza" /></Field>
        <Field label="Rol" hint={isMe ? "O'zingizning rolingizni o'zgartira olmaysiz." : ROLE_HINT[f.role]}>
          <Select value={f.role} onChange={set('role')} disabled={isMe}>
            <option value="EDITOR">Muharrir</option>
            <option value="ADMIN">Admin</option>
          </Select>
        </Field>
        <Field label={isNew ? `Parol (kamida ${MIN_PASSWORD} belgi)` : 'Yangi parol'} hint={isNew ? 'Parolni foydalanuvchiga xavfsiz yo\'l bilan bering.' : "Bo'sh qoldirsangiz parol o'zgarmaydi. O'zgartirilsa, uning barcha sessiyalari yopiladi."}>
          <div className="flex gap-2">
            <div className="flex-1"><PasswordInput value={f.password} onChange={set('password')} autoComplete="new-password" /></div>
            <Btn variant="ghost" onClick={() => setF({ ...f, password: genPassword() })}>Yaratish</Btn>
          </div>
        </Field>
        {!isNew && !isMe && (
          <div className="rounded-xl border border-line p-3">
            <Switch checked={f.active} onChange={(v) => setF({ ...f, active: v })} label={f.active ? 'Faol: panelga kira oladi' : 'Bloklangan: kira olmaydi'} />
          </div>
        )}
        {user.locked && (
          <div className="fb-warn !mt-0 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><LockClock fontSize="small" />Ko'p noto'g'ri urinish sababli vaqtincha qulflangan.</span>
            <Btn size="sm" variant="ghost" onClick={unlock}>Qulfni ochish</Btn>
          </div>
        )}
      </div>
      <div className="flex justify-between gap-2 mt-6">
        <div>{!isNew && !isMe && <Btn variant="danger" onClick={remove}>O'chirish</Btn>}</div>
        <div className="flex gap-2">
          <Btn variant="ghost" onClick={onClose}>Bekor qilish</Btn>
          <Btn onClick={save} disabled={mut.isPending}>{isNew ? "Qo'shish" : 'Saqlash'}</Btn>
        </div>
      </div>
    </Modal>
  );
}

export default function Users({ me }) {
  const { data, isLoading } = useGetQuery({ key: ['users'], url: '/api/admin/users' });
  const [edit, setEdit] = useState(null);
  return (
    <div>
      <AdminHead title="Adminlar" sub="Panelga kim kira olishini boshqaring. Muharrirlar faqat kontentni tahrirlaydi.">
        <Btn onClick={() => setEdit({})}><AddRounded fontSize="small" />Foydalanuvchi qo'shish</Btn>
      </AdminHead>
      {isLoading || !data ? <Spinner /> : (
        <Card>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-[15px]">
              <thead><tr className="text-left text-xs text-mute uppercase tracking-wide">
                <th className="p-2 font-semibold">Foydalanuvchi</th><th className="p-2 font-semibold">Rol</th><th className="p-2 font-semibold">Holat</th><th className="p-2 font-semibold">Oxirgi kirish</th>
              </tr></thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} onClick={() => setEdit(u)} className="border-t border-line cursor-pointer hover:bg-soft">
                    <td className="p-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 shrink-0 rounded-full bg-soft grid place-items-center font-bold text-blue">{u.name[0].toUpperCase()}</span>
                        <span className="min-w-0"><b className="block truncate">{u.name}{u.id === me.id && <span className="text-mute font-normal"> (siz)</span>}</b><span className="block text-xs text-mute truncate">@{u.username}</span></span>
                      </div>
                    </td>
                    <td className="p-2"><span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${u.role === 'ADMIN' ? 'bg-bluef text-white' : 'bg-soft text-blue'}`}>{ROLE_NAME[u.role]}</span></td>
                    <td className="p-2 text-sm">{!u.active ? <span className="text-bad font-semibold">Bloklangan</span> : u.locked ? <span className="text-warn font-semibold">Qulflangan</span> : <span className="text-ok font-semibold">Faol</span>}</td>
                    <td className="p-2 text-sm text-mute whitespace-nowrap">{fmt(u.lastLoginAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {edit && <UserForm user={edit} me={me} onClose={() => setEdit(null)} />}
    </div>
  );
}
