import { useState, useEffect, useId } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiGetCached, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  Search,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  X,
  Plus
} from 'lucide-react';

export interface ProjectSkillRequirement {
  id: string;
  skillId: string;
  skillName: string;
  isMandatory: boolean;
  minimumExperienceYears?: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  pricingType?: number;
  scope?: number;
  budgetMin?: number;
  budgetMax?: number;
  hourlyRateMin?: number;
  hourlyRateMax?: number;
  startDate?: string;
  endDate?: string;
  status: number;
  createdAt: string;
  skillRequirements: ProjectSkillRequirement[];
}

export interface Skill {
  id: string;
  name: string;
}

export const getStaticProps: GetStaticProps<{
  initialProjects: Project[];
  initialSkills: Skill[];
}> = async () => {
  const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
  const apiBase = serverOrigin
    ? `${serverOrigin}/api/v1`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  let initialProjects: Project[] = [];
  let initialSkills: Skill[] = [];

  try {
    const [projRes, skillRes] = await Promise.allSettled([
      fetch(`${apiBase}/projects`, { signal: AbortSignal.timeout(4000) }),
      fetch(`${apiBase}/skills`, { signal: AbortSignal.timeout(4000) }),
    ]);

    if (projRes.status === 'fulfilled' && projRes.value.ok) {
      const json = (await projRes.value.json()) as { success?: boolean; data?: Project[] };
      if (json.success && Array.isArray(json.data)) initialProjects = json.data;
    }

    if (skillRes.status === 'fulfilled' && skillRes.value.ok) {
      const json = (await skillRes.value.json()) as { success?: boolean; data?: Skill[] };
      if (json.success && Array.isArray(json.data)) initialSkills = json.data;
    }
  } catch {
    // Fallback to empty arrays if API is unreachable during build
  }

  return {
    props: { initialProjects, initialSkills },
    revalidate: 60,
  };
};

export default function PublicProjectsPage({
  initialProjects = [],
  initialSkills = [],
}: {
  initialProjects?: Project[];
  initialSkills?: Skill[];
}) {
  const router = useRouter();
  const { user } = useAuth();
  const searchInputId = useId();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [budgetRange, setBudgetRange] = useState<string>('all'); // 'all', 'under_20m', '20m_50m', 'over_50m'
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchProjectsAndSkills = async () => {
    try {
      setLoading(true);
      setError(null);

      const [projectsRes, skillsRes] = await Promise.allSettled([
        apiGetCached<Project[]>('/projects', 60_000, { staleWhileRevalidate: true, persistPublic: true }),
        apiGetCached<Skill[]>('/skills', 300_000, { staleWhileRevalidate: true, persistPublic: true }),
      ]);

      if (projectsRes.status === 'fulfilled' && projectsRes.value.success && projectsRes.value.data) {
        setProjects(projectsRes.value.data);
      } else {
        setProjects([]);
      }

      if (skillsRes.status === 'fulfilled' && skillsRes.value.success && skillsRes.value.data) {
        setSkills(skillsRes.value.data);
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setError(err.error?.message || 'Không thể tải danh sách dự án.');
      } else {
        setError('Có lỗi xảy ra khi kết nối máy chủ.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialProjects.length > 0 && initialSkills.length > 0) return;
    fetchProjectsAndSkills();
  }, [initialProjects.length, initialSkills.length]);

  useEffect(() => {
    if (!router.isReady) return;
    if (typeof router.query.skill === 'string' && router.query.skill.trim()) {
      setSelectedSkill(router.query.skill.trim());
      setPage(1);
    }
    if (typeof router.query.search === 'string' && router.query.search.trim()) {
      setSearchQuery(router.query.search.trim());
      setPage(1);
    }
  }, [router.isReady, router.query.skill, router.query.search]);

  const formatCurrency = (val?: number) => {
    if (val == null) return 'Thỏa thuận';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(val);
  };

  const renderProjectPrice = (p: Project) => {
    if (p.pricingType === 1) {
      const min = p.hourlyRateMin != null ? `${new Intl.NumberFormat('vi-VN').format(p.hourlyRateMin)} ₫/giờ` : null;
      const max = p.hourlyRateMax != null ? `${new Intl.NumberFormat('vi-VN').format(p.hourlyRateMax)} ₫/giờ` : null;
      if (min && max) return `${min} – ${max}`;
      return max || min || 'Thỏa thuận';
    }
    if (p.budgetMin && p.budgetMax) {
      return `${formatCurrency(p.budgetMin)} – ${formatCurrency(p.budgetMax)}`;
    }
    return formatCurrency(p.budgetMax ?? p.budgetMin);
  };

  const getEstimatedTotalBudget = (p: Project) => {
    if (p.pricingType === 1) {
      const hours = p.scope === 0 ? 40 : p.scope === 2 ? 320 : 160;
      const rate = p.hourlyRateMax || p.hourlyRateMin || 0;
      return rate * hours;
    }
    return p.budgetMax || p.budgetMin || 0;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Filter Logic
  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.toLowerCase();
    const title = (project.title || '').toLowerCase();
    const desc = (project.description || '').toLowerCase();
    const reqs = Array.isArray(project.skillRequirements) ? project.skillRequirements : [];

    const matchesSearch =
      !query ||
      title.includes(query) ||
      desc.includes(query);

    const matchesSkill =
      selectedSkill === 'all' ||
      reqs.some(
        (r) => (r.skillName || '').toLowerCase() === selectedSkill.toLowerCase()
      );

    let matchesBudget = true;
    const max = getEstimatedTotalBudget(project);
    if (budgetRange === 'under_20m') matchesBudget = max < 20000000;
    else if (budgetRange === '20m_50m') matchesBudget = max >= 20000000 && max <= 50000000;
    else if (budgetRange === 'over_50m') matchesBudget = max > 50000000;

    return matchesSearch && matchesSkill && matchesBudget;
  });

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedSkill !== 'all' || budgetRange !== 'all');

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedSkill('all');
    setBudgetRange('all');
    setPage(1);
  };

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Khám phá dự án & Việc làm | NASH</title>
        <meta
          name="description"
          content="Khám phá các dự án phần mềm minh bạch, chuẩn kỹ năng xác thực và hợp đồng trực tiếp tại NASH."
        />
      </Head>

      {/* Clean Top Header Band */}
      <section className="border-b border-border bg-surface px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>{projects.length} dự án đang mở tuyển</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Khám phá dự án
              </h1>
              <p className="text-sm text-text-secondary max-w-xl">
                Yêu cầu kỹ năng rõ ràng, ngân sách minh bạch và nghiệm thu trực tiếp theo từng cột mốc.
              </p>
            </div>

            {/* Role-aware CTA */}
            {user?.role === 'Freelancer' ? (
              <Link
                href="/dashboard/skills"
                className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0 self-start md:self-auto"
              >
                <Sparkles className="h-4 w-4" /> Làm bài test kỹ năng
              </Link>
            ) : user?.role === 'Client' ? (
              <Link
                href="/dashboard/client/projects"
                className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0 self-start md:self-auto"
              >
                <Plus className="h-4 w-4" /> Đăng dự án mới
              </Link>
            ) : (
              <div className="flex items-center gap-2 self-start md:self-auto">
                <Link
                  href="/register?role=freelancer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface hover:bg-surface-subtle px-4 py-2.5 text-xs font-semibold text-foreground transition-colors shrink-0"
                >
                  Ứng tuyển làm việc
                </Link>
                <Link
                  href="/register?role=client"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0"
                >
                  <Plus className="h-4 w-4" /> Đăng dự án
                </Link>
              </div>
            )}
          </div>

          {/* Clean Full-Width Search Input */}
          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              id={searchInputId}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên dự án, công nghệ (.NET, React, Flutter, Figma...)"
              className="w-full rounded-xl border border-border bg-surface-subtle/60 py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground cursor-pointer"
                aria-label="Xóa từ khóa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main 2-Column Marketplace Layout */}
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Filter Sidebar (3 cols) */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
            <div className="rounded-xl border border-border bg-surface p-5 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Bộ lọc
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-2xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Đặt lại
                  </button>
                )}
              </div>

              {/* Budget Filter */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-foreground">
                  Mức ngân sách
                </label>
                <div className="space-y-1.5">
                  {[
                    { value: 'all', label: 'Mọi mức ngân sách' },
                    { value: 'under_20m', label: 'Dưới 20 triệu' },
                    { value: '20m_50m', label: '20 – 50 triệu' },
                    { value: 'over_50m', label: 'Trên 50 triệu' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setBudgetRange(opt.value);
                        setPage(1);
                      }}
                      className={`w-full text-left rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        budgetRange === opt.value
                          ? 'bg-primary-soft text-primary font-semibold'
                          : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Skill Filter */}
              <div className="space-y-2 pt-3 border-t border-border">
                <label className="block text-xs font-semibold text-foreground">
                  Kỹ năng yêu cầu
                </label>
                <CustomSelect
                  value={selectedSkill}
                  onChange={(next) => {
                    setSelectedSkill(next);
                    setPage(1);
                  }}
                  searchable
                  searchPlaceholder="Tìm kỹ năng..."
                  options={[
                    { value: 'all', label: 'Tất cả kỹ năng' },
                    ...skills.map((s) => ({ value: s.name, label: s.name })),
                  ]}
                />

                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {['C# .NET', 'ReactJS', 'PostgreSQL', 'Next.js & TypeScript'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSelectedSkill(selectedSkill === tag ? 'all' : tag);
                        setPage(1);
                      }}
                      className={`rounded-md px-2 py-1 text-3xs font-medium border transition-colors cursor-pointer ${
                        selectedSkill === tag
                          ? 'border-primary bg-primary text-white'
                          : 'border-border bg-surface-subtle text-text-secondary hover:text-foreground'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Project Feed (9 cols) */}
          <div className="lg:col-span-9 space-y-4">
            {/* Result Summary Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
              <span>
                Hiển thị <strong className="text-foreground">{filteredProjects.length}</strong> dự án phù hợp
              </span>
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedSkill !== 'all' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary">
                      {selectedSkill}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkill('all');
                          setPage(1);
                        }}
                        className="hover:opacity-70 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {budgetRange !== 'all' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary">
                      {budgetRange === 'under_20m'
                        ? 'Dưới 20 triệu'
                        : budgetRange === '20m_50m'
                        ? '20 – 50 triệu'
                        : 'Trên 50 triệu'}
                      <button
                        type="button"
                        onClick={() => {
                          setBudgetRange('all');
                          setPage(1);
                        }}
                        className="hover:opacity-70 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>

            {loading ? (
              <div className="rounded-xl border border-border bg-surface p-16 text-center text-xs text-text-muted">
                <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Đang tải danh sách dự án...
              </div>
            ) : error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-xs text-rose-800">
                {error}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-14 text-center space-y-3">
                <Briefcase className="h-9 w-9 text-text-muted opacity-40 mx-auto" />
                <h3 className="text-sm font-bold text-foreground">
                  {projects.length === 0 ? 'Hiện tại chưa có dự án nào đang tuyển' : 'Không tìm thấy dự án phù hợp'}
                </h3>
                <p className="text-xs text-text-secondary max-w-sm mx-auto">
                  {projects.length === 0
                    ? 'Các dự án mới từ khách hàng sẽ được hiển thị tại đây ngay khi xuất bản.'
                    : 'Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc để xem thêm dự án.'}
                </p>
                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="rounded-lg border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    Đặt lại bộ lọc
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3.5">
                  {paginateItems(filteredProjects, page, pageSize).map((project) => (
                    <article
                      key={project.id}
                      className="group rounded-xl border border-border bg-surface p-5 sm:p-6 transition-all hover:border-primary/40 hover:shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-2xs text-text-muted">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Đang tuyển
                            </span>
                            <span>Đăng ngày {formatDate(project.createdAt)}</span>
                            {project.endDate && (
                              <>
                                <span>·</span>
                                <span>Hạn: {formatDate(project.endDate)}</span>
                              </>
                            )}
                          </div>

                          <h2
                            onClick={() => setSelectedProject(project)}
                            className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors cursor-pointer leading-snug"
                          >
                            {project.title}
                          </h2>

                          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2">
                            {project.description}
                          </p>
                        </div>

                        {/* Price Block */}
                        <div className="text-left sm:text-right shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-border">
                          <span className="text-2xs font-medium text-text-muted block">
                            {project.pricingType === 1 ? 'Theo giờ' : 'Ngân sách trọn gói'}
                          </span>
                          <div className="mt-0.5 text-sm sm:text-base font-extrabold text-foreground font-mono">
                            {renderProjectPrice(project)}
                          </div>
                        </div>
                      </div>

                      {/* Skills & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3.5 border-t border-border/80">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.skillRequirements.map((req) => (
                            <span
                              key={req.id}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-2xs font-medium border ${
                                req.isMandatory
                                  ? 'bg-primary-soft/60 text-primary border-primary/20 font-semibold'
                                  : 'bg-surface-subtle text-text-secondary border-border'
                              }`}
                            >
                              {req.isMandatory && <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />}
                              {req.skillName}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle transition-colors cursor-pointer"
                          >
                            Xem nhanh
                          </button>
                          <Link
                            href={
                              user?.role === 'Freelancer'
                                ? `/projects/${project.id}`
                                : user?.role === 'Client'
                                ? '/dashboard/client/projects'
                                : '/register?role=freelancer'
                            }
                            className="rounded-lg bg-primary hover:bg-primary-hover px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors"
                          >
                            {user?.role === 'Freelancer'
                              ? 'Kiểm tra điều kiện Match'
                              : user?.role === 'Client'
                              ? 'Quản lý dự án'
                              : 'Nhận dự án này'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <Pagination
                  currentPage={page}
                  totalItems={filteredProjects.length}
                  pageSize={pageSize}
                  onPageChange={setPage}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-xl animate-in fade-in zoom-in-95 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
              <div>
                <span className="text-2xs font-semibold text-primary uppercase tracking-wider">Chi tiết công việc</span>
                <h3 className="text-lg font-bold text-foreground mt-0.5">{selectedProject.title}</h3>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="p-1 rounded-lg text-text-muted hover:text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-surface-subtle border border-border text-xs">
              <div>
                <span className="text-2xs text-text-muted block">
                  {selectedProject.pricingType === 1 ? 'Mức thù lao theo giờ' : 'Ngân sách dự kiến'}
                </span>
                <span className="font-bold font-mono text-sm text-primary">
                  {renderProjectPrice(selectedProject)}
                </span>
              </div>
              <div>
                <span className="text-2xs text-text-muted block">Thời hạn hoàn thành</span>
                <span className="font-bold text-foreground">
                  {formatDate(selectedProject.endDate) || 'Thỏa thuận theo tiến độ'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Mô tả công việc & Phạm vi</h4>
              <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                {selectedProject.description}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Kỹ năng bắt buộc & kiểm định</h4>
              <div className="space-y-2">
                {selectedProject.skillRequirements.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-surface text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className={`h-4 w-4 ${req.isMandatory ? 'text-primary' : 'text-text-muted'}`} />
                      <span className="font-semibold text-foreground">{req.skillName}</span>
                    </div>
                    <span className="text-2xs text-text-muted">
                      {req.isMandatory ? 'Bắt buộc đạt bài test' : 'Kỹ năng ưu tiên'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border">
              <Link
                href={`/projects/${selectedProject.id}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Mở trang chi tiết ↗
              </Link>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                >
                  Đóng
                </button>
                {user?.role === 'Freelancer' ? (
                  <Link
                    href="/dashboard/skills"
                    className="rounded-lg bg-primary hover:bg-primary-hover px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
                  >
                    Kiểm tra kỹ năng để nhận ghép nối
                  </Link>
                ) : user?.role === 'Client' ? (
                  <Link
                    href="/dashboard/client/projects"
                    className="rounded-lg bg-primary hover:bg-primary-hover px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
                  >
                    Quản lý dự án của tôi
                  </Link>
                ) : (
                  <Link
                    href="/register?role=freelancer"
                    className="rounded-lg bg-primary hover:bg-primary-hover px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
                  >
                    Đăng ký để nhận ghép nối Top 3
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

