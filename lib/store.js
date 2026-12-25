// Progress holati: bajarilgan mashqlar, xatolar, kartochkalar, kunlik maqsad.
// localStorage'da saqlanadi va bir nechta tab o'rtasida sinxronlanadi.
// O'quvchi kirgan bo'lsa, progress serverga ham yoziladi va boshqa qurilmalar bilan birlashtiriladi.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dayKey, today } from './utils';
import { mergeProgress, sameProgress, hasProgress } from './progress';

const KEY = 'fga1-v2';
const EMPTY = { done: {}, wrong: {}, cards: {}, days: {}, best: {}, goal: { v: 20, t: 0 }, last: { v: '', t: 0 } };
const DAY = 864e5;
const ACCT = 'fga-acct'; // kirgan o'quvchi (sahifa ochilganda miltillamasligi uchun)
const SAVE_DELAY = 1500;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s) return { ...EMPTY, ...s };
    // Eski (v1) progressni ko'chirish
    const o = JSON.parse(localStorage.getItem('fga1-v1') || 'null');
    if (o) {
      const st = structuredClone(EMPTY);
      Object.keys(o.done || {}).forEach((k) => (st.done[k] = 1));
      Object.keys(o.wrong || {}).forEach((k) => (st.wrong[k] = { v: 1, t: 1 }));
      Object.keys(o.known || {}).forEach((k) => (st.cards[k] = { b: 3, d: Date.now() + 7 * DAY, t: 1 }));
      return st;
    }
  } catch (e) {}
  return EMPTY;
}

const Ctx = createContext(null);
const AcctCtx = createContext({ account: null });

async function api(url, body) {
  const r = await fetch(url, body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Xatolik'), { status: r.status });
  return d;
}

// sync=false: admin panelda (o'quvchi akkaunti ishlatilmaydi)
export function StoreProvider({ children, sync = true }) {
  const [st, setSt] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  // account: undefined = hali tekshirilmoqda, null = mehmon, {…} = kirgan o'quvchi
  const [account, setAccount] = useState(undefined);
  const [syncState, setSyncState] = useState('idle'); // idle | saving | saved | error
  const [verified, setVerified] = useState(false); // account server tomonidan tasdiqlandimi
  const server = useRef(null); // serverdagi oxirgi ma'lum progress
  const timer = useRef(null);
  const stRef = useRef(st);
  stRef.current = st;

  const adopt = useCallback((p) => {
    server.current = p;
    setSt((cur) => { const m = mergeProgress(cur, p); return sameProgress(m, cur) ? cur : { ...EMPTY, ...m }; });
  }, []);

  const pull = useCallback(async () => {
    try {
      const d = await api('/api/learn/me');
      setAccount(d.user || null); setVerified(true);
      setVerified(true);
      try { d.user ? localStorage.setItem(ACCT, JSON.stringify(d.user)) : localStorage.removeItem(ACCT); } catch (e) {}
      if (d.user) adopt(d.progress || {});
    } catch (e) { /* tarmoq yo'q: oldingi holat qoladi */ }
  }, [adopt]);

  useEffect(() => {
    setSt(load());
    setReady(true);
    const onStorage = (e) => e.key === KEY && setSt(load());
    window.addEventListener('storage', onStorage);
    if (!sync) return () => window.removeEventListener('storage', onStorage);
    try { const a = JSON.parse(localStorage.getItem(ACCT) || 'null'); setAccount(a || undefined); } catch (e) {}
    pull();
    // Boshqa qurilmada qilingan ishni olish: tab qayta ochilganda
    const onVis = () => document.visibilityState === 'visible' && pull();
    document.addEventListener('visibilitychange', onVis);
    return () => { window.removeEventListener('storage', onStorage); document.removeEventListener('visibilitychange', onVis); };
  }, [sync, pull]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }, [st, ready]);

  useEffect(() => { if (sync && account !== undefined) document.documentElement.classList.toggle('acct', !!account); }, [account, sync]);

  // Kirgan o'quvchi uchun: o'zgarishdan 1.5 soniya keyin serverga yozish
  const push = useCallback(async () => {
    clearTimeout(timer.current);
    const cur = stRef.current;
    if (server.current && sameProgress(mergeProgress(server.current, cur), server.current)) return setSyncState('saved');
    setSyncState('saving');
    try { const d = await api('/api/learn/progress', { progress: cur }); adopt(d.progress); setSyncState('saved'); }
    catch (e) { setSyncState('error'); if (e.status === 401) pull(); }
  }, [adopt, pull]);

  useEffect(() => {
    if (!ready || !account || server.current === null) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(push, SAVE_DELAY);
    return () => clearTimeout(timer.current);
  }, [st, ready, account, push]);

  // Sahifa yopilayotganda saqlanmagan o'zgarishni yuborish
  useEffect(() => {
    if (!account) return;
    const flush = () => {
      if (document.visibilityState !== 'hidden' || !server.current) return;
      if (sameProgress(mergeProgress(server.current, stRef.current), server.current)) return;
      navigator.sendBeacon?.('/api/learn/progress', new Blob([JSON.stringify({ progress: stRef.current })], { type: 'application/json' }));
    };
    document.addEventListener('visibilitychange', flush);
    return () => document.removeEventListener('visibilitychange', flush);
  }, [account]);

  // Kirish / ro'yxatdan o'tish / chiqish
  const signIn = useCallback(async (username, password) => {
    const d = await api('/api/learn/login', { username, password });
    setAccount(d.user); setVerified(true);
    try { localStorage.setItem(ACCT, JSON.stringify(d.user)); } catch (e) {}
    adopt(d.progress || {}); // shu brauzerdagi mehmon progressi ham qo'shiladi va keyin saqlanadi
    return d.user;
  }, [adopt]);
  const register = useCallback(async (form) => {
    const d = await api('/api/learn/register', { ...form, progress: stRef.current });
    setAccount(d.user); setVerified(true);
    try { localStorage.setItem(ACCT, JSON.stringify(d.user)); } catch (e) {}
    adopt(d.progress || {});
    return d.user;
  }, [adopt]);
  const signOut = useCallback(async () => {
    try { await push(); } catch (e) {}
    await api('/api/learn/logout', {}).catch(() => {});
    server.current = null;
    setAccount(null);
    // Umumiy kompyuterda keyingi odam ko'rmasligi uchun bu brauzerdagi progress tozalanadi
    try { localStorage.removeItem(ACCT); localStorage.removeItem(KEY); } catch (e) {}
    setSt(EMPTY);
  }, [push]);
  const setAccountName = useCallback((user) => { setAccount(user); try { localStorage.setItem(ACCT, JSON.stringify(user)); } catch (e) {} }, []);

  // update(fn): fn holatning nusxasini o'zgartiradi
  const update = useCallback((fn) => {
    setSt((s) => {
      const n = { ...s, done: { ...s.done }, wrong: { ...s.wrong }, cards: { ...s.cards }, days: { ...s.days }, best: { ...s.best } };
      fn(n);
      return n;
    });
  }, []);

  const value = useMemo(() => {
    const goal = st.goal?.v || 20;
    const todayCount = st.days[today()] || 0;
    let streak = 0;
    const d = new Date();
    if ((st.days[dayKey(d)] || 0) < goal) d.setDate(d.getDate() - 1);
    while ((st.days[dayKey(d)] || 0) >= goal) { streak++; d.setDate(d.getDate() - 1); }
    const isWrong = (id) => !!(st.wrong[id] && st.wrong[id].v);
    return { st, ready, update, goal, todayCount, streak, isWrong };
  }, [st, ready, update]);

  const acct = useMemo(() => ({ account, verified, syncState, signIn, register, signOut, setAccountName, guestHasProgress: hasProgress(st) }),
    [account, verified, syncState, signIn, register, signOut, setAccountName, st]);

  return <Ctx.Provider value={value}><AcctCtx.Provider value={acct}>{children}</AcctCtx.Provider></Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const useAccount = () => useContext(AcctCtx);

// Faollik hisoblagichi (kunlik maqsad uchun)
export const bump = (n) => { const d = today(); n.days[d] = (n.days[d] || 0) + 1; };

export const DAYMS = DAY;
