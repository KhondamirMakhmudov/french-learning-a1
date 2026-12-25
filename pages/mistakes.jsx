import { useEffect, useState } from 'react';
import { allExercises, withSite } from '@/lib/data';
import { useStore } from '@/lib/store';
import { ExerciseList, PageHead } from '@/components/ui';
import { gated } from '@/lib/gate';

async function load() {
  return withSite({ items: await allExercises() });
}
export const getServerSideProps = (ctx) => gated(ctx, load);

export default function Mistakes({ items }) {
  const { st, ready, isWrong } = useStore();
  // Ro'yxatni sahifa ochilganda bir marta olamiz: to'g'ri javob berilgan mashq darhol yo'qolib qolmasin
  const [list, setList] = useState(null);
  useEffect(() => { if (ready && !list) setList(items.filter((it) => isWrong(it.id))); }, [ready]); // eslint-disable-line
  return (
    <div>
      <PageHead eyebrow="Corrections" title="Xatolar" lead="Avval noto'g'ri javob bergan mashqlaringiz. To'g'ri javob bersangiz, ro'yxatdan o'chadi." />
      {list && <ExerciseList items={list} showSrc empty="Xato yo'q. Bravo !" />}
    </div>
  );
}
