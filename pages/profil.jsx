// O'quvchi profili: ism, parol, natijalar, chiqish, akkauntni o'chirish
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Logout from '@mui/icons-material/LogoutRounded';
import { lessonMeta, withSite } from '@/lib/data';
import { useAccount, useStore } from '@/lib/store';
import { MIN_PASSWORD } from '@/lib/authShared';
import { PasswordInput } from '@/components/admin/auth';
import { PageHead } from '@/components/ui';

export async function getStaticProps() {
  return withSite({ lessons: await lessonMeta() });
}

async function put(url, body, method = 'PUT') {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Xatolik');
  return d;
}

export default function Profil({ lessons }) {
  const router = useRouter();
  const { account, signOut, setAccountName, syncState } = useAccount();
  const { st, streak } = useStore();
  const [name, setName] = useState('');
  const [pw, setPw] = useState({ cur: '', next: '', next2: '' });
  const [msg, setMsg] = useState(null);
  const [del, setDel] = useState('');
  const [showDel, setShowDel] = useState(false);

  useEffect(() => { if (account === null) router.replace('/kirish/?next=/profil/'); }, [account]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (account) setName(account.name); }, [account]);
  if (!account) return null;

  const total = lessons.reduce((a, l) => a + l.ids.length, 0);
  const done = lessons.reduce((a, l) => a + l.ids.filter((id) => st.done[id]).length, 0);
  const finished = lessons.filter((l) => l.ids.length && l.ids.every((id) => st.done[id])).length;
  const days = Object.values(st.days).filter((n) => n > 0).length;
  const words = Object.values(st.cards).filter((c) => c && c.b >= 3).length;
  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000); };

  const saveName = async () => { try { const d = await put('/api/learn/profile', { name }); setAccountName(d.user); flash('ok', 'Ism saqlandi'); } catch (e) { flash('bad', e.message); } };
  const savePw = async (e) => {
    e.preventDefault();
    if (pw.next.length < MIN_PASSWORD) return flash('bad', `Yangi parol kamida ${MIN_PASSWORD} belgi bo'lsin`);
    if (pw.next !== pw.next2) return flash('bad', 'Yangi parollar bir xil emas');
    try { await put('/api/learn/profile', { currentPassword: pw.cur, newPassword: pw.next }); setPw({ cur: '', next: '', next2: '' }); flash('ok', "Parol o'zgartirildi. Boshqa qurilmalarda qayta kirishingiz kerak bo'ladi."); }
    catch (e2) { flash('bad', e2.message); }
  };
  const logout = async () => { await signOut(); router.replace('/'); };
  const remove = async () => {
    try { await put('/api/learn/profile', { password: del }, 'DELETE'); await signOut(); router.replace('/'); }
    catch (e) { flash('bad', e.message); }
  };

  return (
    <div className="max-w-[680px]">
      <PageHead eyebrow="Profilim" title={account.name} lead={`@${account.username} · ${syncState === 'error' ? "progress saqlanmadi, internetni tekshiring" : 'progress har bir qurilmada saqlanadi'}`} />
      {msg && <div className={`${msg.type === 'ok' ? 'fb-ok' : 'fb-bad'} !mt-0 mb-4`} role="status">{msg.text}</div>}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[[`${done}/${total}`, 'mashq'], [`${finished}/${lessons.length}`, 'dars tugadi'], [words, "so'z yodlangan"], [`${days} kun`, `faol · ${streak} ketma-ket`]].map(([v, t]) => (
          <div key={t} className="card p-4"><div className="font-head font-bold text-[22px] text-blue">{v}</div><div className="text-mute text-sm">{t}</div></div>
        ))}
      </div>

      <section className="card p-5 mb-5">
        <h2 className="text-[18px] mb-3">Ism</h2>
        <div className="flex gap-2 flex-wrap">
          <input value={name} onChange={(e) => setName(e.target.value)} className="inp" maxLength={60} aria-label="Ism" />
          <button className="btn" onClick={saveName} disabled={!name.trim() || name === account.name}>Saqlash</button>
        </div>
      </section>

      <section className="card p-5 mb-5">
        <h2 className="text-[18px] mb-3">Parolni o'zgartirish</h2>
        <form onSubmit={savePw} className="grid gap-3">
          <PasswordInput placeholder="Joriy parol" aria-label="Joriy parol" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} autoComplete="current-password" required />
          <PasswordInput placeholder={`Yangi parol (kamida ${MIN_PASSWORD} belgi)`} aria-label="Yangi parol" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" required />
          <PasswordInput placeholder="Yangi parolni takrorlang" aria-label="Yangi parolni takrorlang" value={pw.next2} onChange={(e) => setPw({ ...pw, next2: e.target.value })} autoComplete="new-password" required />
          <div><button className="btn">Parolni o'zgartirish</button></div>
        </form>
      </section>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <button onClick={logout} className="btn-ghost"><Logout fontSize="small" />Chiqish</button>
        <button onClick={() => setShowDel(!showDel)} className="text-sm text-mute hover:text-bad">Akkauntni o'chirish</button>
      </div>
      {showDel && (
        <div className="card p-5 mt-4 border-bad/40">
          <p className="text-[15px] mb-3">Akkaunt va butun progress butunlay o'chiriladi. Tasdiqlash uchun parolingizni kiriting.</p>
          <div className="flex gap-2 flex-wrap">
            <div className="flex-1 min-w-[200px]"><PasswordInput value={del} onChange={(e) => setDel(e.target.value)} aria-label="Parol" autoComplete="current-password" /></div>
            <button className="btn-red" onClick={remove} disabled={!del}>O'chirish</button>
          </div>
        </div>
      )}
    </div>
  );
}
