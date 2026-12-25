import { useRouter } from 'next/router';
import Link from 'next/link';
import AddRounded from '@mui/icons-material/AddRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery } from '@/lib/query';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Card, Empty, Spinner } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage;

const Stat = ({ label, value, sub, tone = 'text-ink' }) => (
  <div className="card p-4">
    <div className="text-mute text-[13px] font-semibold">{label}</div>
    <div className={`font-head font-bold text-[30px] leading-tight mt-1 ${tone}`}>{value ?? '—'}</div>
    {sub && <div className="text-mute text-xs mt-0.5">{sub}</div>}
  </div>
);

// 30 kunlik javoblar grafigi (oddiy SVG ustunlar)
function DayChart({ rows }) {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - (29 - i) * 864e5);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const r = rows.find((x) => x.day === k);
    return { k, n: r?.n || 0, ok: r?.ok || 0, label: d.getDate() };
  });
  const max = Math.max(5, ...days.map((d) => d.n));
  return (
    <div>
      <div className="flex items-end gap-[3px] h-40" role="img" aria-label="So'nggi 30 kundagi javoblar soni">
        {days.map((d) => (
          <div key={d.k} className="flex-1 h-full flex flex-col justify-end group relative" title={`${d.k}: ${d.n} ta javob, ${d.ok} to'g'ri`}>
            <div className="bg-bluef/25 rounded-t-sm" style={{ height: `${((d.n - d.ok) / max) * 100}%` }} />
            <div className="bg-bluef rounded-b-sm" style={{ height: `${(d.ok / max) * 100}%`, borderRadius: d.n === d.ok ? '2px 2px 0 0' : undefined }} />
          </div>
        ))}
      </div>
      <div className="flex gap-[3px] mt-1 text-[10px] text-mute">{days.map((d, i) => <span key={d.k} className="flex-1 text-center">{i % 5 === 4 ? d.label : ''}</span>)}</div>
      <div className="flex gap-4 text-xs text-mute mt-2"><span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-bluef" />to'g'ri</span><span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-bluef/25" />xato</span></div>
    </div>
  );
}

const pct = (r) => Math.round((r.ok / r.n) * 100);

export default function Dashboard() {
  const { query } = useRouter();
  const { data, isLoading } = useGetQuery({ key: ['stats'], url: '/api/admin/stats', refetchInterval: 60000 });
  if (isLoading || !data) return <Spinner />;
  const { visitors, attempts, perDay, hardLessons, hardExercises, content } = data;
  return (
    <div>
      <AdminHead title="Boshqaruv paneli" sub="Sayt statistikasi va tezkor amallar. Ma'lumotlar anonim yig'iladi.">
        <Link href="/admin/lessons?new=1" className="inline-flex items-center gap-1.5 rounded-xl font-semibold bg-bluef text-white min-h-[40px] px-4"><AddRounded fontSize="small" />Yangi dars</Link>
      </AdminHead>
      {query.denied && <div className="fb-warn !mt-0 mb-5">Bu bo'lim faqat admin uchun. Sizning rolingiz: muharrir.</div>}

      <div className="grid gap-3 mb-5 grid-cols-2 md:grid-cols-4">
        <Stat label="Bugun" value={visitors.day} sub="faol foydalanuvchi" tone="text-blue" />
        <Stat label="7 kun" value={visitors.week} sub="faol foydalanuvchi" />
        <Stat label="7 kunda javoblar" value={attempts.week} sub={attempts.accuracy != null ? `${attempts.accuracy}% to'g'ri` : 'hali javob yo\'q'} />
        <Stat label="Jami foydalanuvchi" value={visitors.all} sub={`30 kunda: ${visitors.month}`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] mb-5">
        <Card title="So'nggi 30 kun: javoblar"><DayChart rows={perDay} /></Card>
        <Card title="Kontent">
          <dl className="grid grid-cols-2 gap-y-3 text-[15px]">
            <dt className="text-mute">Darslar</dt><dd className="font-semibold text-right">{content.lessons}{content.hidden ? <span className="text-mute font-normal"> ({content.hidden} yashirin)</span> : ''}</dd>
            <dt className="text-mute">Mashqlar</dt><dd className="font-semibold text-right">{content.exercises}</dd>
            <dt className="text-mute">Qismlar</dt><dd className="font-semibold text-right">{content.parts}</dd>
            <dt className="text-mute">Matnlar</dt><dd className="font-semibold text-right">{content.texts}</dd>
            <dt className="text-mute">Fe'llar</dt><dd className="font-semibold text-right">{content.verbs}</dd>
          </dl>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Eng qiyin darslar">
          {!hardLessons.length ? <Empty>Kamida 5 ta javob yig'ilgach shu yerda chiqadi.</Empty> : (
            <ul className="divide-y divide-line">
              {hardLessons.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/lessons/${r.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 items-center hover:text-blue">
                    <span className="truncate"><b>{r.id}.</b> {r.topic}</span>
                    <span className={`text-sm font-bold ${pct(r) < 50 ? 'text-bad' : pct(r) < 75 ? 'text-warn' : 'text-ok'}`}>{pct(r)}% · {r.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Eng ko'p xato qilinadigan mashqlar">
          {!hardExercises.length ? <Empty>Kamida 3 ta javob yig'ilgach shu yerda chiqadi.</Empty> : (
            <ul className="divide-y divide-line">
              {hardExercises.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/lessons/${r.lid}?tab=x`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 items-center hover:text-blue">
                    <span className="min-w-0"><span className="block truncate">{r.q.replace(/\*\*/g, '')}</span><span className="block text-xs text-mute truncate">{r.lid}-dars · {r.topic}</span></span>
                    <span className={`text-sm font-bold ${pct(r) < 50 ? 'text-bad' : 'text-warn'}`}>{pct(r)}% · {r.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
