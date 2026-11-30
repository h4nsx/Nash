import { Html, Head, Main, NextScript } from 'next/document';

const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'https://nash-api.fly.dev/api/v1').replace(/\/api\/v1\/?$/, '');

export default function Document() {
  return (
    <Html lang="vi">
      <Head>
        <meta name="description" content="NASH - Nền tảng kết nối chuyên gia và doanh nghiệp." />
        <link rel="preconnect" href={apiOrigin} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={apiOrigin} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
