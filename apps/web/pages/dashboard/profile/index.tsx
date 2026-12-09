import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { groupWorkExperiencesByCompany, groupEducationsBySchool } from '@/lib/workExperience';
import {
  MapPin,
  Clock,
  CheckCircle2,
  ExternalLink,
  Edit3,
  Calendar,
  Award,
  Code2,
} from 'lucide-react';

interface PortfolioItem {
  id: string;
  title: string;
  role: string;
  description: string;
  liveUrl?: string;
  repoUrl?: string;
  techStack: string[];
  imageUrls: string[];
}

interface WorkExperience {
  id: string;
  companyName: string;
  position: string;
  startDate: string;
  endDate?: string;
  isCurrentRole: boolean;
  description: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
}

interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

interface LanguageProficiency {
  id: string;
  language: string;
  proficiencyLevel: string;
}

interface FullFreelancerProfile {
  id: string;
  headline: string;
  hourlyRate?: number;
  yearsOfExperience?: number;
  isAvailable: boolean;
  bio: string;
  city: string;
  country: string;
  timezone: string;
  hoursPerWeek: string;
  githubUrl?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  jobSuccessScore: number;
  skills: string[];
  portfolioItems: PortfolioItem[];
  workExperiences: WorkExperience[];
  educations: Education[];
  certifications: Certification[];
  languages: LanguageProficiency[];
}

export default function ProfileViewPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<FullFreelancerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient<FullFreelancerProfile>('/users/me/profile');
        if (res.success && res.data) {
          setProfile(res.data);
        } else {
          setError(res.message || 'Không thể tải hồ sơ cá nhân.');
        }
      } catch (err: unknown) {
        if (err instanceof ApiException) {
          setError(err.error.message || 'Lỗi kết nối khi tải hồ sơ.');
        } else {
          setError('Không thể kết nối đến máy chủ.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const fullName = [user?.lastName, user?.firstName].filter(Boolean).join(' ') || 'Hồ sơ năng lực';
  const initials = (user?.lastName?.[0] || user?.firstName?.[0] || 'U').toUpperCase();
  const verifiedCount = profile?.skills?.length ?? 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-6xl py-16 text-center text-xs text-text-muted">
          Đang tải hồ sơ năng lực...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head>
        <title>{fullName} | NASH</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-5 pb-12">
        {/* Standard NASH Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Hồ sơ năng lực
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-text-secondary">
              Chế độ xem thực tế mà khách hàng nhìn thấy khi đánh giá hồ sơ của bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <Link
              href="/dashboard/skills"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle transition-colors"
            >
              <Award className="h-3.5 w-3.5 text-primary" />
              Thi kỹ năng
            </Link>
            <Link
              href="/dashboard/profile/edit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Chỉnh sửa hồ sơ
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Clean Flat Identity & Metrics Card */}
        <div className="rounded-xl border border-border bg-surface">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-lg font-extrabold text-primary border border-primary/15">
                {initials}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-foreground">{fullName}</h2>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                      profile?.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-surface-subtle text-text-muted border-border'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        profile?.isAvailable ? 'bg-emerald-500' : 'bg-zinc-400'
                      }`}
                    />
                    {profile?.isAvailable ? 'Sẵn sàng nhận việc' : 'Tạm dừng'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-medium text-primary">
                  {profile?.headline || 'Chuyên gia Freelancer trên NASH'}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-2xs text-text-muted">
                  {(profile?.city || profile?.country) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {[profile.city, profile.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {profile?.timezone && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {profile.timezone}
                    </span>
                  )}
                  {profile?.hoursPerWeek && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      {profile.hoursPerWeek}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* External Links */}
            {(profile?.githubUrl || profile?.linkedinUrl || profile?.websiteUrl) && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-2xs font-semibold text-text-secondary hover:text-foreground hover:bg-surface-subtle transition-colors"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-2xs font-semibold text-text-secondary hover:text-foreground hover:bg-surface-subtle transition-colors"
                  >
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {profile.websiteUrl && (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-2xs font-semibold text-text-secondary hover:text-foreground hover:bg-surface-subtle transition-colors"
                  >
                    Website <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Flat Divided Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border border-t border-border bg-surface-subtle/30">
            <div className="px-5 py-3.5">
              <div className="text-2xs text-text-muted">Mức thù lao</div>
              <div className="mt-0.5 text-sm font-bold font-mono text-foreground">
                {profile?.hourlyRate
                  ? `${new Intl.NumberFormat('vi-VN').format(profile.hourlyRate)} ₫/giờ`
                  : 'Thương lượng'}
              </div>
            </div>
            <div className="px-5 py-3.5">
              <div className="text-2xs text-text-muted">Tỷ lệ thành công</div>
              <div className="mt-0.5 text-sm font-bold text-emerald-700">
                {profile?.jobSuccessScore || 100}%
              </div>
            </div>
            <div className="px-5 py-3.5">
              <div className="text-2xs text-text-muted">Kinh nghiệm</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {profile?.yearsOfExperience != null ? `${profile.yearsOfExperience} năm` : 'Chưa cập nhật'}
              </div>
            </div>
            <div className="px-5 py-3.5">
              <div className="text-2xs text-text-muted">Kỹ năng xác thực</div>
              <div className="mt-0.5 text-sm font-bold text-primary">
                {verifiedCount} kỹ năng
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Content */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Left Main Column (8 cols) */}
          <div className="space-y-5 lg:col-span-8">
            {/* Bio */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Giới thiệu chuyên môn
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-text-secondary whitespace-pre-line">
                {profile?.bio || 'Chưa cập nhật đoạn giới thiệu chuyên môn.'}
              </p>
            </section>

            {/* Portfolio */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Dự án tiêu biểu ({profile?.portfolioItems?.length || 0})
                </h3>
                <Link href="/dashboard/profile/edit" className="text-2xs font-semibold text-primary hover:underline">
                  Quản lý →
                </Link>
              </div>

              {!profile?.portfolioItems || profile.portfolioItems.length === 0 ? (
                <p className="text-xs text-text-muted py-4 text-center">
                  Chưa có dự án tiêu biểu nào.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {profile.portfolioItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-border bg-surface p-4 hover:border-primary/40 transition-colors space-y-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-foreground">{item.title}</h4>
                          <div className="flex items-center gap-1 shrink-0">
                            {item.repoUrl && (
                              <a
                                href={item.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-text-muted hover:text-primary"
                                title="Mã nguồn"
                              >
                                <Code2 className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {item.liveUrl && (
                              <a
                                href={item.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-text-muted hover:text-primary"
                                title="Xem Demo"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                        <p className="text-2xs font-medium text-primary">{item.role}</p>
                        <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {item.techStack && item.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-2 border-t border-border/60">
                          {item.techStack.map((t, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-surface-subtle px-2 py-0.5 text-3xs font-medium text-text-secondary"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Work Experience */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Kinh nghiệm làm việc
                </h3>
                <Link href="/dashboard/profile/edit" className="text-2xs font-semibold text-primary hover:underline">
                  Cập nhật →
                </Link>
              </div>

              {!profile?.workExperiences || profile.workExperiences.length === 0 ? (
                <p className="text-xs text-text-muted py-2">
                  Chưa có kinh nghiệm làm việc nào được liệt kê.
                </p>
              ) : (
                <div className="space-y-5">
                  {groupWorkExperiencesByCompany(profile.workExperiences).map((group) => (
                    <div key={group.companyKey} className="space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-xs font-bold text-foreground">{group.companyName}</div>
                        <span className="text-2xs text-text-muted">
                          {group.roles.length > 1 ? `${group.roles.length} vị trí · ` : ''}
                          {group.totalDurationLabel}
                        </span>
                      </div>
                      <div className="space-y-3 pl-4 border-l border-border">
                        {group.roles.map(({ item: exp, durationLabel }) => (
                          <div key={exp.id} className="space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-1">
                              <span className="text-xs font-semibold text-primary">{exp.position}</span>
                              <span className="text-2xs text-text-muted">
                                {new Date(exp.startDate).toLocaleDateString('vi-VN')} –{' '}
                                {exp.isCurrentRole
                                  ? 'Hiện tại'
                                  : exp.endDate
                                  ? new Date(exp.endDate).toLocaleDateString('vi-VN')
                                  : ''}{' '}
                                · {durationLabel}
                              </span>
                            </div>
                            {exp.description && (
                              <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="space-y-5 lg:col-span-4">
            {/* Verified Skills */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Kỹ năng xác thực
                </h3>
                <Link href="/dashboard/skills" className="text-2xs font-semibold text-primary hover:underline">
                  Thi thêm →
                </Link>
              </div>

              {!profile?.skills || profile.skills.length === 0 ? (
                <div className="space-y-2 py-1">
                  <p className="text-xs text-text-muted">Chưa có kỹ năng nào vượt qua bài test.</p>
                  <Link
                    href="/dashboard/skills"
                    className="inline-block text-xs font-semibold text-primary hover:underline"
                  >
                    Bắt đầu làm bài thi →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((skillName, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-2xs font-semibold text-emerald-800 border border-emerald-200"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                      {skillName}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Certifications */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted pb-2.5 border-b border-border">
                Chứng chỉ quốc tế
              </h3>

              {!profile?.certifications || profile.certifications.length === 0 ? (
                <p className="text-xs text-text-muted">Chưa có chứng chỉ nào.</p>
              ) : (
                <div className="divide-y divide-border">
                  {profile.certifications.map((cert) => (
                    <div key={cert.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5 text-xs">
                      <div className="font-semibold text-foreground">{cert.name}</div>
                      <div className="text-2xs text-text-secondary">{cert.issuer}</div>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 pt-0.5 text-2xs font-medium text-primary hover:underline"
                        >
                          Xác thực <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Education */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted pb-2.5 border-b border-border">
                Học vấn
              </h3>

              {!profile?.educations || profile.educations.length === 0 ? (
                <p className="text-xs text-text-muted">Chưa cập nhật học vấn.</p>
              ) : (
                <div className="space-y-3.5">
                  {groupEducationsBySchool(profile.educations).map((group) => (
                    <div key={group.schoolKey} className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <div className="font-semibold text-foreground">{group.school}</div>
                        {group.programs.length > 1 && group.yearSpanLabel && (
                          <span className="text-2xs text-text-muted">{group.yearSpanLabel}</span>
                        )}
                      </div>
                      <div
                        className={
                          group.programs.length > 1
                            ? 'space-y-2 pl-3.5 border-l border-border'
                            : 'space-y-1'
                        }
                      >
                        {group.programs.map(({ item: edu, originalIndex }) => (
                          <div key={edu.id || originalIndex} className="space-y-0.5">
                            <div className="text-2xs text-text-secondary">
                              {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(' · ') || 'Chương trình học'}
                            </div>
                            <div className="text-3xs text-text-muted">
                              {edu.startYear} – {edu.endYear || 'Hiện tại'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Languages */}
            <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted pb-2.5 border-b border-border">
                Ngôn ngữ giao tiếp
              </h3>

              {!profile?.languages || profile.languages.length === 0 ? (
                <p className="text-xs text-text-muted">Chưa cập nhật ngôn ngữ.</p>
              ) : (
                <div className="divide-y divide-border">
                  {profile.languages.map((l) => (
                    <div key={l.id} className="flex items-center justify-between py-2 first:pt-0 last:pb-0 text-xs">
                      <span className="font-medium text-foreground">{l.language}</span>
                      <span className="text-2xs text-text-muted">{l.proficiencyLevel}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
