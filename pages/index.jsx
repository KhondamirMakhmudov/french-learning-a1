import Link from 'next/link';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import StyleOutlined from '@mui/icons-material/StyleOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import HearingOutlined from '@mui/icons-material/HearingOutlined';
import TagOutlined from '@mui/icons-material/TagOutlined';
import { getParts, lessonMeta, vocab, verbs, withSite } from '@/lib/data';
import { useStore, useAccount } from '@/lib/store';
import Landing from '@/components/Landing';
import { Bar, Ring } from '@/components/ui';

export async function getStaticProps() {
  const [lessons, parts, words, vs] = await Promise.all([lessonMeta(), getParts(), vocab(), verbs()]);
  return withSite({ lessons, parts, vocabKeys: words.map((w) => w.k), verbCount: vs.length });
}

export default function Home({ lessons, parts, vocabKeys, verbCount, site }) {
  const S = site.settings;
  const { st, update, goal, todayCount, streak, isWrong } = useStore();
  const { account } = useAccount();
  // Kirmagan mehmon: tanishtiruv sahifasi (login talab qilinmasa, hamma uchun oddiy bosh sahifa)
  if (S.requireLogin && !account) return <Landing lessons={lessons} parts={parts} vocabCount={vocabKeys.length} verbCount={verbCount} site={site} />;
  const doneIn = (l) => l.ids.filter((id) => st.done[id]).length;
  const pct = (l) => (l.ids.length ? Math.round((doneIn(l) / l.ids.length) * 100) : 0);
  const last = lessons.find((l) => l.id === st.last?.v);
  const next = (last && pct(last) < 100 && last) || lessons.find((l) => pct(l) < 100) || lessons[0];
  const total = lessons.reduce((a, l) => a + l.ids.length, 0);
  const done = lessons.reduce((a, l) => a + doneIn(l), 0);
  const learned = vocabKeys.filter((k) => (st.cards[k] || {}).b >= 3).length;
  const due = vocabKeys.filter((k) => st.cards[k] && st.cards[k].b > 0 && st.cards[k].d <= Date.now()).length;
  const wrongN = Object.keys(st.wrong).filter(isWrong).length;

  const tiles = [
    ['/cards/', StyleOutlined, 'Kartochkalar', due ? `${due} ta so'zni takrorlash vaqti keldi` : "Yangi so'zlarni yodlash"],
    ['/verbs/', EditOutlined, "Fe'l trenajyori", `${verbCount} fe'l, 5 zamon`],
    ['/tests/', FactCheckOutlined, 'Nazorat testlari', 'Har bir qism uchun 20 savol'],
    ['/mistakes/', ErrorOutlineOutlined, 'Xatolar', wrongN ? `${wrongN} ta mashqni qayta ishlang` : "Hozircha xato yo'q"],
    ['/reading/', HearingOutlined, 'Matn tinglash', 'Matnlarni tinglash va savollar'],
    ['/numbers/', TagOutlined, 'Sonlar', '0 dan 10 000 gacha, ovoz bilan'],
  ];

  return (
    <div>
      <section className="card paper grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-5 items-center mb-[18px]">
        <div className="sm:order-none order-2">
          <span className="eyebrow">{S.heroEyebrow}</span>
          <h1 className="text-[clamp(26px,4vw,36px)] mb-2">{todayCount >= goal ? 'Bugungi maqsad bajarildi' : 'Bugun ham bir oz mashq qilamiz'}</h1>
          <p className="text-mute">{streak > 0 && <><b>{streak}</b> kun ketma-ket maqsadga yetdingiz. </>}Har bir to'g'ri javob, kartochka va fe'l mashqi maqsadga qo'shiladi.</p>
          <div className="flex flex-wrap gap-1.5 mt-3.5" role="group" aria-label="Kunlik maqsad">
            {(S.goalOptions || [10, 20, 30, 50]).map((n) => (
              <button key={n} className="chip" aria-pressed={goal === n} onClick={() => update((s) => { s.goal = { v: n, t: Date.now() }; })}>{n} ta</button>
            ))}
          </div>
        </div>
        <div className="justify-self-center order-1 sm:order-none"><Ring value={todayCount} goal={goal} /></div>
      </section>

      <div className="grid gap-3.5 mb-[18px] grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))]">
        {next && <div className="card p-5 flex flex-col gap-2.5">
          <small className="text-mute font-semibold text-[13px]">{pct(next) ? 'Davom ettirish' : 'Keyingi dars'} · {next.id}-dars · {pct(next)}%</small>
          <h3 className="text-[21px]">{next.s}</h3>
          <p className="text-mute text-[15px]">{next.d}</p>
          <Bar value={pct(next)} />
          <div><Link className="btn" href={`/lessons/${next.id}/`}>Darsni ochish <ArrowForward fontSize="small" /></Link></div>
        </div>}
        <div className="card p-5 flex flex-col gap-2.5">
          <small className="text-mute font-semibold text-[13px]">Umumiy natija</small>
          <h3 className="text-[21px]">{done} / {total} mashq</h3>
          <p className="text-mute text-[15px]">{lessons.filter((l) => pct(l) === 100).length} / {lessons.length} dars tugadi · {learned} so'z yodlangan</p>
          <Bar value={total ? (done / total) * 100 : 0} />
          <div><Link className="btn-ghost" href="/lessons/">Barcha darslar</Link></div>
        </div>
      </div>

      <h2 className="sec">Mashq qilish</h2>
      <div className="grid gap-3 mb-6 grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))]">
        {tiles.map(([href, Icon, t, s]) => (
          <Link key={href} href={href} className="card p-4 flex flex-col gap-1.5 min-h-[118px] hover:border-blue transition-colors">
            <span className="w-10 h-10 rounded-xl grid place-items-center bg-soft text-blue"><Icon fontSize="small" /></span>
            <b>{t}</b><span className="text-mute text-sm">{s}</span>
          </Link>
        ))}
      </div>

      <h2 className="sec">Qismlar bo'yicha</h2>
      <div className="card px-[18px] pt-1 pb-2">
        {parts.map((p) => {
          const ls = lessons.filter((l) => l.part === p.n);
          const n = ls.reduce((a, l) => a + l.ids.length, 0), d = ls.reduce((a, l) => a + doneIn(l), 0);
          const v = n ? (d / n) * 100 : 0;
          return (
            <Link key={p.n} href={`/lessons/?part=${p.n}`} className="grid grid-cols-[minmax(0,1fr)_120px_52px] gap-3 items-center py-2.5 border-b border-line last:border-0 text-[15px]">
              <span><b>{p.n}.</b> {p.t}</span><Bar value={v} /><span className="text-mute text-[13px] text-right">{Math.round(v)}%</span>
            </Link>
          );
        })}
      </div>
      {S.footerNote && <p className="text-mute text-[13px] mt-9 border-t border-line pt-3">{S.footerNote}</p>}
    </div>
  );
}
