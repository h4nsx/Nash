import { useEffect } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import Script from 'next/script';
import { useRouter } from 'next/router';
import '@/styles/globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AuthProvider } from '@/lib/auth/AuthContext';
import { PublicSettingsProvider, usePublicSettings } from '@/lib/PublicSettingsContext';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { apiClient } from '@/lib/api/client';

function AppShell({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const publicSettings = usePublicSettings();

  // Do not show Navbar/Footer on Auth, Admin, or Dashboard pages
  const isAuthPage = router.pathname.startsWith('/login') || router.pathname.startsWith('/register');
  const isAdminPage = router.pathname.startsWith('/admin');
  const isDashboardPage = router.pathname.startsWith('/dashboard');
  const hideLayout = isAuthPage || isAdminPage || isDashboardPage;

  useEffect(() => {
    if (isAdminPage) return;
    if (typeof window !== 'undefined' && sessionStorage.getItem('nash_geoip_tracked')) return;

    const sendAnalytics = () => {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('nash_geoip_tracked', '1');
      }
      apiClient('/analytics/track', {
        method: 'POST',
        body: JSON.stringify({ path: router.asPath, source: detectTrafficSource() }),
      }).catch(() => {});
    };

    const detectTrafficSource = (): string => {
      const params = new URLSearchParams(window.location.search);
      const utm = params.get('utm_source') || params.get('ref');
      if (utm) {
        const lower = utm.toLowerCase();
        if (lower.includes('zalo_desktop')) return 'Zalo Desktop';
        if (lower.includes('zalo_app')) return 'Zalo App';
        if (lower.includes('zalo')) return 'Zalo';
        if (lower.includes('fb') || lower.includes('facebook')) return 'Facebook';
        if (lower.includes('google')) return 'Google Search';
        return `Campaign: ${utm}`;
      }
      if (params.has('gclid')) return 'Google Search';
      if (params.has('fbclid')) return 'Facebook';

      const ua = navigator.userAgent || '';
      if (/Zalo/i.test(ua)) return 'Zalo App';
      if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook App';

      const ref = document.referrer;
      if (ref) {
        try {
          const host = new URL(ref).hostname.toLowerCase();
          if (host.includes('zalo.me')) return 'Zalo Web';
          if (host.includes('facebook.com') || host.includes('fb.com')) return 'Facebook';
          if (host.includes('google.')) return 'Google Search';
          if (host !== window.location.hostname.toLowerCase()) return `Redirect: ${host}`;
        } catch {
          return `Redirect: ${ref}`;
        }
      }

      return 'Direct';
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(sendAnalytics, { timeout: 2000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = setTimeout(sendAnalytics, 1500);
    return () => clearTimeout(timerId);
  }, [router.asPath, isAdminPage]);

  const faviconUrl = publicSettings['Branding:FaviconUrl'];
  const defaultTitle = publicSettings['Seo:SiteTitle'] || 'NASH - Nền tảng kết nối Freelancer & Doanh nghiệp';
  const defaultDesc = publicSettings['Seo:DefaultDescription'] || 'NASH - Verified Skills, Explainable Smart Match, Direct Handshake.';
  const rawGaId = publicSettings['Seo:GoogleAnalyticsId'];
  const gaId = rawGaId && /^G-[A-Z0-9]{6,16}$/.test(rawGaId.trim()) ? rawGaId.trim() : null;
  const gscCode = publicSettings['Seo:GoogleSiteVerification'];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nash.norva.id.vn';
  const canonicalPath = router.asPath.split('?')[0].split('#')[0];
  const canonicalUrl = `${siteUrl}${canonicalPath === '/' ? '' : canonicalPath}`;

  return (
    <AuthProvider>
      <Head>
        <title>{defaultTitle}</title>
        <meta name="description" content={defaultDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="NASH" />
        <meta property="og:locale" content="vi_VN" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={defaultTitle} />
        <meta property="og:description" content={defaultDesc} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={defaultTitle} />
        <meta name="twitter:description" content={defaultDesc} />
        {publicSettings['Seo:DefaultKeywords'] && (
          <meta name="keywords" content={publicSettings['Seo:DefaultKeywords']} />
        )}
        {publicSettings['Seo:OgImageUrl'] && (
          <>
            <meta property="og:image" content={publicSettings['Seo:OgImageUrl']} />
            <meta name="twitter:image" content={publicSettings['Seo:OgImageUrl']} />
          </>
        )}
        {gscCode && <meta name="google-site-verification" content={gscCode} />}
        {faviconUrl && <link rel="icon" href={faviconUrl} />}
      </Head>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      )}
      <div className="font-sans min-h-screen flex flex-col bg-background text-foreground antialiased">
        {!hideLayout && <Navbar />}
        <main className="flex-1 w-full">
          <Component {...pageProps} />
        </main>
        {!hideLayout && <Footer />}
      </div>
    </AuthProvider>
  );
}

export default function App(props: AppProps) {
  return (
    <PublicSettingsProvider>
      <ToastProvider>
        <AppShell {...props} />
      </ToastProvider>
    </PublicSettingsProvider>
  );
}
