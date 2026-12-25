// Birinchi marta: bosh admin akkauntini yaratish (bazada admin yo'q bo'lgandagina ochiladi)
import { useRouter } from 'next/router';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { adminCount, MIN_PASSWORD } from '@/lib/auth';
import { USERNAME_RE, USERNAME_HINT } from '@/lib/authShared';
import { AuthCard, PasswordInput } from '@/components/admin/auth';

export async function getServerSideProps() {
  if ((await adminCount()) > 0) return { redirect: { destination: '/admin/login', permanent: false } };
  return { props: { min: MIN_PASSWORD } };
}

export default function Setup({ min }) {
  const router = useRouter();
  const [f, setF] = useState({ key: '', name: '', username: '', password: '', password2: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (!USERNAME_RE.test(f.username.trim().toLowerCase())) return setErr(`Login: ${USERNAME_HINT}.`);
    if (f.password.length < min) return setErr(`Parol kamida ${min} belgi bo'lsin.`);
    if (f.password !== f.password2) return setErr('Parollar bir xil emas.');
    setBusy(true); setErr(null);
    const r = await fetch('/api/admin/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setBusy(false); return setErr(d.error || 'Xatolik'); }
    const s = await signIn('credentials', { username: f.username, password: f.password, redirect: false });
    router.replace(s?.ok ? '/admin' : '/admin/login');
  };
  return (
    <AuthCard title="Bosh admin yaratish" sub="Bu sahifa faqat bir marta, hali hech qanday admin yo'qligida ochiladi.">
      {err && <div className="fb-bad mb-4" role="alert">{err}</div>}
      <form onSubmit={submit} className="grid gap-3">
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Sozlash kaliti</span>
          <PasswordInput required value={f.key} onChange={set('key')} autoComplete="off" />
          <span className="text-xs text-mute">Vercel'dagi <code>NEXTAUTH_SECRET</code> qiymati. Boshqa odam admin bo'lib olmasligi uchun kerak.</span>
        </label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Ismingiz</span>
          <input required value={f.name} onChange={set('name')} className="inp !basis-auto" autoComplete="name" />
        </label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Login</span>
          <input required value={f.username} onChange={set('username')} className="inp !basis-auto" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="masalan: khondamir" />
          <span className="text-xs text-mute">{USERNAME_HINT}</span>
        </label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Parol <span className="text-mute font-normal">(kamida {min} belgi)</span></span>
          <PasswordInput required value={f.password} onChange={set('password')} autoComplete="new-password" />
        </label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">Parolni takrorlang</span>
          <PasswordInput required value={f.password2} onChange={set('password2')} autoComplete="new-password" />
        </label>
        <button className="btn mt-2 min-h-[48px]" disabled={busy}>{busy ? 'Yaratilmoqda…' : 'Yaratish va kirish'}</button>
      </form>
    </AuthCard>
  );
}
