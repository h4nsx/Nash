import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { apiClient } from '@/lib/api/client';

interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  category: string;
  thumbnailUrl: string;
  publishedAt?: string;
}

export default function NewsListPage() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);

  useEffect(() => {
    apiClient<ArticleSummary[]>('/cms/articles').then((res) => {
      if (res.success && res.data) setArticles(res.data);
    }).catch(() => {});
  }, []);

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
        {articles.map((a) => (
          <Link key={a.id} href={`/news/${a.slug}`} className="group rounded-xl border border-border bg-surface overflow-hidden hover:border-primary transition-all">
            {a.thumbnailUrl && (
              <img src={a.thumbnailUrl} alt={a.title} className="h-44 w-full object-cover" />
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
    </div>
  );
}

