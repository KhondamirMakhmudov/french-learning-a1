import { useRouter } from 'next/router';
import { useState } from 'react';
import { getServerSession } from 'next-auth/next';
import { signIn, getProviders } from 'next-auth/react';
import GitHub from '@mui/icons-material/GitHub';
import { authOptions } from '@/lib/auth';

export async function getServerSideProps(ctx) {
  const s = await getServerSession(ctx.req, ctx.res, authOptions);
  if (s?.user?.isAdmin) return { redirect: { destination: '/admin', permanent: false } };
  const providers = await getProviders();
  return { props: { providers: Object.values(providers || {}).map((p) => ({ id: p.id, name: p.name })) } };
}

const ERR = {
  AccessDenied: "Bu GitHub akkauntga admin panelga kirish ruxsati berilmagan.",
  CredentialsSignin: "Parol noto'g'ri.",
  default: 'Kirishda xatolik yuz berdi. Qayta urinib ko\'ring.',
};

export default function Login({ providers }) {
  const { query } = useRouter();
  const [pw, setPw] = useState('');
  const hasGitHub = providers.some((p) => p.id === 'github');
  const hasDev = providers.some((p) => p.id === 'dev');
  return (
    <div className="min-h-screen grid place-items-center p-4 bg-paper">
      <div className="card paper w-full max-w-[420px] !p-8 !pl-12">
        <span className="eyebrow">Fransuz daftari</span>
        <h1 className="text-[28px] mb-2">Admin panel</h1>
        <p className="text-mute mb-6">Darslar, matnlar va sayt sozlamalarini boshqarish uchun kiring.</p>
        {query.error && <div className="fb-bad mb-4">{ERR[query.error] || ERR.default}</div>}
        {hasGitHub && (
          <button onClick={() => signIn('github', { callbackUrl: '/admin' })} className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] rounded-xl bg-[#24292f] text-white font-semibold hover:brightness-125">
            <GitHub fontSize="small" /> GitHub bilan kirish
          </button>
        )}
        {hasDev && (
          <form onSubmit={(e) => { e.preventDefault(); signIn('dev', { password: pw, callbackUrl: '/admin' }); }} className="mt-4 grid gap-2">
            <span className="text-xs text-mute">Lokal ishlab chiqish rejimi</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Dev parol" aria-label="Dev parol" className="inp !basis-auto" />
            <button className="btn">Parol bilan kirish</button>
          </form>
        )}
        {!hasGitHub && !hasDev && <div className="fb-warn">Kirish usuli sozlanmagan. <code>.env</code> faylida GITHUB_ID va GITHUB_SECRET ni to'ldiring.</div>}
      </div>
    </div>
  );
}
