import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQueryClient } from '@tanstack/react-query';
import AddRounded from '@mui/icons-material/AddRounded';
import DeleteOutline from '@mui/icons-material/DeleteOutlineRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Btn, Empty, Grip, IconBtn, Spinner, useDragSort, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage;

export default function AdminTexts() {
  const router = useRouter();
  const { toast, ask } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['texts'], url: '/api/admin/texts' });
  const mut = usePostQuery({ invalidate: [['texts']] });
  const qc = useQueryClient();
  const reorder = async (list) => {
    // Tartibni har bir matnga yozamiz
    for (const [order, t] of list.entries()) {
      if (t.order === order) continue;
      const full = await fetch(`/api/admin/texts/${t.id}`).then((r) => r.json());
      await fetch(`/api/admin/texts/${t.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...full, order }) });
    }
    await fetch('/api/admin/texts');
    qc.invalidateQueries({ queryKey: ['texts'] });
    toast('Tartib saqlandi');
  };
  const drag = useDragSort(data || [], reorder);
  if (isLoading || !data) return <Spinner />;
  const create = () => mut.mutate({ url: '/api/admin/texts', body: { title: 'Yangi matn' } }, { onSuccess: (t) => router.push(`/admin/texts/${t.id}`) });
  const remove = async (t) => {
    if (!(await ask({ title: "Matnni o'chirish", text: `«${t.title}» va uning savollari o'chiriladi.`, danger: true, ok: "O'chirish" }))) return;
    mut.mutate({ url: `/api/admin/texts/${t.id}`, method: 'DELETE' }, { onSuccess: () => toast("O'chirildi") });
  };
  return (
    <div>
      <AdminHead title="Matnlar" sub="«Matn tinglash» bo'limidagi matnlar: gapma-gap ovoz, tarjima va savollar.">
        <Btn onClick={create}><AddRounded fontSize="small" />Yangi matn</Btn>
      </AdminHead>
      <div className="card overflow-hidden">
        {!data.length && <Empty>Hozircha matn yo'q.</Empty>}
        {data.map((t, i) => (
          <div key={t.id} {...drag(i)} className="grid grid-cols-[20px_minmax(0,1fr)_auto] gap-3 items-center px-4 py-3 border-b border-line last:border-0 bg-card hover:bg-soft/60">
            <Grip />
            <Link href={`/admin/texts/${t.id}`} className="min-w-0">
              <span className="block font-semibold truncate hover:text-blue">{t.title}</span>
              <span className="block text-xs text-mute">{t.nParts} qism · {t.nQ} savol{!t.published && ' · yashirin'}</span>
            </Link>
            <IconBtn title="O'chirish" className="hover:!text-bad" onClick={() => remove(t)}><DeleteOutline fontSize="small" /></IconBtn>
          </div>
        ))}
      </div>
    </div>
  );
}
