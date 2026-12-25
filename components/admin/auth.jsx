// Kirish va sozlash sahifalari uchun umumiy elementlar
import { useState } from 'react';
import Visibility from '@mui/icons-material/VisibilityOutlined';
import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined';

export function AuthCard({ title, sub, children }) {
  return (
    <div className="min-h-screen grid place-items-center p-4 bg-paper">
      <div className="card paper w-full max-w-[420px] !p-8 !pl-12">
        <span className="eyebrow">Fransuz daftari</span>
        <h1 className="text-[28px] mb-2">{title}</h1>
        <p className="text-mute mb-6">{sub}</p>
        {children}
      </div>
    </div>
  );
}

export function PasswordInput({ value, onChange, ...p }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} className="inp !basis-auto w-full !pr-11" {...p} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Parolni yashirish' : "Parolni ko'rsatish"} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-lg text-mute hover:bg-soft">
        {show ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
      </button>
    </div>
  );
}

