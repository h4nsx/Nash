import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiClient } from '@/lib/api/client';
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

export default function NewsDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [article, setArticle] = useState<ArticleDetail | null>(null);

  useEffect(() => {
    if (typeof slug !== 'string') return;
    apiClient<ArticleDetail>(`/cms/articles/${slug}`).then((res) => {
      if (res.success && res.data) setArticle(res.data);
    }).catch(() => {});
  }, [slug]);

  if (!article) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-text-muted">Đang tải bài viết...</div>;
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head>
        <title>{article.seoTitle || article.title} | NASH</title>
        {article.seoDescription && <meta name="description" content={article.seoDescription} />}
        {article.seoKeywords && <meta name="keywords" content={article.seoKeywords} />}
      </Head>
      <Link href="/news" className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại danh sách
      </Link>
      <div>
        <span className="rounded bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary">{article.category}</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{article.title}</h1>
        <p className="mt-2 text-xs text-text-muted">Tác giả: {article.authorName}</p>
      </div>
      {article.thumbnailUrl && <img src={article.thumbnailUrl} alt={article.title} className="w-full rounded-xl max-h-96 object-cover" />}
      <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: article.contentHtml }} />
    </article>
  );
}

