import Link from 'next/link';
import { useEffect, useState } from 'react';
import { allExercises, withSite } from '@/lib/data';
import { useStore } from '@/lib/store';
import { shuffle } from '@/lib/utils';
import { ExerciseList, PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  return withSite({ items: await allExercises() });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

export default function Mix({ items }) {
  const { st, ready } = useStore();
  const [pick, setPick] = useState(null);
  const make = () => {
    const started = new Set(items.filter((it) => st.done[it.id]).map((it) => it.lid));
    const pool = started.size ? items.filter((it) => started.has(it.lid)) : items.slice(0, 25);
    setPick(shuffle(pool).slice(0, 12));
  };
  useEffect(() => { if (ready && !pick) make(); }, [ready]); // eslint-disable-line
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Link className="btn-ghost" href="/tests/">← Testlar</Link><span className="flex-1" />
        <button className="btn-ghost" onClick={make}>Yangi to'plam</button>
      </div>
      <PageHead eyebrow="Révision" title="Aralash takrorlash" lead="Siz boshlagan darslardan tasodifiy 12 ta mashq." />
      {pick && <ExerciseList key={pick.map((p) => p.id).join()} items={pick} showSrc />}
    </div>
  );
}
