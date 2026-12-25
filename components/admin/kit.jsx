// Admin panel uchun UI elementlari: maydonlar, tugmalar, modal, toast, tasdiqlash oynasi
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import ArrowUpward from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownward from '@mui/icons-material/ArrowDownwardRounded';
import DeleteOutline from '@mui/icons-material/DeleteOutlineRounded';
import ContentCopy from '@mui/icons-material/ContentCopyRounded';
import Close from '@mui/icons-material/CloseRounded';
import DragIndicator from '@mui/icons-material/DragIndicatorRounded';

// ---------- Toast va tasdiqlash ----------
const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);

export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const toast = useCallback((text, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  // await ask({title, text, danger}) → true/false
  const ask = useCallback((o) => new Promise((resolve) => setConfirm({ ...o, resolve })), []);
  const close = (v) => { confirm?.resolve(v); setConfirm(null); };
  return (
    <UiCtx.Provider value={{ toast, ask }}>
      {children}
      <div className="fixed bottom-20 right-4 z-[60] grid gap-2 w-[min(360px,calc(100vw-32px))]" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`rounded-xl px-4 py-3 shadow-card font-medium text-sm ${t.type === 'err' ? 'bg-bad text-white' : 'bg-ink text-paper'}`}>{t.text}</div>
        ))}
      </div>
      {confirm && (
        <Modal title={confirm.title} onClose={() => close(false)} width={420}>
          <p className="text-mute mb-5">{confirm.text}</p>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => close(false)}>Bekor qilish</Btn>
            <Btn variant={confirm.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>{confirm.ok || 'Tasdiqlash'}</Btn>
          </div>
        </Modal>
      )}
    </UiCtx.Provider>
  );
}

// ---------- Asosiy elementlar ----------
export function Btn({ variant = 'primary', size = 'md', className = '', children, ...p }) {
  const v = {
    primary: 'bg-bluef text-white hover:brightness-110',
    ghost: 'bg-soft text-blue hover:brightness-95 dark:hover:brightness-125',
    danger: 'bg-bad text-white hover:brightness-110',
    plain: 'text-mute hover:bg-soft',
    ok: 'bg-ok text-white',
  }[variant];
  const s = size === 'sm' ? 'min-h-[34px] px-3 text-sm' : 'min-h-[40px] px-4';
  return <button type="button" className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition disabled:opacity-50 disabled:pointer-events-none ${v} ${s} ${className}`} {...p}>{children}</button>;
}

export const IconBtn = ({ title, children, className = '', ...p }) => (
  <button type="button" title={title} aria-label={title} className={`w-8 h-8 grid place-items-center rounded-lg text-mute hover:bg-soft hover:text-ink disabled:opacity-30 ${className}`} {...p}>{children}</button>
);

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-[13px] font-semibold text-mute mb-1">{label}</span>}
      {children}
      {hint && <span className="block text-xs text-mute mt-1">{hint}</span>}
    </label>
  );
}

const base = 'w-full rounded-xl border border-line bg-paper px-3 py-2 text-[15px] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20';
export const Input = ({ className = '', ...p }) => <input className={`${base} min-h-[40px] ${className}`} {...p} />;
export function Textarea({ className = '', autoGrow = true, ...p }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!autoGrow || !ref.current) return;
    ref.current.style.height = 'auto';
    ref.current.style.height = ref.current.scrollHeight + 2 + 'px';
  }, [p.value, autoGrow]);
  return <textarea ref={ref} rows={2} className={`${base} resize-y leading-relaxed ${className}`} {...p} />;
}
export const Select = ({ className = '', children, ...p }) => <select className={`${base} min-h-[40px] ${className}`} {...p}>{children}</select>;

export function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 min-h-[36px]">
      <span className={`relative w-10 h-6 rounded-full transition ${checked ? 'bg-ok' : 'bg-line'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      {label && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}

export function Modal({ title, onClose, children, width = 560 }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/40 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card w-full p-5 max-h-[90vh] overflow-y-auto" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg">{title}</h2>
          <IconBtn title="Yopish" onClick={onClose}><Close fontSize="small" /></IconBtn>
        </div>
        {children}
      </div>
    </div>
  );
}

export const Card = ({ title, actions, children, className = '' }) => (
  <section className={`card p-5 ${className}`}>
    {(title || actions) && <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">{title && <h2 className="text-[17px]">{title}</h2>}{actions}</div>}
    {children}
  </section>
);

export const Empty = ({ children }) => <div className="text-center text-mute py-8 text-sm">{children}</div>;
export const Spinner = () => <div className="grid place-items-center py-16"><span className="w-8 h-8 rounded-full border-[3px] border-line border-t-blue animate-spin" /></div>;

// Ro'yxat elementi boshqaruvi: yuqoriga/pastga/nusxa/o'chirish
export function RowTools({ i, n, onMove, onCopy, onDelete }) {
  return (
    <div className="flex items-center gap-0.5 shrink-0">
      <IconBtn title="Yuqoriga" disabled={i === 0} onClick={() => onMove(i, i - 1)}><ArrowUpward sx={{ fontSize: 18 }} /></IconBtn>
      <IconBtn title="Pastga" disabled={i === n - 1} onClick={() => onMove(i, i + 1)}><ArrowDownward sx={{ fontSize: 18 }} /></IconBtn>
      {onCopy && <IconBtn title="Nusxa olish" onClick={() => onCopy(i)}><ContentCopy sx={{ fontSize: 17 }} /></IconBtn>}
      <IconBtn title="O'chirish" className="hover:!text-bad" onClick={() => onDelete(i)}><DeleteOutline sx={{ fontSize: 19 }} /></IconBtn>
    </div>
  );
}
export const Grip = () => <DragIndicator className="text-mute cursor-grab active:cursor-grabbing" sx={{ fontSize: 20 }} />;

// Massiv yordamchilari
export const move = (list, from, to) => { if (to < 0 || to >= list.length) return list; const a = list.slice(); const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; };
export const removeAt = (list, i) => list.filter((_, k) => k !== i);
export const setAt = (list, i, v) => list.map((x, k) => (k === i ? v : x));
export const insertAt = (list, i, v) => { const a = list.slice(); a.splice(i, 0, v); return a; };

// Sudrab tartiblash (HTML5 drag & drop) uchun hook
export function useDragSort(list, onChange) {
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const props = (i) => ({
    draggable: true,
    onDragStart: (e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; },
    onDragOver: (e) => { e.preventDefault(); if (over !== i) setOver(i); },
    onDragLeave: () => setOver((o) => (o === i ? null : o)),
    onDrop: (e) => { e.preventDefault(); if (drag != null && drag !== i) onChange(move(list, drag, i)); setDrag(null); setOver(null); },
    onDragEnd: () => { setDrag(null); setOver(null); },
    'data-drag': drag === i ? 'self' : over === i ? 'over' : undefined,
  });
  return props;
}

// Saqlanmagan o'zgarishlar: sahifadan chiqishda ogohlantirish + Ctrl/Cmd+S
export function useEditorGuards(dirty, onSave) {
  useEffect(() => {
    const before = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); onSave(); } };
    window.addEventListener('beforeunload', before);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('beforeunload', before); window.removeEventListener('keydown', key); };
  }, [dirty, onSave]);
}

// Sticky saqlash paneli
export function SaveBar({ dirty, saving, onSave, onReset, extra }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 lg:-mx-8 mt-6 px-4 lg:px-8 py-3 bg-card/95 backdrop-blur border-t border-line flex items-center gap-3 flex-wrap">
      <span className={`text-sm font-semibold ${dirty ? 'text-warn' : 'text-mute'}`}>{dirty ? '● Saqlanmagan o\'zgarishlar bor' : 'Barcha o\'zgarishlar saqlangan'}</span>
      <span className="flex-1" />
      {extra}
      {dirty && onReset && <Btn variant="plain" onClick={onReset}>Bekor qilish</Btn>}
      <Btn onClick={onSave} disabled={!dirty || saving}>{saving ? 'Saqlanmoqda…' : 'Saqlash'} <kbd className="hidden sm:inline text-[11px] opacity-70 font-normal ml-1">Ctrl+S</kbd></Btn>
    </div>
  );
}
