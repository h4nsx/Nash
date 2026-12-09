import { useState, useEffect, useMemo, useId } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { apiGetCached } from '@/lib/api/client';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import {
  Search,
  X,
  BookOpen,
  FileText,
  ArrowRight,
  HelpCircle,
  MessageSquare,
  Briefcase,
  Award,
  RotateCcw,
} from 'lucide-react';

interface PageItem {
  id: string;
  title: string;
  slug: string;
  pageType: string;
}

export default function DocsIndexPage() {
  const searchInputId = useId();
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGetCached<PageItem[]>('/cms/pages?pageType=Docs', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setPages(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return pages;
    return pages.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.slug || '').toLowerCase().includes(q)
    );
  }, [pages, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Tài liệu hướng dẫn | NASH</title>
        <meta
          name="description"
          content="Trung tâm tài liệu hướng dẫn sử dụng nền tảng NASH cho khách hàng doanh nghiệp và chuyên gia công nghệ."
        />
      </Head>

      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header + Search */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-border">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                NASH Documentation
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Trung tâm tài liệu hướng dẫn
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Tìm hiểu quy trình kiểm định kỹ năng, thuật toán Smart Match, ký kết hợp đồng và thanh toán trên NASH.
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
                  placeholder="Tìm tài liệu hướng dẫn..."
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

          {/* Quick-Start Shortcuts */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/projects"
              className="group rounded-xl border border-border bg-surface p-5 hover:border-primary/60 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Briefcase className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Dành cho Khách hàng
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Đăng dự án chuẩn hóa, nhận Top 3 ứng viên Smart Match và gửi hợp đồng điện tử.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Khám phá dự án <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

            <Link
              href="/categories"
              className="group rounded-xl border border-border bg-surface p-5 hover:border-primary/60 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Award className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Dành cho Chuyên gia
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Xác thực kỹ năng qua bài test thực tế để nhận huy hiệu và tăng tỷ lệ khớp lệnh.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Xem danh mục kỹ năng <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

            <Link
              href="/faq"
              className="group rounded-xl border border-border bg-surface p-5 hover:border-primary/60 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-foreground">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                  Câu hỏi thường gặp
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Giải đáp nhanh các thắc mắc về tài khoản, phí dịch vụ, bảo mật và đối soát.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Xem FAQ <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          </section>

          {/* Documentation Directory */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Danh mục tài liệu ({loading ? '—' : filteredPages.length})
                </h2>
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Xóa bộ lọc
                </button>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 rounded-xl border border-border bg-surface p-5 animate-pulse space-y-2.5"
                  >
                    <div className="h-4 w-48 bg-surface-subtle rounded" />
                    <div className="h-3 w-32 bg-surface-subtle rounded" />
                  </div>
                ))}
              </div>
            ) : filteredPages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface py-12 px-6 text-center space-y-2.5">
                <FileText className="mx-auto h-8 w-8 text-text-muted opacity-50" />
                <h3 className="text-sm font-bold text-foreground">
                  {pages.length === 0 ? 'Chưa có tài liệu nào được xuất bản' : 'Không tìm thấy tài liệu phù hợp'}
                </h3>
                <p className="text-xs text-text-secondary max-w-md mx-auto">
                  {pages.length === 0
                    ? 'Đội ngũ NASH đang cập nhật thêm tài liệu hướng dẫn chi tiết.'
                    : `Không có tài liệu nào khớp với từ khóa "${searchQuery}".`}
                </p>
                {searchQuery && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Xem toàn bộ tài liệu
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {paginateItems(filteredPages, page, pageSize).map((p, idx) => (
                    <Link
                      key={p.id}
                      href={`/docs/${p.slug}`}
                      className="group flex items-start justify-between gap-4 rounded-xl border border-border bg-surface p-5 hover:border-primary/60 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-subtle text-xs font-mono font-bold text-text-secondary group-hover:border-primary/30 group-hover:bg-primary-soft group-hover:text-primary transition-colors">
                          {String((page - 1) * pageSize + idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                            {p.title}
                          </h3>
                          <p className="text-[11px] font-mono text-text-muted truncate">
                            /docs/{p.slug}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                    </Link>
                  ))}
                </div>
                <Pagination
                  currentPage={page}
                  totalItems={filteredPages.length}
                  pageSize={pageSize}
                  onPageChange={setPage}
                />
              </div>
            )}
          </section>

          {/* Bottom Support Bar */}
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-foreground">
                Chưa tìm thấy thông tin bạn cần?
              </h2>
              <p className="text-xs text-text-secondary">
                Đội ngũ hỗ trợ của NASH luôn sẵn sàng giải đáp trực tiếp cho bạn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-foreground transition-colors"
              >
                <HelpCircle className="h-3.5 w-3.5 text-text-muted" /> Xem FAQ
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Liên hệ hỗ trợ
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
