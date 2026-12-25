// O'quvchi: kirish va ro'yxatdan o'tish
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { withSite } from '@/lib/data';
import { useAccount } from '@/lib/store';
import { USERNAME_RE, USERNAME_HINT, MIN_PASSWORD } from '@/lib/authShared';
import { PasswordInput } from '@/components/admin/auth';

export async function getStaticProps() {
  return withSite({});
}

// Faqat sayt ichidagi manzilga qaytaramiz
const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/');

export default function Kirish({ site }) {
  const router = useRouter();
  const { account, verified, signIn, register, guestHasProgress } = useAccount();
  const [tab, setTab] = useState('login');
  const [f, setF] = useState({ name: '', username: '', password: '', password2: '', website: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const next = safeNext(router.query.next);
  const locked = router.query.next && router.query.next !== '/';

  useEffect(() => { if (router.query.tab === 'register') setTab('register'); }, [router.query.tab]);
  useEffect(() => { if (account && verified) router.replace(next); }, [account, verified]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (tab === 'register') {
      if (!f.name.trim()) return setErr('Ismingizni kiriting.');
      if (!USERNAME_RE.test(f.username.trim().toLowerCase())) return setErr(`Login: ${USERNAME_HINT}.`);
      if (f.password.length < MIN_PASSWORD) return setErr(`Parol kamida ${MIN_PASSWORD} belgi bo'lsin.`);
      if (f.password !== f.password2) return setErr('Parollar bir xil emas.');
    }
    setBusy(true);
    try {
      if (tab === 'login') await signIn(f.username, f.password);
      else await register({ name: f.name, username: f.username, password: f.password, website: f.website });
      router.replace(next);
    } catch (e2) { setErr(e2.message); setBusy(false); }
  };

  return (
    <div className="grid place-items-center py-6">
      <div className="card paper w-full max-w-[440px] !p-8 !pl-12">
        <span className="eyebrow">{site.settings.siteName}</span>
        <h1 className="text-[28px] mb-2">{tab === 'login' ? 'Xush kelibsiz' : "Ro'yxatdan o'tish"}</h1>
        <p className="text-mute mb-5">
          {locked ? "Bu bo'lim uchun akkauntga kiring. Bepul va 30 soniya vaqt oladi."
            : tab === 'login' ? 'Progressingiz qaysi qurilmada bo\'lmasin saqlanib turadi.' : 'Ism, login va parol: boshqa hech narsa kerak emas.'}
        </p>
        <div className="tabs" role="tablist">
          {[['login', 'Kirish'], ['register', "Ro'yxatdan o'tish"]].map(([k, t]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setErr(null); }} className={`tab ${tab === k ? '!bg-card !text-blue shadow-sm' : ''}`}>{t}</button>
          ))}
        </div>
        {err && <div className="fb-bad !mt-0 mb-4" role="alert">{err}</div>}
        <form onSubmit={submit} className="grid gap-3">
          {tab === 'register' && (
            <label className="grid gap-1.5"><span className="text-sm font-semibold">Ismingiz</span>
              <input value={f.name} onChange={set('name')} className="inp !basis-auto" autoComplete="name" maxLength={60} required />
            </label>
          )}
          <label className="grid gap-1.5"><span className="text-sm font-semibold">Login</span>
            <input name="username" value={f.username} onChange={set('username')} className="inp !basis-auto" autoComplete="username" autoCapitalize="none" spellCheck={false} required placeholder={tab === 'register' ? 'masalan: aziza_01' : ''} />
            {tab === 'register' && <span className="text-xs text-mute">{USERNAME_HINT}</span>}
          </label>
          <label className="grid gap-1.5"><span className="text-sm font-semibold">Parol {tab === 'register' && <span className="text-mute font-normal">(kamida {MIN_PASSWORD} belgi)</span>}</span>
            <PasswordInput value={f.password} onChange={set('password')} autoComplete={tab === 'login' ? 'current-password' : 'new-password'} required />
          </label>
          {tab === 'register' && <>
            <label className="grid gap-1.5"><span className="text-sm font-semibold">Parolni takrorlang</span>
              <PasswordInput value={f.password2} onChange={set('password2')} autoComplete="new-password" required />
            </label>
            {/* Botlar uchun tuzoq: odamga ko'rinmaydi */}
            <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} name="website" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
          </>}
          {guestHasProgress && <p className="text-sm text-ok bg-okbg rounded-[10px] px-3 py-2">Shu brauzerda bajargan mashqlaringiz akkauntingizga qo'shiladi.</p>}
          <button className="btn mt-1 min-h-[50px]" disabled={busy}>{busy ? 'Biroz kuting…' : tab === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}</button>
        </form>
        <p className="text-sm text-mute mt-5 text-center">
          {tab === 'login' ? <>Akkauntingiz yo'qmi? <button className="text-blue font-semibold" onClick={() => setTab('register')}>Ro'yxatdan o'ting</button></>
            : <>Akkauntingiz bormi? <button className="text-blue font-semibold" onClick={() => setTab('login')}>Kiring</button></>}
        </p>
        {tab === 'login' && <p className="text-xs text-mute mt-3 text-center">Parolni unutdingizmi? Sayt administratoriga yozing: u parolni tiklab beradi.</p>}
        <p className="text-center mt-4"><Link href="/" className="text-sm text-mute hover:text-blue">← Bosh sahifa</Link></p>
      </div>
    </div>
  );
}
