import { useState, useEffect } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { apiGetCached } from '@/lib/api/client';
import { Pagination, paginateItems } from '@/components/ui/Pagination';

interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  category: string;
  thumbnailUrl: string;
  publishedAt?: string;
}

export const getStaticProps: GetStaticProps<{ initialArticles: ArticleSummary[] }> = async () => {
  try {
    const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
    const apiBase = serverOrigin
      ? `${serverOrigin}/api/v1`
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${apiBase}/cms/articles`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: ArticleSummary[] };
      if (json.success && json.data) {
        return { props: { initialArticles: json.data }, revalidate: 300 };
      }
    }
  } catch {
    // Fallback to empty array if API is unreachable during build
  }
  return { props: { initialArticles: [] }, revalidate: 60 };
};

export default function NewsListPage({ initialArticles }: { initialArticles: ArticleSummary[] }) {
  const [articles, setArticles] = useState<ArticleSummary[]>(initialArticles);
  const [page, setPage] = useState(1);
  const pageSize = 9;

  useEffect(() => {
    if (initialArticles.length > 0) return;
    apiGetCached<ArticleSummary[]>('/cms/articles', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (res.success && res.data) setArticles(res.data);
      })
      .catch(() => {});
  }, [initialArticles.length]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <Head>
        <title>Tin tức & Marketing | NASH</title>
      </Head>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tin tức & Cẩm nang</h1>
        <p className="mt-2 text-sm text-text-secondary">Cập nhật mới nhất từ nền tảng NASH.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginateItems(articles, page, pageSize).map((a) => (
          <Link key={a.id} href={`/news/${a.slug}`} className="group rounded-xl border border-border bg-surface overflow-hidden hover:border-primary transition-all">
            {a.thumbnailUrl && (
              <div className="relative h-44 w-full">
                <Image
                  src={a.thumbnailUrl}
                  alt={a.title}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
            )}
            <div className="p-4 space-y-2">
              <span className="inline-block rounded bg-primary-soft px-2 py-0.5 text-2xs font-semibold text-primary">{a.category}</span>
              <h2 className="text-base font-bold group-hover:text-primary">{a.title}</h2>
              {a.publishedAt && (
                <div className="text-2xs text-text-muted">{new Date(a.publishedAt).toLocaleDateString('vi-VN')}</div>
              )}
            </div>
          </Link>
        ))}
        {articles.length === 0 && <p className="text-sm text-text-muted">Chưa có bài viết nào được xuất bản.</p>}
      </div>
      <Pagination currentPage={page} totalItems={articles.length} pageSize={pageSize} onPageChange={setPage} />
    </div>
  );
}
