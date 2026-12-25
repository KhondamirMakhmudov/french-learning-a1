// Admin panel qobig'i: chap menyu, tepada foydalanuvchi va "Saytni ko'rish"
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import HearingOutlined from '@mui/icons-material/HearingOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import ListAltOutlined from '@mui/icons-material/ListAltOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import OpenInNew from '@mui/icons-material/OpenInNewRounded';
import Logout from '@mui/icons-material/LogoutRounded';
import MenuRounded from '@mui/icons-material/MenuRounded';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import { UiProvider } from './kit';

const NAV = [
  ['/admin', 'Boshqaruv paneli', DashboardOutlined],
  ['/admin/lessons', 'Darslar', MenuBookOutlined],
  ['/admin/texts', 'Matnlar', HearingOutlined],
  ['/admin/verbs', "Fe'llar", EditOutlined],
  ['/admin/learners', "O'quvchilar", SchoolOutlined],
  ['/admin/menu', 'Menyu', ListAltOutlined, true],
  ['/admin/settings', 'Sozlamalar', TuneOutlined, true],
  ['/admin/users', 'Adminlar', GroupOutlined, true],
];
export const ROLE_NAME = { ADMIN: 'Admin', EDITOR: 'Muharrir' };

export default function AdminLayout({ me, children }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  useEffect(() => setOpen(false), [router.asPath]);
  const toggleTheme = () => { const d = !dark; setDark(d); document.documentElement.classList.toggle('dark', d); try { localStorage.setItem('fga-theme', d ? 'dark' : 'light'); } catch (e) {} };
  const active = (href) => (href === '/admin' ? router.pathname === '/admin' : router.pathname.startsWith(href));

  const side = (
    <nav className="flex flex-col gap-1 h-full">
      <Link href="/admin" className="flex items-center gap-2.5 px-2 mb-5">
        <span className="relative grid place-items-center w-9 h-9 rounded-[10px] bg-bluef text-white font-hand font-bold text-xl overflow-hidden">A1<span className="absolute left-2 inset-y-0 w-0.5 bg-[#ff6b6f]" /></span>
        <span><b className="block font-head leading-tight">Fransuz daftari</b><span className="text-xs text-mute">Admin panel</span></span>
      </Link>
      {NAV.filter((n) => !n[3] || me?.role === 'ADMIN').map(([href, label, Icon]) => (
        <Link key={href} href={href} className={`flex items-center gap-3 px-3 min-h-[42px] rounded-xl font-semibold text-[15px] ${active(href) ? 'bg-soft text-blue' : 'text-mute hover:bg-soft hover:text-ink'}`}>
          <Icon fontSize="small" />{label}
        </Link>
      ))}
      <div className="mt-auto pt-4 border-t border-line">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 min-h-[42px] rounded-xl font-semibold text-[15px] text-mute hover:bg-soft"><OpenInNew fontSize="small" />Saytni ko'rish</a>
        <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-3 min-h-[42px] rounded-xl font-semibold text-[15px] text-mute hover:bg-soft">{dark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}{dark ? "Yorug' rejim" : "Qorong'i rejim"}</button>
        {me && (
          <div className="flex items-center gap-1 px-1 mt-3">
            <Link href="/admin/profile" title="Profil va parol" className={`flex-1 min-w-0 flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-soft ${active('/admin/profile') ? 'bg-soft' : ''}`}>
              <span className="w-8 h-8 shrink-0 rounded-full bg-soft grid place-items-center font-bold text-blue">{(me.name || 'A')[0].toUpperCase()}</span>
              <span className="min-w-0"><b className="block text-sm truncate">{me.name}</b><span className="block text-xs text-mute truncate">{ROLE_NAME[me.role] || me.role} · @{me.username}</span></span>
            </Link>
            <button title="Chiqish" aria-label="Chiqish" onClick={() => signOut({ callbackUrl: '/admin/login' })} className="w-8 h-8 shrink-0 grid place-items-center rounded-lg text-mute hover:bg-soft"><Logout fontSize="small" /></button>
          </div>
        )}
      </div>
    </nav>
  );

  return (
    <UiProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)] bg-paper">
        <aside className="hidden lg:block sticky top-0 h-screen p-4 bg-card border-r border-line overflow-y-auto">{side}</aside>
        {open && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)}>
            <aside className="w-[260px] h-full p-4 bg-card" onClick={(e) => e.stopPropagation()}>{side}</aside>
          </div>
        )}
        <div className="min-w-0">
          <header className="lg:hidden sticky top-0 z-30 flex items-center gap-2 px-4 py-2 bg-card border-b border-line">
            <button aria-label="Menyu" onClick={() => setOpen(true)} className="w-10 h-10 grid place-items-center rounded-lg hover:bg-soft"><MenuRounded /></button>
            <b className="font-head">Admin panel</b>
          </header>
          <main className="max-w-[1100px] mx-auto px-4 lg:px-8 pt-6 pb-4">{children}</main>
        </div>
      </div>
    </UiProvider>
  );
}

// Sahifa sarlavhasi: nom, izoh va o'ngda tugmalar
export const AdminHead = ({ title, sub, children }) => (
  <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
    <div><h1 className="text-[26px] mb-1">{title}</h1>{sub && <p className="text-mute text-[15px]">{sub}</p>}</div>
    <div className="flex gap-2 flex-wrap">{children}</div>
  </div>
);
