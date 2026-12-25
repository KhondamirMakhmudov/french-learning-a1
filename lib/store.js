// Progress holati: bajarilgan mashqlar, xatolar, kartochkalar, kunlik maqsad.
// localStorage'da saqlanadi va bir nechta tab o'rtasida sinxronlanadi.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dayKey, today } from './utils';

const KEY = 'fga1-v2';
const EMPTY = { done: {}, wrong: {}, cards: {}, days: {}, best: {}, goal: { v: 20, t: 0 }, last: { v: '', t: 0 } };
const DAY = 864e5;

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

export function StoreProvider({ children }) {
  const [st, setSt] = useState(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSt(load());
    setReady(true);
    const onStorage = (e) => e.key === KEY && setSt(load());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }, [st, ready]);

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

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// Faollik hisoblagichi (kunlik maqsad uchun)
export const bump = (n) => { const d = today(); n.days[d] = (n.days[d] || 0) + 1; };

export const DAYMS = DAY;
