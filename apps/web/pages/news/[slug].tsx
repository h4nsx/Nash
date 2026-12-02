import { useState, useEffect } from 'react';
import type { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiGetCached } from '@/lib/api/client';
import { sanitizeHtml, safeJsonLd } from '@/lib/sanitize';
import { ArrowLeft } from 'lucide-react';

interface ArticleDetail {
  title: string;
  category: string;
  contentHtml: string;
  thumbnailUrl: string;
  authorName: string;
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}

export const getStaticPaths: GetStaticPaths = async () => {
  return { paths: [], fallback: 'blocking' };
};

export const getStaticProps: GetStaticProps<{ initialArticle: ArticleDetail | null }> = async ({ params }) => {
  const slug = params?.slug;
  if (typeof slug !== 'string') {
    return { notFound: true };
  }
  try {
    const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
    const apiBase = serverOrigin
      ? `${serverOrigin}/api/v1`
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${apiBase}/cms/articles/${encodeURIComponent(slug)}`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: ArticleDetail };
      if (json.success && json.data) {
        return { props: { initialArticle: json.data }, revalidate: 300 };
      }
    }
  } catch {
    // Fallback to client fetch if API is unreachable during build
  }
  return { props: { initialArticle: null }, revalidate: 60 };
};

export default function NewsDetailPage({ initialArticle }: { initialArticle: ArticleDetail | null }) {
  const router = useRouter();
  const { slug } = router.query;
  const [article, setArticle] = useState<ArticleDetail | null>(initialArticle);
  const [loading, setLoading] = useState(!initialArticle);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (initialArticle) {
      setArticle(initialArticle);
      setLoading(false);
      setNotFound(false);
      return;
    }
    if (typeof slug !== 'string') return;

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    apiGetCached<ArticleDetail>(`/cms/articles/${encodeURIComponent(slug)}`, 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.success && res.data) {
          setArticle(res.data);
        } else {
          setArticle(null);
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArticle(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, initialArticle]);

  if (loading && !article) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-text-muted">Đang tải bài viết...</div>;
  }

  if (notFound || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <Head>
          <title>Không tìm thấy bài viết | NASH</title>
        </Head>
        <h1 className="text-2xl font-bold text-foreground">Không tìm thấy bài viết</h1>
        <p className="text-sm text-text-secondary">
          Bài viết bạn đang tìm không tồn tại hoặc đã bị ẩn.
        </p>
        <div>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Tin tức
          </Link>
        </div>
      </div>
    );
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.title,
    image: article.thumbnailUrl ? [article.thumbnailUrl] : undefined,
    datePublished: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.authorName || 'NASH',
    },
    publisher: {
      '@type': 'Organization',
      name: 'NASH',
    },
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head>
        <title>{article.seoTitle || article.title} | NASH</title>
        {article.seoDescription && <meta name="description" content={article.seoDescription} />}
        {article.seoKeywords && <meta name="keywords" content={article.seoKeywords} />}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.seoTitle || article.title} />
        {article.seoDescription && <meta property="og:description" content={article.seoDescription} />}
        {article.thumbnailUrl && <meta property="og:image" content={article.thumbnailUrl} />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
        />
      </Head>
      <Link href="/news" className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại danh sách
      </Link>
      <div>
        <span className="rounded bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary">{article.category}</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{article.title}</h1>
        <p className="mt-2 text-xs text-text-muted">Tác giả: {article.authorName}</p>
      </div>
      {article.thumbnailUrl && (
        <div className="relative w-full h-72 sm:h-96 rounded-xl overflow-hidden">
          <Image
            src={article.thumbnailUrl}
            alt={article.title}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>
      )}
      <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.contentHtml) }} />
    </article>
  );
}
