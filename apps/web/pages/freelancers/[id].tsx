import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { PublicFreelancerDetail } from '@/components/modals/FreelancerProfileModal';
import { OfferComposerModal } from '@/components/modals/OfferComposerModal';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Languages,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';

const formatHourlyVnd = (val?: number) => {
  if (!val) return 'Thương lượng';
  return `${new Intl.NumberFormat('vi-VN').format(val)} ₫/giờ`;
};

export default function PublicFreelancerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [profile, setProfile] = useState<PublicFreelancerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteBanner, setInviteBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!router.isReady || typeof id !== 'string') return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient<PublicFreelancerDetail>(`/users/freelancers/${id}`);
        if (res.success && res.data) {
          setProfile(res.data);
        } else {
          setError(res.message || 'Không tìm thấy hồ sơ chuyên gia.');
        }
      } catch (err: unknown) {
        setError(
          err instanceof ApiException ? err.error.message : 'Không thể tải hồ sơ ứng viên.'
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router.isReady, id]);

  const fullName = profile ? `${profile.lastName} ${profile.firstName}`.trim() : '';

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>{fullName ? `${fullName} | Hồ sơ Freelancer NASH` : 'Hồ sơ Freelancer | NASH'}</title>
        <meta
          name="description"
          content={profile?.headline || profile?.bio?.slice(0, 155) || 'Hồ sơ năng lực chuyên gia đã kiểm định tại NASH.'}
        />
      </Head>

      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/freelancers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Quay lại danh sách chuyên gia
          </Link>
        </div>

        {inviteBanner && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            <span>{inviteBanner}</span>
            <Link href="/dashboard/matches" className="text-primary underline">
              Theo dõi trong Lời mời &amp; Bắt tay →
            </Link>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center text-xs text-text-muted">
            Đang tải hồ sơ năng lực...
          </div>
        ) : error || !profile ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-rose-800">{error || 'Hồ sơ không tồn tại.'}</p>
            <Link href="/freelancers" className="inline-block text-xs font-semibold text-primary hover:underline">
              Xem danh sách chuyên gia khác →
            </Link>
          </div>
        ) : (
          <>
            {/* Hero Header */}
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7 shadow-2xs space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <div className="relative shrink-0">
                    <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-navy-900 text-white font-black text-xl sm:text-2xl flex items-center justify-center">
                      {(profile.lastName?.[0] || profile.firstName?.[0] || 'F').toUpperCase()}
                    </div>
                    {profile.isAvailable && (
                      <span
                        className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-surface bg-emerald-500"
                        title="Sẵn sàng nhận việc"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-foreground">{fullName}</h1>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border whitespace-nowrap ${
                          profile.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-surface-subtle text-text-muted border-border'
                        }`}
                      >
                        {profile.isAvailable ? 'Sẵn sàng nhận việc' : 'Đang bận'}
                      </span>
                    </div>
                    {profile.headline && (
                      <p className="text-xs sm:text-sm font-semibold text-primary">{profile.headline}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-text-muted pt-1">
                      {(profile.city || profile.country) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {[profile.city, profile.country].filter(Boolean).join(', ')}
                        </span>
                      )}
                      {profile.timezone && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {profile.timezone}
                        </span>
                      )}
                      {profile.hoursPerWeek && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {profile.hoursPerWeek}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stats + Invite CTA */}
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 shrink-0">
                  <div className="rounded-xl border border-border bg-surface-subtle px-4 py-3 text-left md:text-right space-y-1">
                    <div className="text-sm sm:text-base font-black font-mono text-foreground">
                      {formatHourlyVnd(profile.hourlyRate)}
                    </div>
                    <div className="flex items-center md:justify-end gap-1.5 text-2xs">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-foreground">
                        {profile.reviewsCount > 0 ? profile.averageRating.toFixed(1) : 'Mới'}
                      </span>
                      <span className="text-text-muted">({profile.reviewsCount} đánh giá)</span>
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <Sparkles className="h-3 w-3" /> Job Success: {Math.round(profile.jobSuccessScore)}%
                    </div>
                  </div>

                  {user?.role === 'Client' ? (
                    <button
                      type="button"
                      onClick={() => setInviteOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" /> Mời hợp tác &amp; Gửi bản thảo
                    </button>
                  ) : !user ? (
                    <Link
                      href="/register?role=client"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors"
                    >
                      Đăng ký Client để mời
                    </Link>
                  ) : null}
                </div>
              </div>

              {(profile.githubUrl || profile.linkedinUrl || profile.websiteUrl) && (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-border/60 text-xs">
                  {profile.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-text-secondary hover:text-foreground"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" /> GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-text-secondary hover:text-foreground"
                    >
                      <Globe className="h-3.5 w-3.5" /> LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {profile.websiteUrl && (
                    <a
                      href={profile.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-text-secondary hover:text-foreground"
                    >
                      <Globe className="h-3.5 w-3.5" /> Website <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* 2-Column Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Bio */}
                <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-2xs space-y-2.5">
                  <h2 className="text-sm font-bold text-foreground">Giới Thiệu &amp; Định Hướng</h2>
                  <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                    {profile.bio || 'Chuyên gia chưa cập nhật mô tả chi tiết.'}
                  </p>
                </div>

                {/* Portfolio */}
                <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                    <Briefcase className="h-4 w-4 text-primary" />
                    <h2 className="text-sm font-bold text-foreground">
                      Dự Án Tiêu Biểu ({profile.portfolioItems?.length || 0})
                    </h2>
                  </div>
                  {!profile.portfolioItems || profile.portfolioItems.length === 0 ? (
                    <p className="text-xs text-text-muted italic">Chưa có dự án portfolio nào được đăng tải.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {profile.portfolioItems.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border bg-surface-subtle p-4 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-xs font-bold text-foreground">{item.title}</h3>
                            {item.liveUrl && (
                              <a
                                href={item.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary hover:underline shrink-0"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-primary">{item.role}</p>
                          <p className="text-2xs text-text-secondary leading-relaxed line-clamp-3">
                            {item.description}
                          </p>
                          {item.techStack?.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-2 border-t border-border/60">
                              {item.techStack.map((tech, i) => (
                                <span
                                  key={i}
                                  className="rounded bg-surface border border-border px-1.5 py-0.5 text-[10px] font-medium text-foreground"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Work Experiences */}
                <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                    <Calendar className="h-4 w-4 text-primary" />
                    <h2 className="text-sm font-bold text-foreground">Kinh Nghiệm Làm Việc</h2>
                  </div>
                  {!profile.workExperiences || profile.workExperiences.length === 0 ? (
                    <p className="text-xs text-text-muted italic">Chưa cập nhật kinh nghiệm làm việc.</p>
                  ) : (
                    <div className="space-y-4">
                      {profile.workExperiences.map((exp) => (
                        <div key={exp.id} className="relative pl-5 border-l-2 border-primary/30 space-y-1">
                          <div className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-xs font-bold text-foreground">{exp.position}</span>
                            <span className="text-[11px] text-text-muted">
                              {new Date(exp.startDate).toLocaleDateString('vi-VN')} –{' '}
                              {exp.isCurrentRole
                                ? 'Hiện tại'
                                : exp.endDate
                                ? new Date(exp.endDate).toLocaleDateString('vi-VN')
                                : ''}
                            </span>
                          </div>
                          <div className="text-2xs font-semibold text-primary">{exp.companyName}</div>
                          <p className="text-2xs text-text-secondary leading-relaxed">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reviews */}
                {profile.reviews && profile.reviews.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                      <Star className="h-4 w-4 text-amber-500" />
                      <h2 className="text-sm font-bold text-foreground">
                        Đánh Giá Từ Khách Hàng ({profile.reviews.length})
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {profile.reviews.map((rev) => (
                        <div key={rev.id} className="rounded-xl border border-border bg-surface-subtle/50 p-3.5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-foreground">{rev.reviewerName}</span>
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {rev.rating}/5
                            </span>
                          </div>
                          <p className="text-text-secondary leading-relaxed">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Verified Skills */}
                <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
                    <Award className="h-4 w-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">Kỹ Năng Đã Xác Thực</h3>
                  </div>
                  {!profile.verifiedSkills || profile.verifiedSkills.length === 0 ? (
                    <p className="text-2xs text-text-muted italic">Chưa có kỹ năng nào vượt qua bài test.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.verifiedSkills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold leading-tight text-emerald-800 border border-emerald-200 whitespace-nowrap"
                        >
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Certifications */}
                <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">Chứng Chỉ Quốc Tế</h3>
                  </div>
                  {!profile.certifications || profile.certifications.length === 0 ? (
                    <p className="text-2xs text-text-muted italic">Chưa có chứng chỉ nào.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {profile.certifications.map((c) => (
                        <div key={c.id} className="text-xs space-y-0.5">
                          <div className="font-bold text-foreground">{c.name}</div>
                          <div className="text-2xs text-text-secondary">{c.issuer}</div>
                          {c.credentialUrl && (
                            <a
                              href={c.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-primary underline"
                            >
                              Xác thực <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Education */}
                <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">Học Vấn</h3>
                  </div>
                  {!profile.educations || profile.educations.length === 0 ? (
                    <p className="text-2xs text-text-muted italic">Chưa cập nhật học vấn.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {profile.educations.map((edu) => (
                        <div key={edu.id} className="text-xs space-y-0.5">
                          <div className="font-bold text-foreground">{edu.school}</div>
                          <div className="text-2xs text-text-secondary">
                            {edu.degree} – {edu.fieldOfStudy}
                          </div>
                          <div className="text-[11px] text-text-muted">
                            {edu.startYear} – {edu.endYear || 'Hiện tại'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Languages */}
                <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
                    <Languages className="h-4 w-4 text-primary" />
                    <h3 className="text-xs font-bold text-foreground">Ngôn Ngữ Giao Tiếp</h3>
                  </div>
                  {!profile.languages || profile.languages.length === 0 ? (
                    <p className="text-2xs text-text-muted italic">Chưa cập nhật ngôn ngữ.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {profile.languages.map((lang) => (
                        <div key={lang.id} className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-foreground">{lang.language}</span>
                          <span className="text-2xs text-text-muted">{lang.proficiencyLevel}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {profile && (
        <OfferComposerModal
          isOpen={inviteOpen}
          onClose={() => setInviteOpen(false)}
          freelancer={{ id: profile.id, name: fullName }}
          onSuccess={(invitedName, projectTitle) => {
            setInviteBanner(
              `Đã gửi lời mời hợp tác cho dự án "${projectTitle}" tới ${invitedName}!`
            );
          }}
        />
      )}
    </div>
  );
}

