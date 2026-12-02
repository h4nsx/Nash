import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiClient } from '@/lib/api/client';
import { sanitizeHtml } from '@/lib/sanitize';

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
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (typeof slug !== 'string') return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    apiClient<PageDetail>(`/cms/pages/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        if (res.success && res.data) {
          setPage(res.data);
        } else {
          setPage(null);
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPage(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading && !page) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-text-muted">Đang tải tài liệu...</div>;
  }

  if (notFound || !page) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <Head>
          <title>Không tìm thấy tài liệu | NASH</title>
        </Head>
        <h1 className="text-2xl font-bold text-foreground">Không tìm thấy tài liệu</h1>
        <p className="text-sm text-text-secondary">
          Tài liệu bạn đang tìm không tồn tại hoặc đã bị gỡ bỏ.
        </p>
        <div>
          <Link
            href="/docs"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            Quay lại Trung tâm tài liệu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head>
        <title>{page.seoTitle || page.title} | NASH</title>
        {page.seoDescription && <meta name="description" content={page.seoDescription} />}
      </Head>
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.contentHtml) }} />
    </div>
  );
}

