// Admin uchun provayderlar alohida bo'lakda: ochiq sayt bu kodni yuklamaydi
import Head from 'next/head';
import { useState } from 'react';
import { SessionProvider } from 'next-auth/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AdminLayout from './AdminLayout';

export default function AdminShell({ session, me, bare, children }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } }));
  return (
    <SessionProvider session={session}>
      <QueryClientProvider client={queryClient}>
        <Head><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Admin — Fransuz daftari</title><meta name="robots" content="noindex" /></Head>
        {bare ? children : <AdminLayout me={me}>{children}</AdminLayout>}
      </QueryClientProvider>
    </SessionProvider>
  );
}
