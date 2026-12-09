import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/AuthContext';
import { safeJsonLd } from '@/lib/sanitize';
import {
  ArrowRight,
  CheckCircle2,
  Briefcase,
  UserCheck,
  ShieldCheck,
  Sparkles,
  Handshake,
} from 'lucide-react';

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'NASH',
      url: 'https://nash.norva.id.vn',
      description:
        'Nền tảng kết nối Freelancer đã kiểm định năng lực với Doanh nghiệp qua Smart Match minh bạch.',
    },
    {
      '@type': 'WebSite',
      name: 'NASH',
      url: 'https://nash.norva.id.vn',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://nash.norva.id.vn/projects?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

const DEMO_MATCHES = [
  {
    id: 'web',
    tab: 'Web Fullstack',
    project: 'Hệ thống Web quản trị & Thanh toán',
    budget: '25.000.000 ₫ – 40.000.000 ₫',
    candidate: 'Nguyễn Hoàng Nam',
    initials: 'HN',
    role: 'Senior Fullstack · 5 năm KN',
    score: 96,
    skills: [
      { name: 'C# .NET', score: 92 },
      { name: 'React & Next.js', score: 94 },
    ],
  },
  {
    id: 'mobile',
    tab: 'Mobile App',
    project: 'Ứng dụng đặt lịch iOS & Android',
    budget: '30.000.000 ₫ – 55.000.000 ₫',
    candidate: 'Trần Minh Khôi',
    initials: 'MK',
    role: 'Mobile Engineer · 4 năm KN',
    score: 93,
    skills: [
      { name: 'Flutter / Dart', score: 90 },
      { name: 'REST API & Firebase', score: 88 },
    ],
  },
  {
    id: 'design',
    tab: 'UI/UX Design',
    project: 'Thiết kế Design System & SaaS UI',
    budget: '12.000.000 ₫ – 22.000.000 ₫',
    candidate: 'Lê Thảo Vy',
    initials: 'TV',
    role: 'Product Designer · 4 năm KN',
    score: 95,
    skills: [
      { name: 'Figma & Design System', score: 96 },
      { name: 'UX Research & Flow', score: 91 },
    ],
  },
];

const ROLE_FLOWS = {
  client: {
    ctaLabel: 'Đăng dự án ngay',
    ctaHref: '/register?role=client',
    steps: [
      {
        num: '01',
        title: 'Đăng yêu cầu rõ ràng',
        desc: 'Chọn kỹ năng bắt buộc, thời gian và ngân sách chỉ trong 2 phút.',
      },
      {
        num: '02',
        title: 'Nhận Top 3 Smart Match',
        desc: 'Hệ thống lọc sẵn tối đa 3 ứng viên đã vượt qua bài thi kỹ năng kèm lý do khớp lệnh.',
      },
      {
        num: '03',
        title: 'Ký hợp đồng & Nghiệm thu',
        desc: 'Gửi lời mời kèm bản thảo hợp đồng, chia cột mốc và thanh toán VietQR minh bạch.',
      },
    ],
  },
  freelancer: {
    ctaLabel: 'Tạo hồ sơ & Thi kỹ năng',
    ctaHref: '/register?role=freelancer',
    steps: [
      {
        num: '01',
        title: 'Xác thực kỹ năng thực tế',
        desc: 'Làm bài kiểm tra chuẩn hóa để nhận huy hiệu năng lực uy tín trên hồ sơ.',
      },
      {
        num: '02',
        title: 'Nhận lời mời trực tiếp',
        desc: 'Không cần đấu giá spam — hệ thống tự đề xuất bạn vào đúng dự án phù hợp.',
      },
      {
        num: '03',
        title: 'Bàn giao & Nhận tiền đúng hạn',
        desc: 'Nộp kết quả theo từng mốc và xác nhận thanh toán trực tiếp qua tài khoản ngân hàng.',
      },
    ],
  },
};

export default function HomePage() {
  const { user } = useAuth();
  const [activeDemoId, setActiveDemoId] = useState(DEMO_MATCHES[0].id);
  const [isDemoPaused, setIsDemoPaused] = useState(false);
  const [activeRole, setActiveRole] = useState<'client' | 'freelancer'>('client');

  // Auto-cycle the Smart Match demo card until user hovers or interacts
  useEffect(() => {
    if (isDemoPaused) return;
    const timer = setInterval(() => {
      setActiveDemoId((prev) => {
        const idx = DEMO_MATCHES.findIndex((d) => d.id === prev);
        return DEMO_MATCHES[(idx + 1) % DEMO_MATCHES.length].id;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isDemoPaused]);

  const activeDemo = DEMO_MATCHES.find((d) => d.id === activeDemoId) || DEMO_MATCHES[0];
  const currentFlow = ROLE_FLOWS[activeRole];

  const primaryClientHref = user?.role === 'Client' ? '/dashboard/client/projects' : '/register?role=client';
  const primaryFreelancerHref = user?.role === 'Freelancer' ? '/dashboard/projects' : '/register?role=freelancer';

  return (
    <div className="flex min-h-screen flex-col w-full bg-background selection:bg-brand-100 selection:text-primary">
      <Head>
        <title>NASH - Gặp đúng người giỏi, làm đúng việc cần</title>
        <meta
          name="description"
          content="Nền tảng kết nối Freelancer đã kiểm định tay nghề với Doanh nghiệp qua Smart Match minh bạch và hợp đồng trực tiếp."
        />
        <meta property="og:title" content="NASH - Gặp đúng người giỏi, làm đúng việc cần" />
        <meta
          property="og:description"
          content="Nền tảng kết nối Freelancer đã kiểm định tay nghề với Doanh nghiệp qua Smart Match minh bạch và hợp đồng trực tiếp."
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(homeJsonLd) }}
        />
      </Head>

      {/* Section 1: Hero + Interactive Smart Match Preview */}
      <section className="relative overflow-hidden border-b border-border bg-surface px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* Subtle Dot Grid & Floating Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(148,163,184,0.35) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div
          aria-hidden="true"
          className="nash-float pointer-events-none absolute -top-24 right-[8%] h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="nash-float-slow pointer-events-none absolute -bottom-24 left-[5%] h-64 w-64 rounded-full bg-sky-400/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Who We Are */}
          <div className="lg:col-span-7 space-y-6">
            <div className="nash-reveal inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3 py-1 text-2xs font-semibold text-primary shadow-2xs backdrop-blur-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              NASH · Nền tảng Freelance xác thực năng lực
            </div>

            <h1 className="nash-reveal nash-delay-1 text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
              Gặp đúng người giỏi,{' '}
              <span className="text-primary">làm đúng việc cần.</span>
            </h1>

            <p className="nash-reveal nash-delay-2 text-sm sm:text-base text-text-secondary leading-relaxed max-w-xl">
              NASH kết nối trực tiếp doanh nghiệp với chuyên gia đã qua kiểm định tay nghề. Không đề xuất rác — chỉ Top 3 ứng viên phù hợp nhất và hợp đồng nghiệm thu rõ ràng.
            </p>

            <div className="nash-reveal nash-delay-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={primaryClientHref}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-5 py-3 text-sm font-semibold text-white shadow-xs hover:shadow-md transition-all duration-200 active:scale-[0.98]"
              >
                <span>Đăng dự án tìm người</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href={primaryFreelancerHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface hover:bg-surface-subtle hover:border-primary/30 px-5 py-3 text-sm font-semibold text-foreground transition-all duration-200 active:scale-[0.98]"
              >
                Tìm việc ngay
              </Link>
            </div>

            {/* 3 Core Pillars */}
            <div className="nash-reveal nash-delay-4 grid grid-cols-3 gap-4 pt-6 border-t border-border">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  Kỹ năng thật
                </div>
                <p className="text-2xs text-text-muted">Thi kiểm định chuẩn hóa</p>
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Sparkles className="h-4 w-4 text-primary shrink-0" />
                  Top 3 Match
                </div>
                <p className="text-2xs text-text-muted">Giải thích rõ từng điểm</p>
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Handshake className="h-4 w-4 text-primary shrink-0" />
                  Ký trực tiếp
                </div>
                <p className="text-2xs text-text-muted">Nghiệm thu theo cột mốc</p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Smart Match Demo */}
          <div
            className="lg:col-span-5 nash-reveal nash-delay-2"
            onMouseEnter={() => setIsDemoPaused(true)}
            onMouseLeave={() => setIsDemoPaused(false)}
          >
            <div className="rounded-2xl border border-border bg-surface/95 p-5 shadow-md hover:shadow-lg transition-shadow duration-300 space-y-4 backdrop-blur-xs">
              {/* Interactive Project Tabs */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-subtle border border-border">
                {DEMO_MATCHES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsDemoPaused(true);
                      setActiveDemoId(item.id);
                    }}
                    className={`flex-1 rounded-lg px-2.5 py-1.5 text-2xs font-semibold transition-all duration-200 cursor-pointer ${
                      activeDemoId === item.id
                        ? 'bg-surface text-primary shadow-2xs border border-border'
                        : 'text-text-secondary hover:text-foreground'
                    }`}
                  >
                    {item.tab}
                  </button>
                ))}
              </div>

              {/* Animated Content Swap */}
              <div key={activeDemo.id} className="nash-card-swap space-y-4">
                {/* Selected Demo Project */}
                <div className="pb-3.5 border-b border-border flex items-start justify-between gap-3">
                  <div>
                    <div className="text-2xs font-semibold text-text-muted">Dự án mẫu</div>
                    <div className="text-sm font-bold text-foreground mt-0.5">{activeDemo.project}</div>
                    <div className="text-2xs font-mono text-text-secondary mt-0.5">{activeDemo.budget}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    TOP 1
                  </span>
                </div>

                {/* Matched Candidate + Animated Compatibility Bar */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-xs font-extrabold text-primary border border-primary/15">
                        {activeDemo.initials}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground">{activeDemo.candidate}</div>
                        <div className="text-2xs text-text-secondary">{activeDemo.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold font-mono text-primary">{activeDemo.score}%</div>
                      <div className="text-3xs text-text-muted">Độ phù hợp</div>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="nash-bar-fill h-full rounded-full bg-primary"
                      style={{ width: `${activeDemo.score}%` }}
                    />
                  </div>
                </div>

                {/* Verified Skills */}
                <div className="rounded-xl bg-surface-subtle/70 border border-border p-3 space-y-2.5">
                  {activeDemo.skills.map((sk) => (
                    <div key={sk.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          {sk.name}
                        </span>
                        <span className="font-mono text-2xs font-semibold text-foreground">{sk.score}/100</span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-border/60 overflow-hidden">
                        <div
                          className="nash-bar-fill h-full rounded-full bg-emerald-500"
                          style={{ width: `${sk.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href={primaryClientHref}
                className="group flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 py-2.5 text-xs font-semibold text-white transition-all duration-200 active:scale-[0.98]"
              >
                <span>Tìm Top 3 cho dự án của bạn</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Role Switcher (How It Works) */}
      <section className="px-4 py-14 sm:px-6 sm:py-16 lg:px-8 border-b border-border bg-background">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Bắt đầu chỉ với 3 bước
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                Chọn vai trò của bạn để xem quy trình làm việc trên NASH.
              </p>
            </div>

            {/* Interactive Role Toggle */}
            <div className="inline-flex items-center rounded-xl border border-border bg-surface p-1 self-start sm:self-auto shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveRole('client')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  activeRole === 'client'
                    ? 'bg-primary text-white shadow-2xs'
                    : 'text-text-secondary hover:text-foreground'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Khách hàng
              </button>
              <button
                type="button"
                onClick={() => setActiveRole('freelancer')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  activeRole === 'freelancer'
                    ? 'bg-primary text-white shadow-2xs'
                    : 'text-text-secondary hover:text-foreground'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Chuyên gia
              </button>
            </div>
          </div>

          <div key={activeRole} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {currentFlow.steps.map((step, idx) => (
              <div
                key={step.num}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="nash-card-swap group rounded-xl border border-border bg-surface p-5 space-y-2.5 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-xs font-mono font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  {step.num}
                </span>
                <h3 className="text-sm font-bold text-foreground">{step.title}</h3>
                <p className="text-xs text-text-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <Link
              href={activeRole === 'client' ? '/freelancers' : '/projects'}
              className="group inline-flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-primary transition-colors"
            >
              <span>{activeRole === 'client' ? 'Xem danh sách chuyên gia' : 'Khám phá dự án đang tuyển'}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href={
                user
                  ? activeRole === 'client'
                    ? '/dashboard/client/projects'
                    : '/dashboard/skills'
                  : currentFlow.ctaHref
              }
              className="group inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>{currentFlow.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 3: Compact Final CTA */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 bg-surface">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-2xl bg-navy-900 px-6 py-10 sm:px-10 sm:py-12 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div
              aria-hidden="true"
              className="nash-float pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl"
            />
            <div className="relative space-y-2 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Sẵn sàng trải nghiệm cách làm việc minh bạch hơn?
              </h2>
              <p className="text-xs sm:text-sm text-white/75">
                Tạo tài khoản miễn phí để đăng dự án hoặc xác thực kỹ năng và nhận lời mời ngay hôm nay.
              </p>
            </div>
            <div className="relative flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href={user ? '/dashboard' : '/register'}
                className="group inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
              >
                <span>{user ? 'Vào Bảng điều khiển' : 'Bắt đầu miễn phí'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
              >
                Xem dự án
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes nashReveal {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes nashCardSwap {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes nashBarFill {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
        @keyframes nashFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-12px) scale(1.04);
          }
        }
        .nash-reveal {
          animation: nashReveal 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .nash-delay-1 {
          animation-delay: 80ms;
        }
        .nash-delay-2 {
          animation-delay: 160ms;
        }
        .nash-delay-3 {
          animation-delay: 240ms;
        }
        .nash-delay-4 {
          animation-delay: 320ms;
        }
        .nash-card-swap {
          animation: nashCardSwap 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .nash-bar-fill {
          transform-origin: left center;
          animation: nashBarFill 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .nash-float {
          animation: nashFloat 8s ease-in-out infinite;
        }
        .nash-float-slow {
          animation: nashFloat 11s ease-in-out infinite reverse;
        }
        @media (prefers-reduced-motion: reduce) {
          .nash-reveal,
          .nash-card-swap,
          .nash-bar-fill,
          .nash-float,
          .nash-float-slow {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
