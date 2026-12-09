import { useState, useEffect, useMemo, useId } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { apiGetCached } from '@/lib/api/client';
import { sanitizeHtml, safeJsonLd } from '@/lib/sanitize';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import {
  Search,
  X,
  ChevronDown,
  HelpCircle,
  BookOpen,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
}

export const getStaticProps: GetStaticProps<{ initialFaqs: FaqItem[] }> = async () => {
  try {
    const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
    const apiBase = serverOrigin
      ? `${serverOrigin}/api/v1`
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${apiBase}/cms/faqs`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: FaqItem[] };
      if (json.success && json.data) {
        return { props: { initialFaqs: json.data }, revalidate: 300 };
      }
    }
  } catch {
    // Fallback to empty array if API is unreachable during build
  }
  return { props: { initialFaqs: [] }, revalidate: 60 };
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function FaqPage({ initialFaqs }: { initialFaqs: FaqItem[] }) {
  const searchInputId = useId();
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [loading, setLoading] = useState(initialFaqs.length === 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [openIds, setOpenIds] = useState<Set<string>>(() =>
    initialFaqs.length > 0 ? new Set([initialFaqs[0].id]) : new Set()
  );

  useEffect(() => {
    if (initialFaqs.length > 0) return;
    let cancelled = false;
    setLoading(true);
    apiGetCached<FaqItem[]>('/cms/faqs', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setFaqs(res.data);
          if (res.data.length > 0) {
            setOpenIds(new Set([res.data[0].id]));
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialFaqs.length]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of faqs) {
      const cat = (f.category || 'Chung').trim();
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return faqs.filter((f) => {
      const cat = (f.category || 'Chung').trim();
      if (selectedCategory !== 'all' && cat !== selectedCategory) return false;
      if (q) {
        const inQ = (f.question || '').toLowerCase().includes(q);
        const inA = stripHtml(f.answerHtml || '').toLowerCase().includes(q);
        const inC = cat.toLowerCase().includes(q);
        if (!inQ && !inA && !inC) return false;
      }
      return true;
    });
  }, [faqs, searchQuery, selectedCategory]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded =
    filteredFaqs.length > 0 && filteredFaqs.every((f) => openIds.has(f.id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(filteredFaqs.map((f) => f.id)));
    }
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategory !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPage(1);
  };

  const paginatedFaqs = paginateItems(filteredFaqs, page, pageSize);

  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: stripHtml(f.answerHtml || ''),
            },
          })),
        }
      : null;

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Câu hỏi thường gặp (FAQ) | NASH</title>
        <meta
          name="description"
          content="Giải đáp các câu hỏi thường gặp về quy trình kiểm định kỹ năng, Smart Match, hợp đồng và thanh toán trên NASH."
        />
        {faqJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
          />
        )}
      </Head>

      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header + Search */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-border">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                NASH Help Center
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Câu hỏi thường gặp
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Tìm câu trả lời nhanh về kiểm định kỹ năng, thuật toán Smart Match, hợp đồng và thanh toán.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id={searchInputId}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm câu hỏi hoặc từ khóa..."
                  className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-9 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(1);
                    }}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:text-foreground hover:bg-surface-subtle cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Category Pills */}
          {categories.length > 0 && (
            <div className="flex lg:hidden flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-foreground text-surface'
                    : 'bg-surface border border-border text-text-secondary'
                }`}
              >
                <span>Tất cả</span>
                <span className="text-[10px] font-mono opacity-75">{faqs.length}</span>
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-foreground text-surface'
                        : 'bg-surface border border-border text-text-secondary'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[10px] font-mono opacity-75">{cat.count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 2-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sticky Category Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-4">
              <nav
                aria-label="Danh mục câu hỏi"
                className="rounded-xl border border-border bg-surface p-4 space-y-2"
              >
                <p className="text-xs font-bold text-foreground pb-1.5 border-b border-border/60">
                  Chủ đề
                </p>
                <ul className="space-y-1">
                  <li>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                        selectedCategory === 'all'
                          ? 'bg-primary-soft font-semibold text-primary'
                          : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
                      }`}
                    >
                      <span>Tất cả câu hỏi</span>
                      <span className="font-mono text-[11px] opacity-80">{faqs.length}</span>
                    </button>
                  </li>
                  {categories.map((cat) => {
                    const active = selectedCategory === cat.name;
                    return (
                      <li key={cat.name}>
                        <button
                          type="button"
                          onClick={() => {
                      setSelectedCategory(cat.name);
                      setPage(1);
                    }}
                          className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-primary-soft font-semibold text-primary'
                              : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <span className="font-mono text-[11px] opacity-80 shrink-0 ml-2">
                            {cat.count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                <p className="text-xs font-bold text-foreground">Vẫn còn thắc mắc?</p>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Đọc thêm hướng dẫn chi tiết hoặc gửi câu hỏi trực tiếp cho đội ngũ hỗ trợ.
                </p>
                <div className="space-y-2">
                  <Link
                    href="/docs"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle px-3 py-2 text-xs font-semibold text-foreground transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-text-muted" /> Tài liệu hướng dẫn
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

            {/* Right FAQ Accordion */}
            <section className="lg:col-span-9 space-y-3">
              {/* List Header */}
              <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                <span>
                  Hiển thị <strong className="text-foreground font-semibold">{filteredFaqs.length}</strong> câu hỏi
                </span>
                <div className="flex items-center gap-3">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Đặt lại
                    </button>
                  )}
                  {filteredFaqs.length > 1 && (
                    <button
                      type="button"
                      onClick={handleToggleAll}
                      className="font-semibold text-text-secondary hover:text-foreground cursor-pointer"
                    >
                      {allExpanded ? 'Thu gọn tất cả' : 'Mở tất cả'}
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl border border-border bg-surface p-4 animate-pulse flex items-center justify-between"
                    >
                      <div className="h-4 w-2/3 bg-surface-subtle rounded" />
                      <div className="h-4 w-16 bg-surface-subtle rounded" />
                    </div>
                  ))}
                </div>
              ) : filteredFaqs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-surface py-12 px-6 text-center space-y-2.5">
                  <HelpCircle className="mx-auto h-8 w-8 text-text-muted opacity-50" />
                  <h2 className="text-sm font-bold text-foreground">
                    {faqs.length === 0 ? 'Chưa có câu hỏi nào' : 'Không tìm thấy câu hỏi phù hợp'}
                  </h2>
                  <p className="text-xs text-text-secondary max-w-md mx-auto">
                    {faqs.length === 0
                      ? 'Các câu hỏi thường gặp sẽ sớm được cập nhật tại đây.'
                      : 'Thử tìm bằng từ khóa khác hoặc liên hệ trực tiếp với đội ngũ NASH.'}
                  </p>
                  {hasActiveFilters && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Xem tất cả câu hỏi
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2.5">
                    {paginatedFaqs.map((f) => {
                      const isOpen = openIds.has(f.id);
                      return (
                        <div
                          key={f.id}
                          className={`rounded-xl border bg-surface transition-colors ${
                            isOpen ? 'border-primary/50' : 'border-border hover:border-foreground/20'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(f.id)}
                            aria-expanded={isOpen}
                            className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="text-sm font-bold text-foreground leading-snug">
                                {f.question}
                              </span>
                              {f.category && (
                                <span className="inline-block rounded-md bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary shrink-0">
                                  {f.category}
                                </span>
                              )}
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 text-text-muted shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-primary' : ''
                              }`}
                            />
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-5 pt-3 border-t border-border/60">
                              <div
                                className="prose prose-sm max-w-none text-text-secondary prose-a:text-primary"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(f.answerHtml) }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <Pagination
                    currentPage={page}
                    totalItems={filteredFaqs.length}
                    pageSize={pageSize}
                    onPageChange={setPage}
                  />
                </div>
              )}

              {/* Mobile Support Bar */}
              <div className="lg:hidden rounded-xl border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">Vẫn còn thắc mắc?</p>
                  <p className="text-xs text-text-secondary">
                    Xem tài liệu hướng dẫn hoặc liên hệ trực tiếp với đội ngũ NASH.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/docs"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 px-3.5 py-2 text-xs font-semibold text-foreground"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-text-muted" /> Tài liệu
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Liên hệ
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
