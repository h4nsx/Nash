import { useState, useEffect, useId } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiGetCached } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { FreelancerProfileModal } from '@/components/modals/FreelancerProfileModal';
import { OfferComposerModal } from '@/components/modals/OfferComposerModal';
import {
  Search,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Award,
  ChevronRight,
  Star,
  Send
} from 'lucide-react';

export interface PublicFreelancer {
  id: string;
  firstName: string;
  lastName: string;
  headline?: string;
  hourlyRate?: number;
  yearsOfExperience?: number;
  isAvailable: boolean;
  bio: string;
  averageRating?: number;
  reviewsCount?: number;
  verifiedSkills: string[];
  completedProjectsCount: number;
}

export interface Skill {
  id: string;
  name: string;
}

export const getStaticProps: GetStaticProps<{
  initialFreelancers: PublicFreelancer[];
  initialSkills: Skill[];
}> = async () => {
  const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
  const apiBase = serverOrigin
    ? `${serverOrigin}/api/v1`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  let initialFreelancers: PublicFreelancer[] = [];
  let initialSkills: Skill[] = [];

  try {
    const [flRes, skillRes] = await Promise.allSettled([
      fetch(`${apiBase}/users/freelancers`, { signal: AbortSignal.timeout(4000) }),
      fetch(`${apiBase}/skills`, { signal: AbortSignal.timeout(4000) }),
    ]);

    if (flRes.status === 'fulfilled' && flRes.value.ok) {
      const json = (await flRes.value.json()) as { success?: boolean; data?: PublicFreelancer[] };
      if (json.success && Array.isArray(json.data)) initialFreelancers = json.data;
    }

    if (skillRes.status === 'fulfilled' && skillRes.value.ok) {
      const json = (await skillRes.value.json()) as { success?: boolean; data?: Skill[] };
      if (json.success && Array.isArray(json.data)) initialSkills = json.data;
    }
  } catch {
    // Fallback to empty arrays if API is unreachable during build
  }

  return {
    props: { initialFreelancers, initialSkills },
    revalidate: 60,
  };
};

export default function FreelancersExplorePage({
  initialFreelancers = [],
  initialSkills = [],
}: {
  initialFreelancers?: PublicFreelancer[];
  initialSkills?: Skill[];
}) {
  const router = useRouter();
  const { user } = useAuth();
  const searchInputId = useId();

  const [freelancers, setFreelancers] = useState<PublicFreelancer[]>(initialFreelancers);
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [loading, setLoading] = useState(initialFreelancers.length === 0);
  const [error, setError] = useState<string | null>(null);

  // Filters & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [experienceFilter, setExperienceFilter] = useState<string>('all'); // 'all', '1-3', '3-5', '5+'
  const [inspectFreelancerId, setInspectFreelancerId] = useState<string | null>(null);
  const [inviteTarget, setInviteTarget] = useState<{ id: string; name: string } | null>(null);
  const [inviteBanner, setInviteBanner] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const fetchFreelancersAndSkills = async () => {
    try {
      setLoading(true);
      setError(null);

      const [freelancersRes, skillsRes] = await Promise.allSettled([
        apiGetCached<PublicFreelancer[]>('/users/freelancers', 60_000, { staleWhileRevalidate: true, persistPublic: true }),
        apiGetCached<Skill[]>('/skills', 300_000, { staleWhileRevalidate: true, persistPublic: true }),
      ]);

      if (freelancersRes.status === 'fulfilled' && freelancersRes.value.success && freelancersRes.value.data) {
        setFreelancers(freelancersRes.value.data);
      } else {
        setFreelancers([]);
      }

      if (skillsRes.status === 'fulfilled' && skillsRes.value.success && skillsRes.value.data) {
        setSkills(skillsRes.value.data);
      } else {
        setSkills([]);
      }
    } catch {
      setError('Không thể tải danh sách người làm vào lúc này.');
      setFreelancers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialFreelancers.length > 0 && initialSkills.length > 0) return;
    fetchFreelancersAndSkills();
  }, [initialFreelancers.length, initialSkills.length]);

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
    if (!val) return 'Thương lượng';
    return `${new Intl.NumberFormat('vi-VN').format(val)} đ/giờ`;
  };

  const filteredFreelancers = freelancers.filter((f) => {
    const fullName = `${f.lastName || ''} ${f.firstName || ''}`.toLowerCase();
    const bio = (f.bio || '').toLowerCase();
    const verifiedSkills = Array.isArray(f.verifiedSkills) ? f.verifiedSkills : [];
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      !query ||
      fullName.includes(query) ||
      bio.includes(query) ||
      verifiedSkills.some((s) => (s || '').toLowerCase().includes(query));

    if (!matchesSearch) return false;

    if (selectedSkill !== 'all') {
      const hasSkill = verifiedSkills.some(
        (s) => (s || '').toLowerCase() === selectedSkill.toLowerCase()
      );
      if (!hasSkill) return false;
    }

    if (experienceFilter === '1-3') {
      const exp = f.yearsOfExperience || 0;
      return exp >= 1 && exp <= 3;
    }
    if (experienceFilter === '3-5') {
      const exp = f.yearsOfExperience || 0;
      return exp >= 3 && exp <= 5;
    }
    if (experienceFilter === '5+') {
      const exp = f.yearsOfExperience || 0;
      return exp >= 5;
    }

    return true;
  });

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>Tìm Người Làm Phần Mềm Đã Xác Minh Kỹ Năng | NASH</title>
        <meta
          name="description"
          content="Khám phá các lập trình viên và chuyên gia kỹ thuật đã vượt qua bài kiểm tra năng lực độc lập tại NASH."
        />
      </Head>

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-8">
          
          {/* Header & Subtitle */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Nhân tài đã qua kiểm định độc lập
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Tìm người làm chuyên nghiệp
              </h1>
              <p className="mt-1.5 text-sm text-text-secondary max-w-2xl">
                100% kỹ năng hiển thị đều được xác thực qua bài test chuẩn hóa. Không tự nhận bừa, không thổi phồng CV.
              </p>
            </div>

            {/* Action button tailored by user role */}
            {user?.role === 'Client' ? (
              <Link
                href="/dashboard/client/projects"
                className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0 self-start md:self-auto"
              >
                Đăng dự án để ghép nối Top 3
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : user?.role === 'Freelancer' ? (
              <Link
                href="/dashboard/skills"
                className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0 self-start md:self-auto"
              >
                <Award className="h-4 w-4" /> Thi thêm kỹ năng vào hồ sơ
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/register?role=freelancer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface hover:bg-surface-subtle px-3.5 py-2.5 text-xs font-semibold text-foreground shadow-2xs transition-colors shrink-0"
                >
                  Gia nhập mạng lưới người làm
                </Link>
                <Link
                  href="/register?role=client"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0"
                >
                  Đăng dự án tìm người
                </Link>
              </div>
            )}
          </div>

          {/* Search & Filters Bar */}
          <div className="rounded-xl border border-border bg-surface p-4 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id={searchInputId}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  placeholder="Tìm theo tên người làm, chuyên môn (.NET, React, SQL, DevOps)..."
                  className="w-full rounded-lg border border-border bg-surface-subtle py-2 pl-10 pr-4 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
                />
              </div>

              {/* Skill Filter Dropdown */}
              <div className="w-full md:w-56">
                <select
                  value={selectedSkill}
                  onChange={(e) => { setSelectedSkill(e.target.value); setPage(1); }}
                  className="w-full rounded-lg border border-border bg-surface py-2 px-3 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs"
                >
                  <option value="all">Tất cả kỹ năng xác thực</option>
                  {skills.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience Range Filter */}
              <div className="w-full md:w-52">
                <select
                  value={experienceFilter}
                  onChange={(e) => { setExperienceFilter(e.target.value); setPage(1); }}
                  className="w-full rounded-lg border border-border bg-surface py-2 px-3 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs"
                >
                  <option value="all">Mọi mức kinh nghiệm</option>
                  <option value="1-3">1 - 3 năm kinh nghiệm</option>
                  <option value="3-5">3 - 5 năm kinh nghiệm</option>
                  <option value="5+">Trên 5 năm kinh nghiệm</option>
                </select>
              </div>
            </div>

            {/* Quick Active Filter Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60 text-2xs text-text-muted">
              <span>Đang lọc: <strong>{filteredFreelancers.length}</strong> người làm phù hợp</span>
              {(searchQuery || selectedSkill !== 'all' || experienceFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSkill('all');
                    setExperienceFilter('all');
                    setPage(1);
                  }}
                  className="text-primary hover:underline font-semibold ml-2 cursor-pointer"
                >
                  Xóa tất cả bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-danger-bg p-4 text-xs text-danger">
              {error}
            </div>
          )}

          {inviteBanner && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
              <span>{inviteBanner}</span>
              <Link href="/dashboard/matches" className="text-primary underline">
                Theo dõi trong Lời mời &amp; Bắt tay →
              </Link>
            </div>
          )}

          {/* Freelancers Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 rounded-xl border border-border bg-surface p-6 animate-pulse space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-surface-subtle" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 w-28 bg-surface-subtle rounded" />
                      <div className="h-3 w-16 bg-surface-subtle rounded" />
                    </div>
                  </div>
                  <div className="h-12 bg-surface-subtle rounded" />
                  <div className="h-6 bg-surface-subtle rounded" />
                </div>
              ))}
            </div>
          ) : filteredFreelancers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center space-y-3">
              <UserCheck className="mx-auto h-10 w-10 text-text-muted opacity-40" />
              <h3 className="text-base font-bold text-foreground">
                Chưa tìm thấy người làm phù hợp với tiêu chí lọc
              </h3>
              <p className="text-xs text-text-secondary max-w-md mx-auto">
                Hiện chưa có người làm nào khớp với bộ lọc kỹ năng hoặc từ khóa bạn vừa nhập.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSkill('all');
                    setExperienceFilter('all');
                  }}
                  className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                >
                  Xem toàn bộ danh sách
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginateItems(filteredFreelancers, page, pageSize).map((fl) => {
                const fullName = `${fl.lastName} ${fl.firstName}`.trim();
                const initial = (fl.lastName?.[0] || fl.firstName?.[0] || 'N').toUpperCase();

                return (
                  <div
                    key={fl.id}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-2xs hover:border-primary/60 hover:shadow-md transition-all"
                  >
                    <div className="space-y-4">
                      {/* Card Header: Avatar + Name/Headline + Availability Pill */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="relative shrink-0">
                            <div className="h-11 w-11 rounded-xl bg-navy-900 text-white font-bold text-sm flex items-center justify-center shadow-2xs">
                              {initial}
                            </div>
                            {fl.isAvailable && (
                              <span
                                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-emerald-500"
                                title="Sẵn sàng nhận việc"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                              {fullName}
                            </h3>
                            <p className="text-xs text-text-muted truncate mt-0.5">
                              {fl.headline || 'Lập trình viên'}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-tight border shrink-0 whitespace-nowrap ${
                            fl.isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-surface-subtle text-text-muted border-border'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              fl.isAvailable ? 'bg-emerald-500' : 'bg-zinc-400'
                            }`}
                          />
                          {fl.isAvailable ? 'Sẵn sàng' : 'Đang bận'}
                        </span>
                      </div>

                      {/* Key Metrics Row: Rate & Experience */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle/70 border border-border/60 px-3.5 py-2 text-xs">
                        <span className="text-text-secondary font-medium">
                          {fl.yearsOfExperience
                            ? `${fl.yearsOfExperience} năm kinh nghiệm`
                            : 'Kinh nghiệm: Mới'}
                        </span>
                        <span className="font-mono font-bold text-foreground leading-normal">
                          {formatCurrency(fl.hourlyRate)}
                        </span>
                      </div>

                      {/* Bio Snippet */}
                      <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed min-h-[2.5rem]">
                        {fl.bio || 'Chưa cập nhật phần tự giới thiệu. Kỹ năng được kiểm định qua hệ thống bài test chuẩn hóa của NASH.'}
                      </p>

                      {/* Verified Skills Tags */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted block">
                          Kỹ năng đã kiểm định ({fl.verifiedSkills.length})
                        </span>
                        {fl.verifiedSkills.length === 0 ? (
                          <div className="inline-flex items-center rounded-lg border border-dashed border-border bg-surface-subtle/50 px-2.5 py-1 text-[11px] text-text-muted">
                            Chưa có chứng chỉ bài thi
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {fl.verifiedSkills.slice(0, 3).map((skillName, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
                              >
                                <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />
                                {skillName}
                              </span>
                            ))}
                            {fl.verifiedSkills.length > 3 && (
                              <span className="rounded-lg bg-surface-subtle border border-border px-2 py-0.5 text-[11px] font-semibold text-text-muted">
                                +{fl.verifiedSkills.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-5 pt-3.5 border-t border-border/80 flex items-center justify-between gap-2">
                      <div className="text-xs text-text-muted flex items-center gap-2.5">
                        <span>
                          <strong className="text-foreground">{fl.completedProjectsCount}</strong> hợp đồng
                        </span>
                        {fl.reviewsCount != null && fl.reviewsCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {(fl.averageRating || 0).toFixed(1)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {user?.role === 'Client' && (
                          <button
                            type="button"
                            onClick={() =>
                              setInviteTarget({
                                id: fl.id,
                                name: fullName,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer"
                          >
                            <Send className="h-3 w-3" /> Mời
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInspectFreelancerId(fl.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
                        >
                          Xem nhanh
                        </button>
                        <Link
                          href={`/freelancers/${fl.id}`}
                          className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline"
                          title="Mở trang hồ sơ công khai"
                        >
                          Chi tiết <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
              <Pagination
                currentPage={page}
                totalItems={filteredFreelancers.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </div>
          )}

        </div>
      </main>

      <FreelancerProfileModal
        freelancerId={inspectFreelancerId}
        onClose={() => setInspectFreelancerId(null)}
        onInvite={
          user?.role === 'Client'
            ? (fl) => {
                setInspectFreelancerId(null);
                setInviteTarget(fl);
              }
            : undefined
        }
      />

      <OfferComposerModal
        isOpen={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        freelancer={inviteTarget}
        onSuccess={(invitedName, projectTitle) => {
          setInviteBanner(
            `Đã gửi lời mời hợp tác cho dự án "${projectTitle}" tới ${invitedName}!`
          );
        }}
      />
    </div>
  );
}

