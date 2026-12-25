import Link from 'next/link';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import ShuffleRounded from '@mui/icons-material/ShuffleRounded';
import { getParts, withSite } from '@/lib/data';
import { useStore } from '@/lib/store';
import { PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  return withSite({ parts: await getParts() });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

export default function Tests({ parts }) {
  const { st, isWrong } = useStore();
  const wrongN = Object.keys(st.wrong).filter(isWrong).length;
  return (
    <div>
      <PageHead eyebrow="Bilan" title="Nazorat testlari" lead="Har bir qism bo'yicha 20 ta savol. Javoblar oxirida tekshiriladi va qaysi darslarni takrorlash kerakligi ko'rsatiladi." />
      <div className="grid gap-2.5">
        {parts.map((p) => {
          const b = st.best[p.n];
          return (
            <div key={p.n} className="card grid grid-cols-[44px_minmax(0,1fr)_auto] gap-3.5 items-center px-4 py-3.5">
              <span className="w-11 h-11 rounded-xl bg-soft text-blue grid place-items-center font-hand font-bold text-[26px]">{p.n}</span>
              <span><b className="font-semibold">{p.t}</b><small className="block text-mute text-[13px]">{b ? `Eng yaxshi natija: ${b.s}%` : 'Hali topshirilmagan'}</small></span>
              <Link href={`/tests/${p.n}/`} className={b && b.s >= 80 ? 'btn-ghost' : 'btn'}>{b ? 'Qayta' : 'Boshlash'}</Link>
            </div>
          );
        })}
      </div>
      <h2 className="sec mt-6">Qo'shimcha takrorlash</h2>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))]">
        <Link href="/mistakes/" className="card p-4 flex flex-col gap-1.5 min-h-[118px] hover:border-blue">
          <span className="w-10 h-10 rounded-xl grid place-items-center bg-soft text-blue"><ErrorOutlineOutlined fontSize="small" /></span>
          <b>Xatolar</b><span className="text-mute text-sm">{wrongN ? `${wrongN} ta mashq` : "Xato yo'q"}</span>
        </Link>
        <Link href="/mix/" className="card p-4 flex flex-col gap-1.5 min-h-[118px] hover:border-blue">
          <span className="w-10 h-10 rounded-xl grid place-items-center bg-soft text-blue"><ShuffleRounded fontSize="small" /></span>
          <b>Aralash takrorlash</b><span className="text-mute text-sm">O'tilgan darslardan 12 ta savol</span>
        </Link>
      </div>
    </div>
  );
}
