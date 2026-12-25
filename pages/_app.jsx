import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/caveat/700.css';
import '@/styles/globals.css';
import Layout from '@/components/Layout';
import { StoreProvider } from '@/lib/store';

const AdminShell = dynamic(() => import('@/components/admin/AdminShell'));

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const router = useRouter();
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);

  if (router.pathname.startsWith('/admin')) {
    return (
      <StoreProvider sync={false}>
        <AdminShell session={session} me={pageProps.me} bare={['/admin/login', '/admin/setup'].includes(router.pathname)}>
          <Component {...pageProps} />
        </AdminShell>
      </StoreProvider>
    );
  }

  const name = pageProps.site?.settings?.siteName || 'Fransuz daftari';
  return (
    <StoreProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>{`${name} — A1 grammatika`}</title>
      </Head>
      <Layout site={pageProps.site}>
        <Component {...pageProps} />
      </Layout>
    </StoreProvider>
  );
}
