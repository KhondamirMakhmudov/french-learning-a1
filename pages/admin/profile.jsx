// Profilim: ism va parolni o'zgartirish
import { useState } from 'react';
import { useRouter } from 'next/router';
import { signOut } from 'next-auth/react';
import { requireAdminPage } from '@/lib/auth';
import { MIN_PASSWORD } from '@/lib/authShared';
import { usePostQuery } from '@/lib/query';
import { AdminHead, ROLE_NAME } from '@/components/admin/AdminLayout';
import { Btn, Card, Field, Input, useUi } from '@/components/admin/kit';
import { PasswordInput } from '@/components/admin/auth';

export const getServerSideProps = requireAdminPage;

export default function Profile({ me }) {
  const router = useRouter();
  const { toast } = useUi();
  const [name, setName] = useState(me.name);
  const [pw, setPw] = useState({ cur: '', next: '', next2: '' });
  const mut = usePostQuery();
  const saveName = () => mut.mutate({ url: '/api/admin/me', method: 'PUT', body: { name } }, {
    onSuccess: () => { toast('Saqlandi'); router.replace(router.asPath); }, onError: (e) => toast(e.message, 'err'),
  });
  const savePw = (e) => {
    e.preventDefault();
    if (pw.next.length < MIN_PASSWORD) return toast(`Yangi parol kamida ${MIN_PASSWORD} belgi bo'lsin`, 'err');
    if (pw.next !== pw.next2) return toast('Yangi parollar bir xil emas', 'err');
    mut.mutate({ url: '/api/admin/me', method: 'PUT', body: { currentPassword: pw.cur, newPassword: pw.next } }, {
      onSuccess: () => signOut({ callbackUrl: '/admin/login?relogin=1' }),
      onError: (e) => toast(e.message, 'err'),
    });
  };
  return (
    <div className="max-w-[640px]">
      <AdminHead title="Profilim" sub={`@${me.username} · ${ROLE_NAME[me.role]}`} />
      <Card title="Ism" className="mb-5">
        <div className="flex gap-2 items-end">
          <Field label="Panelda ko'rinadigan ism" className="flex-1"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Btn onClick={saveName} disabled={!name.trim() || name === me.name}>Saqlash</Btn>
        </div>
      </Card>
      <Card title="Parolni o'zgartirish">
        <form onSubmit={savePw} className="grid gap-4">
          <Field label="Joriy parol"><PasswordInput value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} autoComplete="current-password" required /></Field>
          <Field label={`Yangi parol (kamida ${MIN_PASSWORD} belgi)`}><PasswordInput value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" required /></Field>
          <Field label="Yangi parolni takrorlang"><PasswordInput value={pw.next2} onChange={(e) => setPw({ ...pw, next2: e.target.value })} autoComplete="new-password" required /></Field>
          <p className="text-sm text-mute">Parol o'zgargach, barcha qurilmalardan chiqasiz va yangi parol bilan qayta kirasiz.</p>
          <div><Btn type="submit" disabled={mut.isPending}>Parolni o'zgartirish</Btn></div>
        </form>
      </Card>
    </div>
  );
}
