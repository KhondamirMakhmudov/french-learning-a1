// Ochiq sayt qobig'i: menyu va sozlamalar admin paneldan keladi (props.site)
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import { useStore, useAccount } from '@/lib/store';
import PersonOutline from '@mui/icons-material/PersonOutlineRounded';
import CloudDone from '@mui/icons-material/CloudDoneOutlined';
import CloudSync from '@mui/icons-material/CloudSyncOutlined';
import CloudOff from '@mui/icons-material/CloudOffOutlined';
import { trackVisit } from '@/lib/track';
import { Icon } from './icons';
import { Bar } from './ui';

const FALLBACK = {
  settings: { siteName: 'Fransuz daftari', logoText: 'A1', primaryColor: '#2747d4', accentColor: '#e0393f' },
  nav: [{ href: '/', label: 'Bosh sahifa', icon: 'home', mobile: true }, { href: '/lessons/', label: 'Darslar', icon: 'book', mobile: true }],
};

// "#2747d4" → "39 71 212"; mix: oq rang bilan aralashtirish (qorong'i rejim uchun)
const rgb = (hex, mix = 0) => {
  const h = String(hex || '#2747d4').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (255 - c) * mix)).join(' ');
};

// Qaysi menyu bandi faol
const isActive = (href, path) => {
  const h = href.replace(/\/$/, '') || '/';
  const p = path.replace(/\/$/, '') || '/';
  if (h === '/') return p === '/';
  if (h === '/tests' && p.startsWith('/mix')) return true;
  return p === h || p.startsWith(h + '/');
};

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  const toggle = () => {
    const d = !dark;
    setDark(d);
    document.documentElement.classList.toggle('dark', d);
    try { localStorage.setItem('fga-theme', d ? 'dark' : 'light'); } catch (e) {}
  };
  return [dark, toggle];
}

const Logo = ({ text }) => (
  <span className="relative grid place-items-center w-9 h-9 rounded-[10px] bg-bluef text-white font-hand font-bold text-xl overflow-hidden shrink-0">
    {text}<span className="absolute left-2 inset-y-0 w-0.5 bg-[#ff6b6f]" />
  </span>
);

export default function Layout({ site = FALLBACK, children }) {
  const router = useRouter();
  const { goal, todayCount, streak, st, isWrong } = useStore();
  const { account, syncState } = useAccount();
  const [dark, toggleTheme] = useTheme();
  const [q, setQ] = useState('');
  const { settings, nav } = site;
  const path = router.asPath.split('?')[0].split('#')[0];
  const wrongN = Object.keys(st.wrong).filter(isWrong).length;
  const tabs = nav.filter((n) => n.mobile).slice(0, 5);

  useEffect(() => { trackVisit(); }, []);
  useEffect(() => { if (router.pathname === '/search') setQ(String(router.query.q || '')); }, [router.pathname, router.query.q]);
  const onSearch = (v) => { setQ(v); router.replace({ pathname: '/search/', query: v ? { q: v } : {} }, undefined, { shallow: router.pathname === '/search' }); };

  const colors = `:root{--bluef:${rgb(settings.primaryColor)};--blue:${rgb(settings.primaryColor)};--red:${rgb(settings.accentColor)}}.dark{--bluef:${rgb(settings.primaryColor)};--blue:${rgb(settings.primaryColor, 0.45)};--red:${rgb(settings.accentColor, 0.25)}}`;

  // Mehmon uchun bosh sahifa va kirish sahifasi: menyusiz, keng ko'rinish
  if (settings.requireLogin && !account && ['/', '/kirish'].includes(router.pathname)) {
    return (
      <div id="guest-shell" className="min-h-screen">
        <style dangerouslySetInnerHTML={{ __html: colors }} />
        <header className="sticky top-0 z-10 bg-paper/85 backdrop-blur border-b border-line">
          <div className="max-w-[1120px] mx-auto px-4 lg:px-8 h-16 flex items-center gap-2">
            <Link href="/" className="flex-1 flex items-center gap-2.5 font-head font-bold text-lg min-w-0"><Logo text={settings.logoText} /><span className="truncate">{settings.siteName}</span></Link>
            <button onClick={toggleTheme} aria-label="Rejimni almashtirish" className="w-11 h-11 grid place-items-center text-mute">{dark ? <LightModeOutlined /> : <DarkModeOutlined />}</button>
            {router.pathname !== '/kirish' && <>
              <Link href="/kirish/" className="hidden sm:inline-flex items-center px-4 min-h-[42px] rounded-xl font-semibold text-blue hover:bg-soft">Kirish</Link>
              <Link href="/kirish/?tab=register" className="btn !min-h-[42px] !px-4 text-[15px]">Ro'yxatdan o'tish</Link>
            </>}
          </div>
        </header>
        <main className="max-w-[1120px] mx-auto px-4 lg:px-8 pt-6 pb-16">{children}</main>
      </div>
    );
  }

  const SyncIcon = syncState === 'saving' ? CloudSync : syncState === 'error' ? CloudOff : CloudDone;
  const syncText = syncState === 'saving' ? 'Saqlanmoqda…' : syncState === 'error' ? 'Saqlanmadi, internetni tekshiring' : 'Progress saqlangan';

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <style dangerouslySetInnerHTML={{ __html: colors }} />
      <aside className="hidden lg:flex flex-col gap-1.5 sticky top-0 h-screen px-3.5 py-5 bg-card border-r border-line overflow-y-auto" aria-label="Menyu">
        <Link href="/" className="flex items-center gap-2.5 mx-1.5 mb-3.5 font-head font-bold text-lg"><Logo text={settings.logoText} />{settings.siteName}</Link>
        <label className="flex items-center gap-2 bg-soft rounded-xl px-3 mb-2 text-mute">
          <SearchOutlined fontSize="small" />
          <input type="search" value={q} onChange={(e) => onSearch(e.target.value)} placeholder="Qidirish: avoir, son sa ses…" aria-label="Qidirish"
            className="bg-transparent outline-none min-h-[44px] w-full text-[15px] text-ink" />
        </label>
        {nav.map((n) => {
          const on = isActive(n.href, path);
          return (
            <Link key={n.href + n.label} href={n.href} aria-current={on ? 'page' : undefined}
              className={`relative flex items-center gap-3 px-3 min-h-[44px] rounded-xl font-semibold ${on ? 'bg-soft text-blue' : 'text-mute hover:bg-soft'}`}>
              {on && <span className="absolute -left-3.5 top-2.5 bottom-2.5 w-1 rounded-r bg-red" />}
              <Icon name={n.icon} fontSize="small" />{n.label}
              {n.href.startsWith('/mistakes') && wrongN > 0 && <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-red text-white text-[11px] font-bold grid place-items-center">{wrongN}</span>}
            </Link>
          );
        })}
        <div className="mt-auto" />
        {account ? (
          <Link href="/profil/" className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-soft mb-1 ${path.startsWith('/profil') ? 'bg-soft' : ''}`}>
            <span className="w-9 h-9 shrink-0 rounded-full bg-bluef text-white grid place-items-center font-bold">{(account.name || '?')[0].toUpperCase()}</span>
            <span className="min-w-0 flex-1"><b className="block text-sm truncate">{account.name}</b>
              <span className={`flex items-center gap-1 text-xs ${syncState === 'error' ? 'text-bad' : 'text-mute'}`}><SyncIcon sx={{ fontSize: 14 }} />{syncText}</span></span>
          </Link>
        ) : account === null && (
          <div className="rounded-[14px] border border-line p-3 mb-1">
            <p className="text-[13px] text-mute mb-2">Progressingiz hamma qurilmada saqlansin</p>
            <Link href={`/kirish/?next=${encodeURIComponent(path)}`} className="btn w-full !min-h-[40px] text-sm">Kirish yoki ro'yxatdan o'tish</Link>
          </div>
        )}
        <div className="bg-soft rounded-[14px] p-3.5">
          <div className="flex justify-between text-sm text-mute"><span>Bugungi maqsad</span><span><b className="text-ink">{todayCount}</b> / {goal}</span></div>
          <div className="my-2 mb-3"><Bar value={(todayCount / goal) * 100} red /></div>
          <div className="flex justify-between items-center text-sm text-mute"><span>Ketma-ket kunlar</span><span className="font-hand font-bold text-[28px] text-red leading-none">{streak}</span></div>
          <button onClick={toggleTheme} className="mt-3 flex items-center gap-2 text-sm text-mute font-semibold min-h-[36px]">
            {dark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}{dark ? "Yorug' rejim" : "Qorong'i rejim"}
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="lg:hidden sticky top-0 z-10 flex items-center gap-1 px-3.5 py-2 bg-card border-b border-line">
          <Link href="/" className="flex-1 flex items-center gap-2.5 font-head font-bold text-lg min-w-0"><Logo text={settings.logoText} /><span className="truncate">{settings.siteName}</span></Link>
          <button onClick={toggleTheme} aria-label="Rejimni almashtirish" className="w-11 h-11 grid place-items-center text-mute">{dark ? <LightModeOutlined /> : <DarkModeOutlined />}</button>
          <Link href={account ? '/profil/' : `/kirish/?next=${encodeURIComponent(path)}`} aria-label={account ? 'Profilim' : 'Kirish'} className="w-11 h-11 grid place-items-center text-mute">
            {account ? <span className="w-8 h-8 rounded-full bg-bluef text-white grid place-items-center font-bold text-sm">{(account.name || '?')[0].toUpperCase()}</span> : <PersonOutline />}
          </Link>
          <Link href="/search/" aria-label="Qidirish" className="w-11 h-11 grid place-items-center text-mute"><SearchOutlined /></Link>
          <Link href="/mistakes/" aria-label="Xatolar" className="relative w-11 h-11 grid place-items-center text-mute">
            <ErrorOutlineOutlined />
            {wrongN > 0 && <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red text-white text-[11px] font-bold grid place-items-center">{wrongN}</span>}
          </Link>
        </header>
        <main className="max-w-[920px] mx-auto px-4 pt-5 pb-28 lg:px-8 lg:pt-8 lg:pb-16">{children}</main>
      </div>

      {tabs.length > 0 && (
        <nav className="lg:hidden fixed inset-x-0 bottom-0 z-20 grid bg-card border-t border-line pb-[env(safe-area-inset-bottom)]" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0,1fr))` }} aria-label="Bo'limlar">
          {tabs.map((n) => {
            const on = isActive(n.href, path);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 min-h-[58px] text-[11px] font-semibold ${on ? 'text-blue' : 'text-mute'}`}>
                <Icon name={n.icon} fontSize="small" /><span className="truncate max-w-full px-1">{n.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
