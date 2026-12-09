import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export function PageTransitionLoader() {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    const handleStart = (url: string) => {
      if (url === router.asPath) return;
      setIsNavigating(true);
    };

    const handleDone = () => {
      setIsNavigating(false);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleDone);
    router.events.on('routeChangeError', handleDone);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleDone);
      router.events.off('routeChangeError', handleDone);
    };
  }, [router]);

  if (!isNavigating) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-[2px] animate-in fade-in duration-150"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface px-7 py-6 shadow-lg">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-primary/20" />
          <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
          <span className="text-sm font-black tracking-tight text-primary">N</span>
        </div>
        <span className="text-xs font-semibold text-text-secondary">Đang tải trang...</span>
      </div>
    </div>
  );
}
