// Kirmagan mehmon uchun bosh sahifa: sayt nima ekani, nima beradi va qanday boshlanadi
import Link from 'next/link';
import { useState } from 'react';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Check from '@mui/icons-material/CheckRounded';
import TranslateOutlined from '@mui/icons-material/TranslateOutlined';
import VolumeUpOutlined from '@mui/icons-material/VolumeUpOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import StyleOutlined from '@mui/icons-material/StyleOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DevicesOutlined from '@mui/icons-material/DevicesOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { Play } from './ui';
import { norm } from '@/lib/utils';

// Hero'dagi jonli namuna: haqiqiy mashq kabi tekshiriladi
function Demo() {
  const [v, setV] = useState('');
  const [res, setRes] = useState(null);
  const check = (e) => { e.preventDefault(); setRes(norm(v) === 'suis'); };
  return (
    <div className="card paper !pl-12 p-6 w-full max-w-[400px] rotate-[-1.2deg] shadow-[0_18px_50px_-20px_rgba(20,30,80,.35)]">
      <span className="eyebrow !text-[19px]">Sinab ko'ring</span>
      <div className="flex items-center gap-3 mb-1">
        <Play text="Je suis étudiant." size={36} label="Gapni tinglash" />
        <p className="text-[19px] font-semibold">Je ___ étudiant. <span className="text-mute font-normal text-[15px]">(être)</span></p>
      </div>
      <p className="text-mute text-sm mb-3">«Men talabaman»: bo'sh joyga to'g'ri shaklni yozing.</p>
      <form onSubmit={check} className="flex gap-2">
        <input value={v} onChange={(e) => { setV(e.target.value); setRes(null); }} className="inp !basis-auto min-w-0" placeholder="javob…" aria-label="Javob" autoCapitalize="none" spellCheck={false} />
        <button className="btn !px-4">Tekshirish</button>
      </form>
      {res === true && <div className="fb-ok">To'g'ri! <b>Je suis</b>: «men …man». être fe'lining birinchi shaxs shakli.</div>}
      {res === false && <div className="fb-bad">Yana urinib ko'ring. Maslahat: <i>je s…</i></div>}
    </div>
  );
}

const FEATURES = [
  [TranslateOutlined, "Qoidalar o'zbek tilida", "Har bir mavzu sodda tilda, misollar va jadvallar bilan tushuntirilgan."],
  [VolumeUpOutlined, 'Har bir so\'z ovozli', "So'zlar va gaplarni bir bosishda fransuzcha talaffuzda eshitasiz."],
  [FactCheckOutlined, 'Mashqlar darhol tekshiriladi', "Javob yozasiz va xato bo'lsa, to'g'risini va sababini ko'rasiz."],
  [StyleOutlined, 'Kartochkalar', "Yangi so'zlarni takrorlash usulida, unutayotgan paytingizda qayta ko'rasiz."],
  [EditOutlined, "Fe'l trenajyori", "Asosiy fe'llarni 5 zamonda tuslashni mashq qilasiz."],
  [DevicesOutlined, 'Har qurilmada davom eting', "Ishda kompyuterda boshlang, uyda telefonda davom ettiring: progress saqlanadi."],
];

export default function Landing({ lessons, parts, vocabCount, verbCount, site }) {
  const S = site.settings;
  const free = Math.max(0, Number(S.freeLessons) || 0);
  const exCount = lessons.reduce((a, l) => a + l.ids.length, 0);
  const first = lessons[0];
  const stats = [[lessons.length, 'dars'], [parts.length, 'qism'], [exCount, 'mashq'], [vocabCount, "so'z"], [verbCount, "fe'l"]];
  return (
    <div className="pb-6">
      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center pt-4 lg:pt-10 pb-12">
        <div>
          <span className="eyebrow">{S.heroEyebrow}</span>
          <h1 className="text-[clamp(32px,5.4vw,54px)] leading-[1.08] mb-4">Fransuz tilini <span className="text-blue">o'zbek tilida</span> noldan A1 gacha</h1>
          <p className="text-mute text-[clamp(16px,1.6vw,19px)] max-w-[52ch] mb-7">{S.tagline}. Qoidani o'qing, ovozini eshiting va darhol mashq qiling.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/kirish/?tab=register" className="btn min-h-[52px] !px-6 text-[17px]">Bepul ro'yxatdan o'tish <ArrowForward fontSize="small" /></Link>
            {free > 0 && first && <Link href={`/lessons/${first.id}/`} className="btn-ghost min-h-[52px] !px-6 text-[17px]">Birinchi darsni ochish</Link>}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 mt-6 text-sm text-mute">
            {['Bepul', "Ro'yxatdan o'tish 30 soniya", free > 0 ? `${free} ta dars kirmasdan ochiq` : 'Telefon va kompyuterda'].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check sx={{ fontSize: 18 }} className="text-ok" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="grid place-items-center"><Demo /></div>
      </section>

      {/* Raqamlar */}
      <section className="card grid grid-cols-3 sm:grid-cols-5 divide-x divide-line mb-16 overflow-hidden">
        {stats.map(([n, t]) => (
          <div key={t} className="py-5 text-center">
            <div className="font-head font-bold text-[clamp(22px,3vw,32px)] text-blue leading-none">{n}</div>
            <div className="text-mute text-sm mt-1.5">{t}</div>
          </div>
        ))}
      </section>

      {/* Imkoniyatlar */}
      <section className="mb-16">
        <span className="eyebrow">Nima uchun qulay</span>
        <h2 className="text-[clamp(24px,3vw,32px)] mb-6">O'qish, eshitish va mashq bitta joyda</h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([Icon, t, d]) => (
            <div key={t} className="card p-5">
              <span className="w-11 h-11 rounded-xl grid place-items-center bg-soft text-blue mb-3"><Icon /></span>
              <h3 className="text-[18px] mb-1">{t}</h3>
              <p className="text-mute text-[15px]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Qanday boshlash */}
      <section className="mb-16">
        <span className="eyebrow">Uch qadam</span>
        <h2 className="text-[clamp(24px,3vw,32px)] mb-6">Qanday boshlanadi</h2>
        <ol className="grid gap-3.5 md:grid-cols-3">
          {[
            ["Ro'yxatdan o'ting", 'Ism, login va parol: boshqa hech narsa kerak emas.'],
            ['Darsni o\'qing', "Qoida, so'zlar va misollarni ovozi bilan o'rganing."],
            ['Mashq qiling', 'Har kuni bir oz: kunlik maqsad va ketma-ket kunlar sizni ushlab turadi.'],
          ].map(([t, d], i) => (
            <li key={t} className="card paper !pl-12 p-5 relative">
              <span className="font-hand font-bold text-[40px] text-red leading-none absolute left-3 top-3">{i + 1}</span>
              <h3 className="text-[18px] mb-1">{t}</h3>
              <p className="text-mute text-[15px]">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Dastur */}
      <section className="mb-16">
        <span className="eyebrow">Dastur</span>
        <h2 className="text-[clamp(24px,3vw,32px)] mb-2">{parts.length} qism, {lessons.length} dars</h2>
        <p className="text-mute mb-6">Eng oddiy gaplardan boshlab, A1 darajasidagi barcha asosiy grammatikagacha.</p>
        <div className="card px-5 py-1">
          {parts.map((p) => {
            const ls = lessons.filter((l) => l.part === p.n);
            return (
              <details key={p.n} className="group border-b border-line last:border-0">
                <summary className="flex items-center gap-3 py-3.5 cursor-pointer list-none">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-soft text-blue grid place-items-center font-bold text-sm">{p.n}</span>
                  <b className="flex-1">{p.t}</b>
                  <span className="text-mute text-sm">{ls.length} dars</span>
                </summary>
                <ul className="pb-3 pl-11 grid gap-1.5">
                  {ls.map((l) => {
                    const open = lessons.indexOf(l) < free;
                    return (
                      <li key={l.id} className="flex items-center gap-2 text-[15px]">
                        {open ? <Link href={`/lessons/${l.id}/`} className="text-blue font-semibold hover:underline">{l.id}. {l.s}</Link> : <span className="text-mute">{l.id}. {l.s}</span>}
                        {open ? <span className="text-xs font-semibold text-ok bg-okbg rounded-full px-2 py-0.5">ochiq</span> : <LockOutlined sx={{ fontSize: 15 }} className="text-mute" />}
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      </section>

      {/* Yakuniy chaqiriq */}
      <section className="card paper !pl-12 p-8 text-center">
        <span className="eyebrow">Commençons !</span>
        <h2 className="text-[clamp(24px,3vw,32px)] mb-2">Bugun birinchi darsdan boshlang</h2>
        <p className="text-mute mb-6">Progressingiz akkauntda saqlanadi va istalgan qurilmada davom etadi.</p>
        <Link href="/kirish/?tab=register" className="btn min-h-[52px] !px-7 text-[17px]">Bepul ro'yxatdan o'tish <ArrowForward fontSize="small" /></Link>
      </section>
      {S.footerNote && <p className="text-mute text-[13px] mt-10 border-t border-line pt-3">{S.footerNote}</p>}
    </div>
  );
}
