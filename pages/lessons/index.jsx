import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ExpandMore from '@mui/icons-material/ExpandMoreRounded';
import { getParts, lessonMeta, withSite } from '@/lib/data';
import { useStore, useAccount } from '@/lib/store';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { Bar, PageHead } from '@/components/ui';

export async function getStaticProps() {
  const [lessons, parts] = await Promise.all([lessonMeta(), getParts()]);
  return withSite({ lessons, parts });
}

export default function Lessons({ lessons, parts, site }) {
  const { st } = useStore();
  const { account } = useAccount();
  const S = site.settings;
  const locked = (l) => S.requireLogin && account === null && lessons.indexOf(l) >= (Number(S.freeLessons) || 0);
  const router = useRouter();
  const pct = (l) => (l.ids.length ? Math.round((l.ids.filter((id) => st.done[id]).length / l.ids.length) * 100) : 0);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    if (!router.isReady) return;
    const q = Number(router.query.part);
    if (q) return setOpen(q);
    const last = lessons.find((l) => l.id === st.last?.v);
    const next = (last && pct(last) < 100 && last) || lessons.find((l) => pct(l) < 100) || lessons[0];
    if (next) setOpen(next.part);
  }, [router.isReady]); // eslint-disable-line

  return (
    <div>
      <PageHead eyebrow="Grammaire progressive · A1" title="Darslar" lead={`8 qism, ${lessons.length} dars. Qismni bosib, ichidagi darslarni oching.`} />
      {parts.map((p) => {
        const ls = lessons.filter((l) => l.part === p.n);
        const n = ls.reduce((a, l) => a + l.ids.length, 0);
        const v = n ? Math.round(ls.reduce((a, l) => a + l.ids.filter((id) => st.done[id]).length, 0) / n * 100) : 0;
        const fin = ls.filter((l) => pct(l) === 100).length;
        const isOpen = open === p.n;
        return (
          <section key={p.n} className="card mb-3 overflow-hidden">
            <button onClick={() => setOpen(isOpen ? -1 : p.n)} aria-expanded={isOpen}
              className="w-full grid grid-cols-[44px_minmax(0,1fr)_28px] gap-3.5 items-center text-left px-4 py-3.5 min-h-[72px]">
              <span className={`w-11 h-11 rounded-xl grid place-items-center font-hand font-bold text-[26px] ${v === 100 ? 'bg-ok text-white' : 'bg-soft text-blue'}`}>{p.n}</span>
              <span>
                <h3 className="text-[17px] mb-1.5">{p.t}</h3>
                <small className="block text-mute text-[13px] mb-1.5">{fin} / {ls.length} dars · {v}%</small>
                <Bar value={v} />
              </span>
              <ExpandMore className={`text-mute transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <div className="border-t border-line">
                {ls.map((l) => {
                  const c = pct(l);
                  return (
                    <Link key={l.id} href={`/lessons/${l.id}/`}
                      className="grid grid-cols-[36px_minmax(0,1fr)_46px] gap-3 items-center px-4 pl-5 py-2.5 border-b border-line last:border-0 hover:bg-soft">
                      <span className={`w-8 h-8 rounded-full border-2 grid place-items-center text-[13px] font-bold ${c === 100 ? 'bg-ok border-ok text-white' : c ? 'border-blue text-blue' : 'border-line text-mute'}`}>{c === 100 ? '✓' : l.id}</span>
                      <span><span className="block font-semibold leading-tight">{l.s}</span><span className="block text-mute text-[13px] italic leading-tight mt-0.5">{l.t}</span></span>
                      {locked(l) ? <span className="text-right text-mute" title="Kirish kerak"><LockOutlined sx={{ fontSize: 18 }} /></span>
                        : <span className={`text-[13px] font-bold text-right ${c === 100 ? 'text-ok' : 'text-mute'}`}>{c}%</span>}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
