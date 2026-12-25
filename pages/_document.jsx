import { Html, Head, Main, NextScript } from 'next/document';

// Sahifa ochilishidan oldin rejimni (yorug'/qorong'i) qo'yamiz, shunda ekran "miltillamaydi"
const themeScript = `try{var t=localStorage.getItem('fga-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');if(localStorage.getItem('fga-acct'))document.documentElement.classList.add('acct')}catch(e){}`;

export default function Document() {
  return (
    <Html lang="uz">
      <Head>
        <meta name="description" content="Fransuz tili A1 grammatikasi: o'zbekcha qoidalar, ovozli lug'at, mashqlar, kartochkalar va fe'l trenajyori." />
        <meta name="theme-color" content="#2747d4" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
