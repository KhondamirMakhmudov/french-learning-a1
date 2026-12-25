import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import { searchIndex, withSite } from '@/lib/data';
import { plain } from '@/lib/utils';
import { Play, PageHead } from '@/components/ui';

export async function getStaticProps() {
  return withSite({ index: await searchIndex() });
}

// Topilgan qismni sariq bilan belgilash (accentsiz solishtiriladi)
function Hl({ text, q }) {
  const p = plain(text), i = q ? p.indexOf(q) : -1;
  if (i < 0 || p.length !== text.length) return text;
  return <>{text.slice(0, i)}<mark className="bg-warnbg text-inherit rounded px-0.5">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export default function Search({ index }) {
  const router = useRouter();
  const [val, setVal] = useState('');
  useEffect(() => { if (router.isReady) setVal(String(router.query.q || '')); }, [router.isReady, router.query.q]);
  const q = plain(val);
  const res = useMemo(() => {
    if (q.length < 2) return null;
    return {
      ls: index.lessons.filter((l) => l.idx.includes(q)).slice(0, 20),
      vs: index.verbs.filter((v) => plain(v.v).includes(q) || plain(v.uz).includes(q)).slice(0, 6),
      ws: index.words.filter((w) => plain(w.fr).includes(q) || plain(w.uz).includes(q)).slice(0, 30),
    };
  }, [q, index]);
  const onChange = (v) => { setVal(v); router.replace({ pathname: '/search/', query: v ? { q: v } : {} }, undefined, { shallow: true }); };

  return (
    <div>
      <PageHead eyebrow="Recherche" title="Qidirish" lead="Dars mavzusi, grammatika atamasi yoki so'z (fransuzcha yoki o'zbekcha) bo'yicha qidiring." />
      <label className="card flex items-center gap-2 px-3 mb-[18px] text-mute">
        <SearchOutlined />
        <input autoFocus type="search" value={val} onChange={(e) => onChange(e.target.value)} placeholder="Masalan: avoir, son sa ses, yosh, kitob" aria-label="Qidirish"
          className="bg-transparent outline-none min-h-[48px] w-full text-ink" />
      </label>
      {!res && <p className="text-mute">Kamida 2 ta harf yozing.</p>}
      {res && (
        <div>
          {res.ls.length > 0 && <h3 className="text-lg mt-4 mb-2.5">Darslar ({res.ls.length})</h3>}
          {res.ls.map((l) => (
            <Link key={l.id} href={`/lessons/${l.id}/`} className="card grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 items-center px-4 py-3 mb-2">
              <span><b className="font-semibold">{l.id}. <Hl text={l.s} q={q} /></b><small className="block text-mute text-[13px]">{l.t}</small></span><ArrowForward fontSize="small" />
            </Link>
          ))}
          {res.vs.length > 0 && <h3 className="text-lg mt-4 mb-2.5">Fe'llar ({res.vs.length})</h3>}
          {res.vs.map((v) => (
            <Link key={v.v} href={`/verbs/?v=${encodeURIComponent(v.v)}`} className="card grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 items-center px-4 py-3 mb-2">
              <span><b className="font-semibold"><Hl text={v.v} q={q} /></b><small className="block text-mute text-[13px]">{v.uz} · tuslanish jadvali</small></span><ArrowForward fontSize="small" />
            </Link>
          ))}
          {res.ws.length > 0 && <h3 className="text-lg mt-4 mb-2.5">So'zlar ({res.ws.length})</h3>}
          {res.ws.map((w) => (
            <div key={w.k} className="card grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 items-center px-4 py-3 mb-2">
              <span>
                <b className="font-semibold"><Hl text={w.fr} q={q} /></b> <span className="text-red italic text-sm">{w.pr}</span>
                <small className="block text-mute text-[13px]"><Hl text={w.uz} q={q} /> · <Link className="text-blue" href={`/lessons/${w.lid}/`}>{w.lid}-dars</Link></small>
              </span>
              <Play text={w.fr} />
            </div>
          ))}
          {!res.ls.length && !res.vs.length && !res.ws.length && <p className="text-mute">Hech narsa topilmadi.</p>}
        </div>
      )}
    </div>
  );
}
