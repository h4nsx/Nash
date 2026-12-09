import { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiGetCached } from '@/lib/api/client';
import { sanitizeHtml } from '@/lib/sanitize';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  List,
  Link2,
  Check,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';

interface PageDetail {
  title: string;
  contentHtml: string;
  seoTitle?: string;
  seoDescription?: string;
}

interface DocNavItem {
  id: string;
  title: string;
  slug: string;
  pageType: string;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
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
      const id = existingIdMatch ? existingIdMatch[1] : `doc-section-${index}`;
      toc.push({ id, text, level: tag.toLowerCase() === 'h3' ? 3 : 2 });
      if (existingIdMatch) return match;
      return `<${tag}${attrs} id="${id}" class="scroll-mt-24">${inner}</${tag}>`;
    }
  );

  return { html, toc };
}

export default function DocDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [page, setPage] = useState<PageDetail | null>(null);
  const [allDocs, setAllDocs] = useState<DocNavItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiGetCached<DocNavItem[]>('/cms/pages?pageType=Docs', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setAllDocs(res.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof slug !== 'string') return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    apiGetCached<PageDetail>(`/cms/pages/${encodeURIComponent(slug)}`, 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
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

  const { processedHtml, tocItems } = useMemo(() => {
    if (!page?.contentHtml) {
      return { processedHtml: '', tocItems: [] as TocItem[] };
    }
    const clean = sanitizeHtml(page.contentHtml);
    const { html, toc } = extractTocAndInjectIds(clean);
    return { processedHtml: html, tocItems: toc };
  }, [page]);

  useEffect(() => {
    if (tocItems.length === 0) return;
    const handleScroll = () => {
      let current = tocItems[0].id;
      for (const item of tocItems) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = item.id;
        }
      }
      setActiveHeadingId(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocItems]);

  const { prevDoc, nextDoc } = useMemo(() => {
    if (typeof slug !== 'string' || allDocs.length === 0) {
      return { prevDoc: null as DocNavItem | null, nextDoc: null as DocNavItem | null };
    }
    const idx = allDocs.findIndex((d) => d.slug === slug);
    if (idx === -1) return { prevDoc: null, nextDoc: null };
    return {
      prevDoc: idx > 0 ? allDocs[idx - 1] : null,
      nextDoc: idx < allDocs.length - 1 ? allDocs[idx + 1] : null,
    };
  }, [allDocs, slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (loading && !page) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="hidden lg:block lg:col-span-3 h-64 rounded-xl bg-surface-subtle" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 w-32 bg-surface-subtle rounded" />
            <div className="h-8 w-3/4 bg-surface-subtle rounded" />
            <div className="h-48 w-full bg-surface-subtle rounded-xl" />
          </div>
          <div className="hidden lg:block lg:col-span-3 h-48 rounded-xl bg-surface-subtle" />
        </div>
      </div>
    );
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Trung tâm tài liệu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-background min-h-screen">
      <Head>
        <title>{page.seoTitle || page.title} | NASH</title>
        {page.seoDescription && <meta name="description" content={page.seoDescription} />}
      </Head>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Top Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-4 pb-4 border-b border-border/70">
          <div className="flex items-center gap-2 text-xs text-text-muted min-w-0">
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 font-semibold text-text-secondary hover:text-primary transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Tài liệu hướng dẫn
            </Link>
            <span>/</span>
            <span className="truncate text-foreground font-medium">{page.title}</span>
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
                <span>Chép link</span>
              </>
            )}
          </button>
        </div>

        {/* 3-Column Docs Portal Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR: All Docs Navigation */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <nav
              aria-label="Danh mục tài liệu"
              className="rounded-xl border border-border bg-surface p-4 space-y-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground pb-1 border-b border-border/60">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                <span>Danh mục tài liệu</span>
              </div>
              {allDocs.length > 0 ? (
                <ul className="space-y-1">
                  {allDocs.map((doc) => {
                    const active = doc.slug === slug;
                    return (
                      <li key={doc.id}>
                        <Link
                          href={`/docs/${doc.slug}`}
                          className={`block rounded-lg px-2.5 py-1.5 text-xs leading-snug transition-colors ${
                            active
                              ? 'bg-primary-soft font-semibold text-primary'
                              : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
                          }`}
                        >
                          {doc.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-text-muted">Đang tải danh mục...</p>
              )}
            </nav>
          </aside>

          {/* CENTER COLUMN: Document Content */}
          <article className="lg:col-span-6 space-y-6">
            <header className="space-y-2 pb-5 border-b border-border/70">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                Hướng dẫn sử dụng
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
                {page.title}
              </h1>
              {page.seoDescription && (
                <p className="text-sm text-text-secondary leading-relaxed">
                  {page.seoDescription}
                </p>
              )}
            </header>

            <div
              className="prose prose-sm sm:prose-base max-w-none text-foreground prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary prose-img:rounded-xl"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {/* Previous / Next Document Navigation */}
            {(prevDoc || nextDoc) && (
              <div className="pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                {prevDoc ? (
                  <Link
                    href={`/docs/${prevDoc.slug}`}
                    className="group rounded-xl border border-border bg-surface p-4 hover:border-primary/60 transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                      <ArrowLeft className="h-3 w-3" /> Tài liệu trước
                    </span>
                    <div className="mt-1 text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {prevDoc.title}
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                {nextDoc && (
                  <Link
                    href={`/docs/${nextDoc.slug}`}
                    className="group rounded-xl border border-border bg-surface p-4 hover:border-primary/60 transition-colors text-right"
                  >
                    <span className="inline-flex items-center justify-end gap-1 text-[11px] text-text-muted">
                      Tài liệu tiếp theo <ArrowRight className="h-3 w-3" />
                    </span>
                    <div className="mt-1 text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {nextDoc.title}
                    </div>
                  </Link>
                )}
              </div>
            )}
          </article>

          {/* RIGHT SIDEBAR: On This Page TOC + Support */}
          <aside className="lg:col-span-3 sticky top-24 space-y-4">
            {tocItems.length > 0 && (
              <nav
                aria-label="Trên trang này"
                className="rounded-xl border border-border bg-surface p-4 space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <List className="h-3.5 w-3.5 text-primary" />
                  <span>Trên trang này</span>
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
            )}

            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <p className="text-xs font-bold text-foreground">Cần hỗ trợ thêm?</p>
              <p className="text-xs text-text-secondary leading-relaxed">
                Xem nhanh các câu hỏi thường gặp hoặc gửi yêu cầu trực tiếp cho đội ngũ NASH.
              </p>
              <div className="space-y-2">
                <Link
                  href="/faq"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle px-3 py-2 text-xs font-semibold text-foreground transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-text-muted" /> Xem FAQ
                </Link>
                <Link
                  href="/contact"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-3 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Liên hệ hỗ trợ
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
