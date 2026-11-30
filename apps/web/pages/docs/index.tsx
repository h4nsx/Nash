import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { apiClient } from '@/lib/api/client';

interface PageItem {
  id: string;
  title: string;
  slug: string;
  pageType: string;
}

export default function DocsIndexPage() {
  const [pages, setPages] = useState<PageItem[]>([]);

  useEffect(() => {
    apiClient<PageItem[]>('/cms/pages?pageType=Docs').then((res) => {
      if (res.success && res.data) setPages(res.data);
    }).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <Head><title>Tài liệu hướng dẫn | NASH</title></Head>
      <h1 className="text-3xl font-bold">Tài liệu hướng dẫn (Documentation)</h1>
      <div className="space-y-3">
        {pages.map((p) => (
          <Link key={p.id} href={`/docs/${p.slug}`} className="block rounded-xl border border-border bg-surface p-4 hover:border-primary transition-colors">
            <div className="font-bold text-sm">{p.title}</div>
            <div className="text-xs text-text-muted mt-0.5">/docs/{p.slug}</div>
          </Link>
        ))}
        {pages.length === 0 && <p className="text-sm text-text-muted">Chưa có tài liệu nào.</p>}
      </div>
    </div>
  );
}

