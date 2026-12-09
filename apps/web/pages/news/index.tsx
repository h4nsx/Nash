import { useState, useEffect, useMemo, useId } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { apiGetCached } from '@/lib/api/client';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  Search,
  X,
  ArrowRight,
  Calendar,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  Briefcase,
  Users,
} from 'lucide-react';

interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  category: string;
  thumbnailUrl: string;
  publishedAt?: string;
  seoDescription?: string;
}

type SortOrder = 'newest' | 'oldest' | 'title_asc';

export const getStaticProps: GetStaticProps<{ initialArticles: ArticleSummary[] }> = async () => {
  try {
    const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
    const apiBase = serverOrigin
      ? `${serverOrigin}/api/v1`
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${apiBase}/cms/articles`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: ArticleSummary[] };
      if (json.success && json.data) {
        return { props: { initialArticles: json.data }, revalidate: 300 };
      }
    }
  } catch {
    // Fallback to empty array if API is unreachable during build
  }
  return { props: { initialArticles: [] }, revalidate: 60 };
};

function formatPublishedDate(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function NewsListPage({ initialArticles }: { initialArticles: ArticleSummary[] }) {
  const searchInputId = useId();
  const [articles, setArticles] = useState<ArticleSummary[]>(initialArticles);
  const [loading, setLoading] = useState(initialArticles.length === 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOrder>('newest');
  const [page, setPage] = useState(1);
  const pageSize = 9;

  useEffect(() => {
    if (initialArticles.length > 0) return;
    let cancelled = false;
    setLoading(true);
    apiGetCached<ArticleSummary[]>('/cms/articles', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          setArticles(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialArticles.length]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of articles) {
      const cat = (a.category || 'Tin tức').trim();
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const filtered = articles.filter((a) => {
      const cat = (a.category || 'Tin tức').trim();
      if (selectedCategory !== 'all' && cat !== selectedCategory) return false;
      if (
        q &&
        !(a.title || '').toLowerCase().includes(q) &&
        !cat.toLowerCase().includes(q) &&
        !(a.seoDescription || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title_asc') {
        return a.title.localeCompare(b.title, 'vi');
      }
      const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [articles, searchQuery, selectedCategory, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'all' || sortBy !== 'newest';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('newest');
    setPage(1);
  };

  // Show featured editorial lead card on page 1 when not filtering
  const showFeatured = !loading && page === 1 && !hasActiveFilters && filteredArticles.length > 0;
  const featuredArticle = showFeatured ? filteredArticles[0] : null;
  const gridSource = showFeatured ? filteredArticles.slice(1) : filteredArticles;
  const paginatedArticles = paginateItems(gridSource, page, pageSize);

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Tin tức &amp; Cẩm nang | NASH</title>
        <meta
          name="description"
          content="Cập nhật kiến thức tuyển dụng công nghệ, kinh nghiệm triển khai dự án phần mềm và hướng dẫn tối ưu hiệu quả trên NASH."
        />
      </Head>

      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-border">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                NASH Journal
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Tin tức &amp; Cẩm nang
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Góc nhìn thực chiến về tuyển dụng kỹ sư phần mềm, kiểm định năng lực và vận hành dự án minh bạch.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface hover:bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-foreground transition-colors"
              >
                <Briefcase className="h-3.5 w-3.5 text-text-muted" />
                Khám phá dự án
              </Link>
              <Link
                href="/register?role=client"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                Đăng dự án ngay <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Search, Category Filter & Sort Toolbar */}
          <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id={searchInputId}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm kiếm bài viết, chủ đề, cẩm nang..."
                  className="w-full rounded-lg border border-border bg-surface-subtle py-2 pl-9 pr-9 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15 transition-colors"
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

              <div className="w-full sm:w-48 shrink-0">
                <CustomSelect
                  value={sortBy}
                  onChange={(val) => {
                    setSortBy(val as SortOrder);
                    setPage(1);
                  }}
                  options={[
                    { value: 'newest', label: 'Mới nhất trước' },
                    { value: 'oldest', label: 'Cũ nhất trước' },
                    { value: 'title_asc', label: 'Tiêu đề A → Z' },
                  ]}
                  ariaLabel="Sắp xếp bài viết"
                />
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-foreground text-surface'
                        : 'bg-surface-subtle text-text-secondary hover:text-foreground hover:bg-border/40'
                    }`}
                  >
                    <span>Tất cả</span>
                    <span
                      className={`text-[10px] font-mono ${
                        selectedCategory === 'all' ? 'text-surface/75' : 'text-text-muted'
                      }`}
                    >
                      {articles.length}
                    </span>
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
                            : 'bg-surface-subtle text-text-secondary hover:text-foreground hover:bg-border/40'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`text-[10px] font-mono ${
                            active ? 'text-surface/75' : 'text-text-muted'
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs text-text-muted">
                  <span>
                    <strong className="text-foreground font-semibold">{filteredArticles.length}</strong> bài viết
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Đặt lại
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border bg-surface overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] w-full bg-surface-subtle" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-4 w-20 bg-surface-subtle rounded" />
                    <div className="h-5 w-full bg-surface-subtle rounded" />
                    <div className="h-4 w-2/3 bg-surface-subtle rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface py-14 px-6 text-center space-y-2.5">
              <BookOpen className="mx-auto h-8 w-8 text-text-muted opacity-50" />
              <h3 className="text-sm font-bold text-foreground">
                {articles.length === 0
                  ? 'Chưa có bài viết nào được xuất bản'
                  : 'Không tìm thấy bài viết phù hợp'}
              </h3>
              <p className="text-xs text-text-secondary max-w-md mx-auto">
                {articles.length === 0
                  ? 'Các bài viết mới nhất từ đội ngũ NASH sẽ sớm được cập nhật tại đây.'
                  : 'Thử thay đổi từ khóa hoặc chọn lại danh mục khác.'}
              </p>
              {hasActiveFilters && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Xem tất cả bài viết
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Featured Lead Article */}
              {featuredArticle && (
                <Link
                  href={`/news/${featuredArticle.slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-border bg-surface overflow-hidden hover:border-primary/60 transition-colors"
                >
                  <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[280px] bg-surface-subtle overflow-hidden">
                    {featuredArticle.thumbnailUrl ? (
                      <Image
                        src={featuredArticle.thumbnailUrl}
                        alt={featuredArticle.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        sizes="(max-width: 1024px) 100vw, 58vw"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-text-muted">
                        <BookOpen className="h-10 w-10 opacity-30" />
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center rounded-md bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          {featuredArticle.category || 'Nổi bật'}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                          Bài viết mới nhất
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground group-hover:text-primary transition-colors leading-snug">
                        {featuredArticle.title}
                      </h2>

                      {featuredArticle.seoDescription && (
                        <p className="text-xs sm:text-sm text-text-secondary line-clamp-3 leading-relaxed">
                          {featuredArticle.seoDescription}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border/70 text-xs">
                      {featuredArticle.publishedAt ? (
                        <span className="inline-flex items-center gap-1.5 text-text-muted">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatPublishedDate(featuredArticle.publishedAt)}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                        Đọc bài viết <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Article Grid */}
              {paginatedArticles.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {paginatedArticles.map((a) => (
                    <Link
                      key={a.id}
                      href={`/news/${a.slug}`}
                      className="group flex flex-col rounded-xl border border-border bg-surface overflow-hidden hover:border-primary/60 transition-colors"
                    >
                      <div className="relative aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                        {a.thumbnailUrl ? (
                          <Image
                            src={a.thumbnailUrl}
                            alt={a.title}
                            fill
                            unoptimized
                            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-text-muted">
                            <BookOpen className="h-8 w-8 opacity-30" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-block rounded-md bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                              {a.category || 'Tin tức'}
                            </span>
                            {a.publishedAt && (
                              <span className="text-[11px] text-text-muted">
                                {formatPublishedDate(a.publishedAt)}
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {a.title}
                          </h3>

                          {a.seoDescription && (
                            <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                              {a.seoDescription}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-primary">
                          <span>Đọc tiếp</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <Pagination
                currentPage={page}
                totalItems={gridSource.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </div>
          )}

          {/* Conversion / Sales CTA Section */}
          <section className="rounded-xl border border-border bg-surface p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                Sẵn sàng triển khai dự án?
              </p>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
                Kết nối đúng chuyên gia công nghệ trong vài phút với NASH
              </h2>
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  100% kỹ năng kiểm định thực tế
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Đề xuất Top 3 minh bạch
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Hợp đồng &amp; thanh toán rõ ràng
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2.5">
              <Link
                href="/freelancers"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle px-4 py-2.5 text-xs font-semibold text-foreground transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-text-muted" />
                Xem chuyên gia
              </Link>
              <Link
                href="/register?role=client"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Đăng dự án miễn phí <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
