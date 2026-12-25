import Head from 'next/head';
import { useEffect } from 'react';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/caveat/700.css';
import '@/styles/globals.css';
import Layout from '@/components/Layout';
import { StoreProvider } from '@/lib/store';

export default function App({ Component, pageProps }) {
  // Offlayn ishlash uchun service worker (faqat production'da)
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <StoreProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>Fransuz daftari — A1 grammatika</title>
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </StoreProvider>
  );
}
