import { useState, useEffect } from 'react';
import Head from 'next/head';
import { apiClient } from '@/lib/api/client';
import { sanitizeHtml } from '@/lib/sanitize';

export default function PrivacyPage() {
  const [page, setPage] = useState<{ title: string; contentHtml: string; seoTitle?: string } | null>(null);

  useEffect(() => {
    apiClient<{ title: string; contentHtml: string; seoTitle?: string }>('/cms/pages/privacy')
      .then((res) => { if (res.success && res.data) setPage(res.data); })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head><title>{page?.seoTitle || 'Chính sách bảo mật'} | NASH</title></Head>
      <h1 className="text-3xl font-bold">{page?.title || 'Chính sách bảo mật'}</h1>
      {page ? (
        <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.contentHtml) }} />
      ) : (
        <p className="text-sm text-text-muted">Nội dung đang được cập nhật từ CMS (slug: privacy).</p>
      )}
    </div>
  );
}

