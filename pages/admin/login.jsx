import { useRouter } from 'next/router';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { adminCount, hasValidSession } from '@/lib/auth';
import { AuthCard, PasswordInput } from '@/components/admin/auth';

export async function getServerSideProps(ctx) {
  if ((await adminCount()) === 0) return { redirect: { destination: '/admin/setup', permanent: false } };
  if (await hasValidSession(ctx.req, ctx.res)) return { redirect: { destination: '/admin', permanent: false } };
  return { props: {} };
}

const ERR = {
  CredentialsSignin: "Login yoki parol noto'g'ri.",
  Locked: "Juda ko'p noto'g'ri urinish. Akkaunt 15 daqiqaga qulflandi.",
  Blocked: 'Bu akkaunt bloklangan. Bosh admin bilan bog\'laning.',
  default: "Kirishda xatolik yuz berdi. Qayta urinib ko'ring.",
};

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(router.query.error ? ERR[router.query.error] || ERR.default : null);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const r = await signIn('credentials', { username, password: pw, redirect: false });
    if (r?.ok && !r.error) return router.replace('/admin');
    setBusy(false);
    setErr(ERR[r?.error] || ERR.default);
  };
  return (
    <AuthCard title="Admin panel" sub="Darslar, matnlar va sayt sozlamalarini boshqarish uchun kiring.">
      {router.query.relogin && !err && <div className="fb-ok mb-4">Parol o'zgartirildi. Yangi parol bilan kiring.</div>}
      {err && <div className="fb-bad mb-4" role="alert">{err}</div>}
      <form onSubmit={submit} className="grid gap-3">
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Login</span>
          <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={(e) => setUsername(e.target.value)} className="inp !basis-auto" autoFocus />
        </label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Parol</span>
          <PasswordInput autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        <button className="btn mt-2 min-h-[48px]" disabled={busy}>{busy ? 'Tekshirilmoqda…' : 'Kirish'}</button>
      </form>
    </AuthCard>
  );
}
