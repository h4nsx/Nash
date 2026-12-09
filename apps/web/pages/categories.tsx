import { useState, useEffect, useId, useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { apiGetCached } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  Search,
  Layers,
  Award,
  Briefcase,
  Users,
  ArrowRight,
  CheckCircle2,
  X,
  RotateCcw,
} from 'lucide-react';

export interface SkillCategoryOverview {
  id: string;
  name: string;
  description: string;
  hasTest: boolean;
  verifiedFreelancersCount: number;
  activeProjectsCount: number;
}

type QuickFilter = 'all' | 'has_projects' | 'has_freelancers' | 'has_test';
type SortOption = 'popular' | 'projects_desc' | 'freelancers_desc' | 'name_asc';

export const getStaticProps: GetStaticProps<{
  initialCategories: SkillCategoryOverview[];
}> = async () => {
  const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
  const apiBase = serverOrigin
    ? `${serverOrigin}/api/v1`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  let initialCategories: SkillCategoryOverview[] = [];

  try {
    const res = await fetch(`${apiBase}/skills/categories-overview`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: SkillCategoryOverview[] };
      if (json.success && Array.isArray(json.data)) initialCategories = json.data;
    }
  } catch {
    // Fallback to empty array if API is unreachable during build
  }

  return {
    props: { initialCategories },
    revalidate: 60,
  };
};

export default function CategoriesPage({
  initialCategories = [],
}: {
  initialCategories?: SkillCategoryOverview[];
}) {
  const { user } = useAuth();
  const searchInputId = useId();

  const [categories, setCategories] = useState<SkillCategoryOverview[]>(initialCategories);
  const [loading, setLoading] = useState(initialCategories.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await apiGetCached<SkillCategoryOverview[]>('/skills/categories-overview', 300_000, {
        staleWhileRevalidate: true,
        persistPublic: true,
      });
      if (res.success && res.data && res.data.length > 0) {
        setCategories(res.data);
        return;
      }

      const skillsRes = await apiGetCached<Array<{ id: string; name: string; description?: string }>>('/skills', 300_000, {
        staleWhileRevalidate: true,
        persistPublic: true,
      });
      if (skillsRes.success && skillsRes.data) {
        setCategories(
          skillsRes.data.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description || 'Kỹ năng nền tảng trong phát triển phần mềm.',
            hasTest: true,
            verifiedFreelancersCount: 0,
            activeProjectsCount: 0,
          }))
        );
      } else {
        setCategories([]);
      }
    } catch {
      try {
        const skillsRes = await apiGetCached<Array<{ id: string; name: string; description?: string }>>('/skills', 300_000, {
          staleWhileRevalidate: true,
          persistPublic: true,
        });
        if (skillsRes.success && skillsRes.data) {
          setCategories(
            skillsRes.data.map((s) => ({
              id: s.id,
              name: s.name,
              description: s.description || 'Kỹ năng nền tảng trong phát triển phần mềm.',
              hasTest: true,
              verifiedFreelancersCount: 0,
              activeProjectsCount: 0,
            }))
          );
          return;
        }
      } catch {
        // Ignore secondary error
      }
      setError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại dịch vụ backend.');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCategories.length > 0) return;
    fetchCategories();
  }, [initialCategories.length]);

  const counts = useMemo(() => {
    return {
      all: categories.length,
      has_projects: categories.filter((c) => c.activeProjectsCount > 0).length,
      has_freelancers: categories.filter((c) => c.verifiedFreelancersCount > 0).length,
      has_test: categories.filter((c) => c.hasTest).length,
      totalProjects: categories.reduce((sum, c) => sum + c.activeProjectsCount, 0),
      totalFreelancers: categories.reduce((sum, c) => sum + c.verifiedFreelancersCount, 0),
    };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const filtered = categories.filter((c) => {
      if (
        query &&
        !(c.name || '').toLowerCase().includes(query) &&
        !(c.description || '').toLowerCase().includes(query)
      ) {
        return false;
      }
      if (quickFilter === 'has_projects' && c.activeProjectsCount <= 0) return false;
      if (quickFilter === 'has_freelancers' && c.verifiedFreelancersCount <= 0) return false;
      if (quickFilter === 'has_test' && !c.hasTest) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'projects_desc') {
        return b.activeProjectsCount - a.activeProjectsCount || a.name.localeCompare(b.name, 'vi');
      }
      if (sortBy === 'freelancers_desc') {
        return b.verifiedFreelancersCount - a.verifiedFreelancersCount || a.name.localeCompare(b.name, 'vi');
      }
      if (sortBy === 'name_asc') {
        return a.name.localeCompare(b.name, 'vi');
      }
      // 'popular': combined demand & verified supply
      const scoreB = b.activeProjectsCount * 2 + b.verifiedFreelancersCount;
      const scoreA = a.activeProjectsCount * 2 + a.verifiedFreelancersCount;
      return scoreB - scoreA || a.name.localeCompare(b.name, 'vi');
    });
  }, [categories, searchQuery, quickFilter, sortBy]);

  const hasActiveFilters = searchQuery.trim().length > 0 || quickFilter !== 'all' || sortBy !== 'popular';

  const resetFilters = () => {
    setSearchQuery('');
    setQuickFilter('all');
    setSortBy('popular');
    setPage(1);
  };

  const paginatedCategories = paginateItems(filteredCategories, page, pageSize);

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Danh Mục Kỹ Năng &amp; Lĩnh Vực Chuyên Môn | NASH</title>
        <meta
          name="description"
          content="Khám phá các danh mục công nghệ và kỹ năng phần mềm đã được kiểm định năng lực thực tế tại NASH."
        />
      </Head>

      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header & Inline Metrics */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-border">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                Hệ thống kỹ năng chuẩn hóa
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Danh mục kỹ năng
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Chọn một kỹ năng để xem ngay dự án đang tuyển hoặc chuyên gia đã vượt qua bài kiểm định năng lực.
              </p>
            </div>

            <div className="flex items-center divide-x divide-border rounded-xl border border-border bg-surface shrink-0 self-start lg:self-auto">
              <div className="px-4 py-2.5 text-center min-w-[88px]">
                <span className="block text-base font-bold text-foreground font-mono">
                  {loading ? '—' : counts.all}
                </span>
                <span className="text-[11px] text-text-muted">Kỹ năng</span>
              </div>
              <div className="px-4 py-2.5 text-center min-w-[96px]">
                <span className="block text-base font-bold text-foreground font-mono">
                  {loading ? '—' : counts.totalProjects}
                </span>
                <span className="text-[11px] text-text-muted">Dự án mở</span>
              </div>
              <div className="px-4 py-2.5 text-center min-w-[104px]">
                <span className="block text-base font-bold text-foreground font-mono">
                  {loading ? '—' : counts.totalFreelancers}
                </span>
                <span className="text-[11px] text-text-muted">Đã xác thực</span>
              </div>
            </div>
          </div>

          {/* Search, Filter Pills & Sort Toolbar */}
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
                  placeholder="Tìm kỹ năng (VD: React, .NET, TypeScript, Docker, SQL...)"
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

              <div className="w-full sm:w-52 shrink-0">
                <CustomSelect
                  value={sortBy}
                  onChange={(val) => {
                    setSortBy(val as SortOption);
                    setPage(1);
                  }}
                  options={[
                    { value: 'popular', label: 'Sắp xếp: Phổ biến nhất' },
                    { value: 'projects_desc', label: 'Nhiều dự án nhất' },
                    { value: 'freelancers_desc', label: 'Nhiều chuyên gia nhất' },
                    { value: 'name_asc', label: 'Tên A → Z' },
                  ]}
                  ariaLabel="Sắp xếp danh mục kỹ năng"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'all', label: 'Tất cả', count: counts.all },
                    { key: 'has_projects', label: 'Đang có dự án', count: counts.has_projects },
                    { key: 'has_freelancers', label: 'Có chuyên gia', count: counts.has_freelancers },
                    { key: 'has_test', label: 'Có bài test', count: counts.has_test },
                  ] as Array<{ key: QuickFilter; label: string; count: number }>
                ).map((pill) => {
                  const active = quickFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => {
                        setQuickFilter(pill.key);
                        setPage(1);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-foreground text-surface'
                          : 'bg-surface-subtle text-text-secondary hover:text-foreground hover:bg-border/40'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          active ? 'text-surface/75' : 'text-text-muted'
                        }`}
                      >
                        {loading ? '–' : pill.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-text-muted">
                <span>
                  Hiển thị <strong className="text-foreground font-semibold">{filteredCategories.length}</strong> kỹ năng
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
          </div>

          {/* Error Notice */}
          {error && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-danger-bg px-4 py-3 text-xs text-danger">
              <span>{error}</span>
              <button
                type="button"
                onClick={fetchCategories}
                className="font-semibold underline shrink-0 cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Categories Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-xl border border-border bg-surface p-5 animate-pulse flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-32 bg-surface-subtle rounded" />
                      <div className="h-4 w-16 bg-surface-subtle rounded-full" />
                    </div>
                    <div className="h-8 bg-surface-subtle rounded" />
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-border/60">
                    <div className="h-7 flex-1 bg-surface-subtle rounded-lg" />
                    <div className="h-7 flex-1 bg-surface-subtle rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface py-12 px-6 text-center space-y-2.5">
              <Layers className="mx-auto h-8 w-8 text-text-muted opacity-50" />
              <h3 className="text-sm font-bold text-foreground">
                Không tìm thấy kỹ năng phù hợp
              </h3>
              <p className="text-xs text-text-secondary max-w-md mx-auto">
                {searchQuery
                  ? `Chưa có kỹ năng nào khớp với từ khóa "${searchQuery}" và bộ lọc hiện tại.`
                  : 'Chưa có kỹ năng nào khớp với bộ lọc hiện tại.'}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Xem tất cả kỹ năng
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedCategories.map((cat) => (
                  <article
                    key={cat.id}
                    className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 hover:border-primary/60 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                          {cat.name}
                        </h2>
                        {cat.hasTest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shrink-0">
                            <CheckCircle2 className="h-3 w-3" /> Có bài test
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed min-h-[2.4rem]">
                        {cat.description || 'Kỹ năng chuyên môn được kiểm định qua hệ thống đánh giá năng lực của NASH.'}
                      </p>

                      <div className="flex items-center gap-4 pt-1 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-text-muted">
                          <Briefcase className="h-3.5 w-3.5 text-text-muted" />
                          <strong
                            className={`font-mono ${
                              cat.activeProjectsCount > 0 ? 'text-foreground' : 'text-text-muted font-medium'
                            }`}
                          >
                            {cat.activeProjectsCount}
                          </strong>
                          <span>dự án</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-text-muted">
                          <Users className="h-3.5 w-3.5 text-text-muted" />
                          <strong
                            className={`font-mono ${
                              cat.verifiedFreelancersCount > 0 ? 'text-foreground' : 'text-text-muted font-medium'
                            }`}
                          >
                            {cat.verifiedFreelancersCount}
                          </strong>
                          <span>chuyên gia</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-border/70 grid grid-cols-2 gap-2">
                      <Link
                        href={`/projects?skill=${encodeURIComponent(cat.name)}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle hover:border-foreground/20 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors"
                      >
                        <Briefcase className="h-3.5 w-3.5 text-text-muted" />
                        <span>Việc làm</span>
                      </Link>
                      <Link
                        href={`/freelancers?skill=${encodeURIComponent(cat.name)}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary/25 bg-primary-soft/40 hover:bg-primary hover:text-white hover:border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>Chuyên gia</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                currentPage={page}
                totalItems={filteredCategories.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </div>
          )}

          {/* Clean Flat Bottom CTA */}
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground">
                Xác thực kỹ năng để được ưu tiên đề xuất trong Smart Match
              </h3>
              <p className="text-xs text-text-secondary max-w-2xl leading-relaxed">
                Hoàn thành bài kiểm tra năng lực kỹ thuật chấm điểm tự động để nhận huy hiệu xác thực trên hồ sơ của bạn.
              </p>
            </div>

            <div className="shrink-0">
              {user?.role === 'Freelancer' ? (
                <Link
                  href="/dashboard/skills"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  <Award className="h-4 w-4" /> Làm bài test ngay
                </Link>
              ) : (
                <Link
                  href="/register?role=freelancer"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  Đăng ký làm bài test <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
