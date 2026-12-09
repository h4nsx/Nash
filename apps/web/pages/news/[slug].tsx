import { useState, useEffect, useMemo } from 'react';
import type { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiGetCached } from '@/lib/api/client';
import { sanitizeHtml, safeJsonLd } from '@/lib/sanitize';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  User,
  Link2,
  Check,
  List,
  BookOpen,
  CheckCircle2,
  Users,
} from 'lucide-react';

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

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  thumbnailUrl: string;
  publishedAt?: string;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

function estimateReadingMinutes(html: string): number {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return 1;
  const words = plain.split(' ').length;
  return Math.max(1, Math.round(words / 220));
}

function formatPublishedDate(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function extractTocAndInjectIds(sanitizedHtml: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  let index = 0;

  const html = sanitizedHtml.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (match, tag: string, attrs: string, inner: string) => {
      const text = inner.replace(/<[^>]+>/g, '').trim();
      if (!text) return match;
      index += 1;
      const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const id = existingIdMatch ? existingIdMatch[1] : `section-${index}`;
      toc.push({ id, text, level: tag.toLowerCase() === 'h3' ? 3 : 2 });
      if (existingIdMatch) return match;
      return `<${tag}${attrs} id="${id}" class="scroll-mt-24">${inner}</${tag}>`;
    }
  );

  return { html, toc };
}

export const getStaticPaths: GetStaticPaths = async () => {
  return { paths: [], fallback: 'blocking' };
};

export const getStaticProps: GetStaticProps<{
  initialArticle: ArticleDetail | null;
  initialRelated: RelatedArticle[];
}> = async ({ params }) => {
  const slug = params?.slug;
  if (typeof slug !== 'string') {
    return { notFound: true };
  }

  const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
  const apiBase = serverOrigin
    ? `${serverOrigin}/api/v1`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  let initialArticle: ArticleDetail | null = null;
  let initialRelated: RelatedArticle[] = [];

  try {
    const [articleRes, listRes] = await Promise.allSettled([
      fetch(`${apiBase}/cms/articles/${encodeURIComponent(slug)}`, { signal: AbortSignal.timeout(4000) }),
      fetch(`${apiBase}/cms/articles`, { signal: AbortSignal.timeout(4000) }),
    ]);

    if (articleRes.status === 'fulfilled' && articleRes.value.ok) {
      const json = (await articleRes.value.json()) as { success?: boolean; data?: ArticleDetail };
      if (json.success && json.data) initialArticle = json.data;
    }

    if (listRes.status === 'fulfilled' && listRes.value.ok) {
      const json = (await listRes.value.json()) as { success?: boolean; data?: RelatedArticle[] };
      if (json.success && Array.isArray(json.data)) {
        initialRelated = json.data.filter((a) => a.slug !== slug);
      }
    }
  } catch {
    // Fallback to client fetch if API is unreachable during build
  }

  return {
    props: { initialArticle, initialRelated },
    revalidate: initialArticle ? 300 : 60,
  };
};

export default function NewsDetailPage({
  initialArticle,
  initialRelated = [],
}: {
  initialArticle: ArticleDetail | null;
  initialRelated?: RelatedArticle[];
}) {
  const router = useRouter();
  const { slug } = router.query;
  const [article, setArticle] = useState<ArticleDetail | null>(initialArticle);
  const [relatedAll, setRelatedAll] = useState<RelatedArticle[]>(initialRelated);
  const [loading, setLoading] = useState(!initialArticle);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');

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

  useEffect(() => {
    if (initialRelated.length > 0) {
      setRelatedAll(initialRelated);
      return;
    }
    let cancelled = false;
    apiGetCached<RelatedArticle[]>('/cms/articles', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setRelatedAll(res.data.filter((a) => a.slug !== slug));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug, initialRelated]);

  const { processedHtml, tocItems, readingMinutes } = useMemo(() => {
    if (!article?.contentHtml) {
      return { processedHtml: '', tocItems: [] as TocItem[], readingMinutes: 1 };
    }
    const clean = sanitizeHtml(article.contentHtml);
    const { html, toc } = extractTocAndInjectIds(clean);
    return {
      processedHtml: html,
      tocItems: toc,
      readingMinutes: estimateReadingMinutes(clean),
    };
  }, [article]);

  // Track scroll reading progress & active TOC heading
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;
      setReadProgress(pct);

      if (tocItems.length > 0) {
        let current = tocItems[0].id;
        for (const item of tocItems) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 120) {
            current = item.id;
          }
        }
        setActiveHeadingId(current);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocItems]);

  const relatedArticles = useMemo(() => {
    const currentSlug = typeof slug === 'string' ? slug : '';
    const others = relatedAll.filter((a) => a.slug !== currentSlug);
    if (!article) return others.slice(0, 4);
    const sameCat = others.filter((a) => a.category === article.category);
    const diffCat = others.filter((a) => a.category !== article.category);
    return [...sameCat, ...diffCat].slice(0, 4);
  }, [relatedAll, slug, article]);

  const keywords = useMemo(() => {
    if (!article?.seoKeywords) return [];
    return article.seoKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 8);
  }, [article]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (loading && !article) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="hidden lg:block lg:col-span-3 space-y-3">
            <div className="h-40 rounded-xl bg-surface-subtle" />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 w-28 bg-surface-subtle rounded" />
            <div className="h-8 w-full bg-surface-subtle rounded" />
            <div className="h-72 w-full bg-surface-subtle rounded-xl" />
            <div className="h-40 w-full bg-surface-subtle rounded" />
          </div>
          <div className="hidden lg:block lg:col-span-3 space-y-4">
            <div className="h-48 rounded-xl bg-surface-subtle" />
            <div className="h-56 rounded-xl bg-surface-subtle" />
          </div>
        </div>
      </div>
    );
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
    <div className="w-full bg-background min-h-screen">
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

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Top Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-4 pb-4 border-b border-border/70">
          <div className="flex items-center gap-2 text-xs text-text-muted min-w-0">
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 font-semibold text-text-secondary hover:text-primary transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Tin tức &amp; Cẩm nang
            </Link>
            <span>/</span>
            <span className="truncate text-foreground font-medium">{article.category || 'Bài viết'}</span>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface hover:bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:text-foreground transition-colors shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Đã sao chép</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span>Chia sẻ</span>
              </>
            )}
          </button>
        </div>

        {/* 3-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR: Table of Contents + Reading Progress + Quick Info */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-4">
            {/* Reading Progress Card */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Tiến độ đọc</span>
                <span className="font-mono text-[11px] text-primary font-semibold">{readProgress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-150"
                  style={{ width: `${readProgress}%` }}
                />
              </div>
              <div className="pt-1 flex items-center justify-between text-[11px] text-text-muted">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> ~{readingMinutes} phút đọc
                </span>
                {article.publishedAt && (
                  <span>{formatPublishedDate(article.publishedAt)}</span>
                )}
              </div>
            </div>

            {/* Table of Contents (if headings exist) or Article Summary */}
            {tocItems.length > 0 ? (
              <nav
                aria-label="Mục lục bài viết"
                className="rounded-xl border border-border bg-surface p-4 space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <List className="h-3.5 w-3.5 text-primary" />
                  <span>Mục lục bài viết</span>
                </div>
                <ul className="space-y-1 border-l border-border pl-3">
                  {tocItems.map((item) => {
                    const isActive = activeHeadingId === item.id;
                    return (
                      <li key={item.id} className={item.level === 3 ? 'pl-2.5' : ''}>
                        <a
                          href={`#${item.id}`}
                          className={`block py-1 text-xs leading-snug transition-colors ${
                            isActive
                              ? 'font-semibold text-primary'
                              : 'text-text-secondary hover:text-foreground'
                          }`}
                        >
                          {item.text}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : (
              <div className="rounded-xl border border-border bg-surface p-4 space-y-2.5">
                <p className="text-xs font-bold text-foreground">Thông tin bài viết</p>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-text-muted">Chuyên mục</dt>
                    <dd className="font-medium text-foreground">{article.category || 'Tin tức'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-text-muted">Tác giả</dt>
                    <dd className="font-medium text-foreground">{article.authorName || 'NASH'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-text-muted">Thời gian đọc</dt>
                    <dd className="font-medium text-foreground">~{readingMinutes} phút</dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Quick Share / Back */}
            <div className="rounded-xl border border-border bg-surface p-3.5 flex items-center justify-between gap-2">
              <Link
                href="/news"
                className="text-xs font-semibold text-text-secondary hover:text-primary inline-flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Tất cả bài viết
              </Link>
              <button
                type="button"
                onClick={handleCopyLink}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                {copied ? 'Đã chép link' : 'Chép link'}
              </button>
            </div>
          </aside>

          {/* CENTER COLUMN: Main Readable Article */}
          <article className="lg:col-span-6 space-y-6">
            <header className="space-y-3">
              <span className="inline-block rounded-md bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                {article.category || 'Tin tức'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
                {article.title}
              </h1>
              {article.seoDescription && (
                <p className="text-sm text-text-secondary leading-relaxed">
                  {article.seoDescription}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  <strong className="font-medium text-foreground">{article.authorName || 'NASH'}</strong>
                </span>
                {article.publishedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatPublishedDate(article.publishedAt)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  ~{readingMinutes} phút đọc
                </span>
              </div>
            </header>

            {article.thumbnailUrl && (
              <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-border bg-surface-subtle">
                <Image
                  src={article.thumbnailUrl}
                  alt={article.title}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 680px"
                  priority
                />
              </div>
            )}

            <div
              className="prose prose-sm sm:prose-base max-w-none text-foreground prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary prose-img:rounded-xl"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {keywords.length > 0 && (
              <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-text-muted">Từ khóa:</span>
                {keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-border bg-surface-subtle px-2.5 py-0.5 text-xs text-text-secondary"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </article>

          {/* RIGHT SIDEBAR: Conversion CTA + Related Articles */}
          <aside className="lg:col-span-3 sticky top-24 space-y-5">
            {/* Sales / Conversion Card */}
            <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Tuyển dụng trên NASH
                </p>
                <h2 className="text-sm font-bold text-foreground leading-snug">
                  Cần kỹ sư đã qua kiểm định cho dự án của bạn?
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Nhận ngay đề xuất Top 3 ứng viên phù hợp nhất với điểm tương thích minh bạch.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-text-secondary">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>100% kỹ năng kiểm định thực tế</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Hợp đồng &amp; thanh toán rõ ràng</span>
                </li>
              </ul>

              <div className="space-y-2 pt-1">
                <Link
                  href="/register?role=client"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  Đăng dự án miễn phí <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/freelancers"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-foreground transition-colors"
                >
                  <Users className="h-3.5 w-3.5 text-text-muted" />
                  Xem danh sách chuyên gia
                </Link>
              </div>
            </div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <div className="rounded-xl border border-border bg-surface p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Bài viết liên quan
                  </h2>
                  <Link href="/news" className="text-[11px] font-semibold text-primary hover:underline">
                    Xem tất cả
                  </Link>
                </div>

                <div className="divide-y divide-border/70">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/news/${rel.slug}`}
                      className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="relative h-14 w-16 rounded-lg overflow-hidden bg-surface-subtle border border-border/60 shrink-0">
                        {rel.thumbnailUrl ? (
                          <Image
                            src={rel.thumbnailUrl}
                            alt={rel.title}
                            fill
                            unoptimized
                            className="object-cover group-hover:scale-105 transition-transform duration-200"
                            sizes="64px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-text-muted">
                            <BookOpen className="h-4 w-4 opacity-40" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <span className="block text-[10px] font-semibold text-primary truncate">
                          {rel.category || 'Tin tức'}
                        </span>
                        <h3 className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {rel.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
