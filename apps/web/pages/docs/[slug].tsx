import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { apiClient } from '@/lib/api/client';

interface PageDetail {
  title: string;
  contentHtml: string;
  seoTitle?: string;
  seoDescription?: string;
}

export default function DocDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [page, setPage] = useState<PageDetail | null>(null);

  useEffect(() => {
    if (typeof slug !== 'string') return;
    apiClient<PageDetail>(`/cms/pages/${slug}`).then((res) => {
      if (res.success && res.data) setPage(res.data);
    }).catch(() => {});
  }, [slug]);

  if (!page) return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-text-muted">Đang tải tài liệu...</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head>
        <title>{page.seoTitle || page.title} | NASH</title>
        {page.seoDescription && <meta name="description" content={page.seoDescription} />}
      </Head>
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
    </div>
  );
}

