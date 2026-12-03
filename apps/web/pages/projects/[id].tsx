import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Layers,
  Paperclip,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface ProjectSkillRequirement {
  id: string;
  skillId: string;
  skillName: string;
  isMandatory: boolean;
  minimumExperienceYears?: number;
}

interface ProjectDetail {
  id: string;
  title: string;
  description: string;
  category?: string;
  subCategory?: string;
  pricingType: number; // 0: FixedPrice, 1: Hourly
  budgetMin?: number;
  budgetMax?: number;
  hourlyRateMin?: number;
  hourlyRateMax?: number;
  scope: number;
  experienceLevel: number;
  locationPreference?: string;
  preferredLanguage?: string;
  startDate?: string;
  endDate?: string;
  fileAttachments?: string[];
  status: number;
  createdAt: string;
  skillRequirements: ProjectSkillRequirement[];
}

interface VerifiedSkill {
  id: string;
  skillId: string;
  skillName: string;
}

const formatVnd = (val?: number | null) => {
  if (val == null) return 'Thỏa thuận';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const formatHourlyVnd = (val?: number | null) => {
  if (val == null) return 'Thỏa thuận';
  return `${new Intl.NumberFormat('vi-VN').format(val)} ₫/giờ`;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return 'Linh hoạt';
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

export default function PublicProjectDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [verifiedSkills, setVerifiedSkills] = useState<VerifiedSkill[]>([]);
  const [freelancerMeta, setFreelancerMeta] = useState<{
    isAvailable: boolean;
    yearsOfExperience?: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!router.isReady || typeof id !== 'string') return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient<ProjectDetail>(`/projects/${id}`);
        if (res.success && res.data) {
          setProject(res.data);
        } else {
          setError(res.message || 'Không tìm thấy dự án.');
        }
      } catch (err: unknown) {
        setError(
          err instanceof ApiException ? err.error.message : 'Không thể tải thông tin dự án.'
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router.isReady, id]);

  useEffect(() => {
    if (user?.role !== 'Freelancer') return;
    apiClient<VerifiedSkill[]>('/skills/me/verified')
      .then((res) => {
        if (res.success && res.data) setVerifiedSkills(res.data);
      })
      .catch(() => {});
    apiClient<{ isAvailable: boolean; yearsOfExperience?: number | null }>('/users/me/profile')
      .then((res) => {
        if (res.success && res.data) setFreelancerMeta(res.data);
      })
      .catch(() => {});
  }, [user?.role]);

  const isEligible = (() => {
    if (!project) return false;
    if (freelancerMeta && !freelancerMeta.isAvailable) return false;
    const mandatory = project.skillRequirements.filter((r) => r.isMandatory);
    if (mandatory.length === 0) return true;
    return mandatory.every((req) => {
      const hasSkill = verifiedSkills.some(
        (vs) => vs.skillName.toLowerCase() === req.skillName.toLowerCase()
      );
      if (!hasSkill) return false;
      if (req.minimumExperienceYears && req.minimumExperienceYears > 0) {
        if (
          freelancerMeta == null ||
          freelancerMeta.yearsOfExperience == null ||
          freelancerMeta.yearsOfExperience < req.minimumExperienceYears
        ) {
          return false;
        }
      }
      return true;
    });
  })();

  const budgetDisplay = project
    ? project.pricingType === 1
      ? `${formatHourlyVnd(project.hourlyRateMin)} – ${formatHourlyVnd(project.hourlyRateMax)}`
      : `${formatVnd(project.budgetMin)} – ${formatVnd(project.budgetMax)}`
    : '';

  const experienceLabel =
    project?.experienceLevel === 2
      ? 'Chuyên gia (Expert)'
      : project?.experienceLevel === 0
      ? 'Cơ bản (Entry)'
      : 'Trung cấp (Intermediate)';

  const scopeLabel =
    project?.scope === 2 ? 'Quy mô lớn' : project?.scope === 0 ? 'Quy mô nhỏ' : 'Quy mô vừa';

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>{project ? `${project.title} | Dự án NASH` : 'Chi tiết dự án | NASH'}</title>
        <meta
          name="description"
          content={project?.description?.slice(0, 155) || 'Chi tiết dự án phần mềm trên nền tảng NASH.'}
        />
      </Head>

      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Quay lại danh sách dự án
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center text-xs text-text-muted">
            Đang tải thông tin dự án...
          </div>
        ) : error || !project ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-rose-800">{error || 'Dự án không tồn tại.'}</p>
            <Link href="/projects" className="inline-block text-xs font-semibold text-primary hover:underline">
              Khám phá các dự án đang tuyển →
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold leading-tight text-primary whitespace-nowrap">
                  <Sparkles className="h-3.5 w-3.5" />
                  {project.category || 'Công nghệ thông tin'}
                </span>
                {project.status === 2 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Đang tuyển ứng viên
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                {project.title}
              </h1>

              {/* Key Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-border bg-surface-subtle/60 p-4 text-xs">
                <div>
                  <span className="text-2xs text-text-muted block">Ngân sách dự kiến</span>
                  <span className="font-mono font-bold text-foreground mt-0.5 block">{budgetDisplay}</span>
                </div>
                <div>
                  <span className="text-2xs text-text-muted block">Thời hạn thực hiện</span>
                  <span className="font-semibold text-foreground mt-0.5 inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-text-muted shrink-0" />
                    {formatDate(project.startDate)} – {formatDate(project.endDate)}
                  </span>
                </div>
                <div>
                  <span className="text-2xs text-text-muted block">Trình độ yêu cầu</span>
                  <span className="font-semibold text-foreground mt-0.5 inline-flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-text-muted shrink-0" />
                    {experienceLabel}
                  </span>
                </div>
                <div>
                  <span className="text-2xs text-text-muted block">Quy mô &amp; Hình thức</span>
                  <span className="font-semibold text-foreground mt-0.5 inline-flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-text-muted shrink-0" />
                    {scopeLabel} • {project.locationPreference || 'Từ xa'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 pt-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Mô tả chi tiết công việc
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              {/* Attachments */}
              {project.fileAttachments && project.fileAttachments.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Tài liệu đặc tả đính kèm ({project.fileAttachments.length})
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.fileAttachments.map((fileUrl, idx) => (
                      <a
                        key={idx}
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        Tài liệu #{idx + 1}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Skill Requirements */}
              <div className="space-y-3 pt-3 border-t border-border">
                <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Kỹ năng yêu cầu &amp; Kiểm định ({project.skillRequirements.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {project.skillRequirements.map((req) => {
                    const hasVerified = verifiedSkills.some(
                      (vs) => vs.skillName.toLowerCase() === req.skillName.toLowerCase()
                    );
                    return (
                      <div
                        key={req.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                          hasVerified
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-border bg-surface'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              hasVerified
                                ? 'text-emerald-600'
                                : req.isMandatory
                                ? 'text-primary'
                                : 'text-text-muted'
                            }`}
                          />
                          <span className="font-semibold text-foreground truncate">{req.skillName}</span>
                        </div>
                        <span className="text-[11px] font-medium text-text-muted shrink-0">
                          {req.isMandatory ? 'Bắt buộc' : 'Ưu tiên'}
                          {req.minimumExperienceYears ? ` • ${req.minimumExperienceYears}+ năm` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-2xs text-text-muted">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Đăng ngày {formatDate(project.createdAt)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {user?.role === 'Freelancer' ? (
                    isEligible ? (
                      <Link
                        href="/dashboard/matches"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Đủ điều kiện Smart Match • Xem lời mời
                      </Link>
                    ) : (
                      <Link
                        href="/dashboard/skills"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors"
                      >
                        <Award className="h-4 w-4" />
                        Thi xác thực kỹ năng để nhận ghép nối
                      </Link>
                    )
                  ) : user?.role === 'Client' ? (
                    <Link
                      href="/dashboard/client/projects"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors"
                    >
                      <Briefcase className="h-4 w-4" />
                      Quản lý dự án của tôi
                    </Link>
                  ) : (
                    <Link
                      href="/register?role=freelancer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors"
                    >
                      Đăng ký Freelancer để nhận ghép nối Top 3
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

