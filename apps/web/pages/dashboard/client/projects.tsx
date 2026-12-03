import { useState, useEffect, useCallback, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { apiClient, apiUploadFile, ApiException } from '@/lib/api/client';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { FreelancerProfileModal } from '@/components/modals/FreelancerProfileModal';
import { OfferComposerModal } from '@/components/modals/OfferComposerModal';
import {
  Briefcase,
  Users,
  Send,
  Sparkles,
  Plus,
  ChevronRight,
  AlertCircle,
  X,
  ArrowLeft,
  ArrowRight,
  Search,
  RefreshCw,
  Pencil,
  Rocket,
  Ban,
  EyeOff,
  CheckCircle2,
  Paperclip,
  UserCheck,
  ExternalLink
} from 'lucide-react';

interface CandidateMatch {
  id: string;
  projectId: string;
  freelancerId: string;
  freelancerName: string;
  headline?: string;
  hourlyRate?: number;
  yearsOfExperience?: number;
  jobSuccessScore?: number;
  verifiedSkills?: string[];
  score: number;
  matchVersion: string;
  reasonCodes?: string[];
  reasons: string[];
  status: number; // 0: Generated, 1: Recommended, 2: Viewed, 3: Dismissed, 4: Expired
}

interface Skill {
  id: string;
  name: string;
  description?: string;
}

interface ProjectSkillRequirement {
  id?: string;
  skillId: string;
  skillName: string;
  isMandatory: boolean;
  minimumExperienceYears?: number;
}

interface Project {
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
  scope: number; // 0: Small, 1: Medium, 2: Large
  experienceLevel: number; // 0: Entry, 1: Intermediate, 2: Expert
  locationPreference?: string;
  preferredLanguage?: string;
  startDate?: string;
  endDate?: string;
  fileAttachments?: string[];
  status: number; // 1: Draft, 2: Published, 3: InProgress, 4: Completed, 5: Closed, 6: Cancelled
  createdAt: string;
  skillRequirements: ProjectSkillRequirement[];
}

const REASON_CODE_LABELS: Record<string, string> = {
  required_skill: 'Đạt kỹ năng yêu cầu',
  verified_skill: 'Kỹ năng đã kiểm định',
  experience: 'Đủ năm kinh nghiệm',
  budget_fit: 'Phù hợp ngân sách',
  availability: 'Sẵn sàng nhận việc',
};

const PROJECT_STATUS_META: Record<number, { label: string; dot: string; badge: string }> = {
  1: { label: 'Bản nháp (Draft)', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  2: { label: 'Đang tuyển (Published)', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  3: { label: 'Đang thực hiện', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  4: { label: 'Đã hoàn thành', dot: 'bg-primary', badge: 'bg-brand-50 text-primary border-brand-200' },
  5: { label: 'Đã đóng', dot: 'bg-zinc-400', badge: 'bg-surface-subtle text-text-muted border-border' },
  6: { label: 'Đã hủy', dot: 'bg-zinc-400', badge: 'bg-surface-subtle text-text-muted border-border' },
};

const formatVnd = (amount?: number | null) => {
  if (amount == null) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

const formatHourlyVnd = (amount?: number | null) => {
  if (amount == null) return '0 ₫/giờ';
  return `${new Intl.NumberFormat('vi-VN').format(amount)} ₫/giờ`;
};

const CATEGORY_SUBCATEGORIES: Record<string, string[]> = {
  'Web & Software Development': ['Fullstack Development', 'Backend API', 'Frontend React / Next.js', 'E-commerce', 'SaaS / Dashboard'],
  'Mobile App Development': ['React Native / Flutter', 'iOS Native (Swift)', 'Android Native (Kotlin)', 'Super App / Mini App'],
  'AI, Machine Learning & Data': ['AI Agent / LLM Integration', 'Data Pipeline & BI', 'Computer Vision / NLP', 'Automation & Scraping'],
  'UI/UX & Product Design': ['Web App UI/UX', 'Mobile App UI/UX', 'Design System (Figma)', 'Landing Page & Branding'],
  'DevOps & Cloud Solutions': ['CI/CD & Docker', 'AWS / GCP / Azure', 'Kubernetes & Scaling', 'Security & Monitoring'],
};

const PROJECT_TEMPLATES = [
  {
    id: 'web-fullstack',
    label: 'Web Fullstack / SaaS',
    title: 'Xây dựng hệ thống Web Application Fullstack & Quản trị',
    category: 'Web & Software Development',
    subCategory: 'Fullstack Development',
    description:
      '• Mục tiêu: Xây dựng nền tảng web hiện đại, tối ưu hiệu năng và dễ mở rộng.\n• Tính năng chính: Đăng nhập phân quyền, trang quản trị dữ liệu, tích hợp API & thanh toán.\n• Tiêu chí bàn giao: Mã nguồn sạch trên Git, tài liệu hướng dẫn triển khai và kiểm thử đầy đủ.',
    skillKeywords: ['react', 'next', '.net', 'c#', 'node', 'typescript', 'sql', 'postgres'],
    scope: 1,
    experienceLevel: 1,
    budgetMin: '20000000',
    budgetMax: '45000000',
  },
  {
    id: 'mobile-app',
    label: 'Mobile App iOS/Android',
    title: 'Phát triển ứng dụng di động đa nền tảng (iOS & Android)',
    category: 'Mobile App Development',
    subCategory: 'React Native / Flutter',
    description:
      '• Mục tiêu: Ra mắt phiên bản MVP mượt mà trên cả iOS và Android.\n• Tính năng chính: Xác thực tài khoản, thông báo đẩy (Push Notification), đồng bộ dữ liệu thời gian thực.\n• Tiêu chí bàn giao: File build App Store / Google Play và mã nguồn hoàn chỉnh.',
    skillKeywords: ['flutter', 'react native', 'mobile', 'ios', 'android', 'dart', 'swift'],
    scope: 1,
    experienceLevel: 1,
    budgetMin: '25000000',
    budgetMax: '60000000',
  },
  {
    id: 'ui-ux',
    label: 'UI/UX & Design System',
    title: 'Thiết kế giao diện UI/UX & Design System trên Figma',
    category: 'UI/UX & Product Design',
    subCategory: 'Design System (Figma)',
    description:
      '• Mục tiêu: Nâng cấp trải nghiệm người dùng chuyên nghiệp, đồng bộ trên Desktop và Mobile.\n• Phạm vi: Wireframe, luồng người dùng (User Flow), High-fidelity UI và bộ Component Figma.\n• Tiêu chí bàn giao: File Figma tổ chức gọn gàng, sẵn sàng bàn giao cho đội Dev.',
    skillKeywords: ['figma', 'ui', 'ux', 'design', 'product'],
    scope: 0,
    experienceLevel: 1,
    budgetMin: '8000000',
    budgetMax: '20000000',
  },
  {
    id: 'ai-automation',
    label: 'AI / Data & Automation',
    title: 'Tích hợp AI Chatbot & Tự động hóa quy trình dữ liệu',
    category: 'AI, Machine Learning & Data',
    subCategory: 'AI Agent / LLM Integration',
    description:
      '• Mục tiêu: Tự động hóa tra cứu tài liệu nội bộ và hỗ trợ khách hàng bằng AI.\n• Phạm vi: Kết nối LLM API, xây dựng pipeline xử lý dữ liệu và dashboard theo dõi.\n• Tiêu chí bàn giao: Hệ thống chạy ổn định, tài liệu API và hướng dẫn vận hành.',
    skillKeywords: ['python', 'ai', 'machine learning', 'data', 'llm', 'nlp'],
    scope: 1,
    experienceLevel: 2,
    budgetMin: '25000000',
    budgetMax: '55000000',
  },
];

const LOCATION_OPTIONS = [
  'Remote toàn cầu (Worldwide)',
  'Việt Nam (Toàn quốc)',
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai',
  'Đông Nam Á (SEA)',
  'Singapore',
  'Nhật Bản',
  'Hàn Quốc',
  'Úc (Australia)',
  'Châu Âu (EU)',
  'Mỹ / Bắc Mỹ (US/CA)',
];

const LANGUAGE_OPTIONS = [
  'Tiếng Việt',
  'Tiếng Việt & Tiếng Anh',
  'Tiếng Anh',
  'Tiếng Nhật',
  'Tiếng Hàn',
  'Tiếng Trung',
  'Tiếng Pháp',
];

const normalizeSearchText = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

function SearchableCombobox({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  options: string[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedQuery = normalizeSearchText(query.trim());
  const filtered = normalizedQuery
    ? options.filter((opt) => normalizeSearchText(opt).includes(normalizedQuery))
    : options;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-surface py-2 pl-8 pr-8 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:outline-hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onChange('');
              setOpen(true);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground cursor-pointer"
            title="Xóa"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-lg">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-2xs text-text-muted">
              Không có gợi ý khớp — nhấn giữ nguyên <strong className="text-foreground">&ldquo;{query}&rdquo;</strong>
            </div>
          ) : (
            filtered.map((opt) => {
              const isSelected = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(opt);
                    setQuery(opt);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-foreground hover:bg-surface-subtle'
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

const FIXED_BUDGET_PRESETS = [
  { label: '5tr – 15tr', min: '5000000', max: '15000000' },
  { label: '15tr – 40tr', min: '15000000', max: '40000000' },
  { label: '40tr – 100tr', min: '40000000', max: '100000000' },
  { label: '100tr – 250tr', min: '100000000', max: '250000000' },
];

const HOURLY_BUDGET_PRESETS = [
  { label: '150k – 300k/h', min: '150000', max: '300000' },
  { label: '300k – 500k/h', min: '300000', max: '500000' },
  { label: '500k – 900k/h', min: '500000', max: '900000' },
];

const addDaysIso = (baseIso: string, days: number) => {
  const d = baseIso ? new Date(baseIso) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return d.toISOString().substring(0, 10);
};

export default function ClientProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [projectSearch, setProjectSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | number>('all');
  const [projectsPage, setProjectsPage] = useState(1);
  const PROJECTS_PAGE_SIZE = 6;

  // Create / Edit Wizard state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [creating, setCreating] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [publishImmediately, setPublishImmediately] = useState(true);

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web & Software Development');
  const [subCategory, setSubCategory] = useState('Fullstack Development');
  const [description, setDescription] = useState('');
  const [fileAttachments, setFileAttachments] = useState<string[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Step 2: Skills
  const [selectedSkillRequirements, setSelectedSkillRequirements] = useState<ProjectSkillRequirement[]>([]);
  const [skillSearch, setSkillSearch] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<number>(1);

  // Step 3: Scope & Dates
  const [scope, setScope] = useState<number>(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [locationPreference, setLocationPreference] = useState('Worldwide');
  const [preferredLanguage, setPreferredLanguage] = useState('Tiếng Việt & Tiếng Anh');

  // Step 4: Pricing & Budget (VND)
  const [pricingType, setPricingType] = useState<number>(0);
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [hourlyRateMin, setHourlyRateMin] = useState('');
  const [hourlyRateMax, setHourlyRateMax] = useState('');

  // Selected project & Smart Match state
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<CandidateMatch[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [generatingMatches, setGeneratingMatches] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [dismissingId, setDismissingId] = useState<string | null>(null);

  // Project lifecycle actions state
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [closingProject, setClosingProject] = useState<Project | null>(null);
  const [closingLoading, setClosingLoading] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Offer Composer & Candidate Profile Modal state
  const [inspectFreelancerId, setInspectFreelancerId] = useState<string | null>(null);
  const [offerTarget, setOfferTarget] = useState<{ id: string; name: string } | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);
  const [openInvitesByProject, setOpenInvitesByProject] = useState<Record<string, Record<string, string>>>({});
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (router.isReady && typeof router.query.q === 'string') {
      setProjectSearch(router.query.q);
    }
  }, [router.isReady, router.query.q]);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [projRes, skillsRes, invRes] = await Promise.all([
        apiClient<Project[]>('/projects/my-projects'),
        apiClient<Skill[]>('/skills'),
        apiClient<Array<{ id: string; projectId: string; freelancerId: string; status: number }>>(
          '/handshake/invitations'
        ).catch(() => ({ success: false, data: [] })),
      ]);

      if (projRes.success && projRes.data) {
        setProjects(projRes.data);
        setSelectedProjectId((prev) => {
          if (prev && projRes.data!.some((p) => p.id === prev)) return prev;
          return projRes.data!.length > 0 ? projRes.data![0].id : null;
        });
      }
      if (skillsRes.success && skillsRes.data) {
        setAvailableSkills(skillsRes.data);
      }
      if (invRes.success && invRes.data) {
        const map: Record<string, Record<string, string>> = {};
        for (const inv of invRes.data) {
          if (inv.status === 0 || inv.status === 1 || inv.status === 2 || inv.status === 4) {
            if (!map[inv.projectId]) map[inv.projectId] = {};
            map[inv.projectId][inv.freelancerId] = inv.id;
          }
        }
        setOpenInvitesByProject(map);
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setError(err.error.message || 'Lỗi khi tải danh sách dự án.');
      } else {
        setError('Không thể kết nối đến máy chủ.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || null;

  const fetchMatchesForProject = useCallback(async (projectId: string) => {
    try {
      setLoadingMatches(true);
      setMatchError(null);
      const res = await apiClient<CandidateMatch[]>(`/projects/${projectId}/matches`);
      if (res.success && res.data) {
        setCandidates(res.data.filter((m) => m.status !== 3));
      } else {
        setCandidates([]);
      }
    } catch (err: unknown) {
      setCandidates([]);
      if (err instanceof ApiException) {
        setMatchError(err.error.message || 'Không thể tải danh sách Smart Match.');
      }
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  const activeProjectId = activeProject?.id;
  const activeProjectStatus = activeProject?.status;

  useEffect(() => {
    if (!activeProjectId || activeProjectStatus !== 2) {
      setCandidates([]);
      setMatchError(null);
      return;
    }
    fetchMatchesForProject(activeProjectId);
  }, [activeProjectId, activeProjectStatus, fetchMatchesForProject]);

  const handleGenerateMatches = async (projectId: string) => {
    try {
      setGeneratingMatches(true);
      setMatchError(null);
      const res = await apiClient<CandidateMatch[]>(`/projects/${projectId}/matches/generate`, {
        method: 'POST',
      });
      if (res.success && res.data) {
        setCandidates(res.data.filter((m) => m.status !== 3));
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setMatchError(err.error.message || 'Không thể chạy thuật toán Smart Match.');
      } else {
        setMatchError('Lỗi kết nối khi chạy Smart Match.');
      }
    } finally {
      setGeneratingMatches(false);
    }
  };

  const handleDismissMatch = async (match: CandidateMatch) => {
    try {
      setDismissingId(match.id);
      setMatchError(null);
      const res = await apiClient(`/projects/matches/${match.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 3 }), // Dismissed
      });
      if (res.success) {
        setCandidates((prev) => prev.filter((c) => c.id !== match.id));
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setMatchError(err.error.message || 'Không thể bỏ qua ứng viên này.');
      } else {
        setMatchError('Lỗi kết nối khi cập nhật trạng thái ứng viên.');
      }
    } finally {
      setDismissingId(null);
    }
  };

  const handleToggleSkill = (skill: Skill) => {
    const existing = selectedSkillRequirements.find((s) => s.skillId === skill.id);
    if (existing) {
      setSelectedSkillRequirements((prev) => prev.filter((s) => s.skillId !== skill.id));
    } else {
      setSelectedSkillRequirements((prev) => [
        ...prev,
        {
          skillId: skill.id,
          skillName: skill.name,
          isMandatory: true,
          minimumExperienceYears: 0,
        },
      ]);
    }
  };

  const handleUpdateSkillMandatory = (skillId: string, isMandatory: boolean) => {
    setSelectedSkillRequirements((prev) =>
      prev.map((s) => (s.skillId === skillId ? { ...s, isMandatory } : s))
    );
  };

  const handleUpdateSkillYears = (skillId: string, minimumExperienceYears: number) => {
    setSelectedSkillRequirements((prev) =>
      prev.map((s) => (s.skillId === skillId ? { ...s, minimumExperienceYears } : s))
    );
  };

  const handleSelectScope = (nextScope: number) => {
    setScope(nextScope);
    const baseStart = startDate || new Date().toISOString().substring(0, 10);
    if (!startDate) setStartDate(baseStart);
    const days = nextScope === 0 ? 14 : nextScope === 1 ? 60 : 120;
    setEndDate(addDaysIso(baseStart, days));
  };

  const applyTemplate = (tpl: (typeof PROJECT_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setSubCategory(tpl.subCategory);
    setDescription(tpl.description);
    setScope(tpl.scope);
    setExperienceLevel(tpl.experienceLevel);
    setPricingType(0);
    setBudgetMin(tpl.budgetMin);
    setBudgetMax(tpl.budgetMax);

    const today = new Date().toISOString().substring(0, 10);
    setStartDate(today);
    setEndDate(addDaysIso(today, tpl.scope === 0 ? 14 : tpl.scope === 1 ? 60 : 120));

    const matchedSkills = availableSkills
      .filter((sk) =>
        tpl.skillKeywords.some((kw) => sk.name.toLowerCase().includes(kw))
      )
      .slice(0, 4);

    if (matchedSkills.length > 0) {
      setSelectedSkillRequirements(
        matchedSkills.map((sk, idx) => ({
          skillId: sk.id,
          skillName: sk.name,
          isMandatory: idx < 2,
          minimumExperienceYears: tpl.experienceLevel === 2 ? 3 : 0,
        }))
      );
    }
  };

  const insertDescriptionSection = (snippet: string) => {
    setDescription((prev) => (prev.trim() ? `${prev.trim()}\n${snippet}` : snippet));
  };

  const timelineDays = (() => {
    if (!startDate || !endDate) return null;
    const diff = Math.round(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return Number.isNaN(diff) ? null : diff;
  })();

  const resetForm = () => {
    setEditingProject(null);
    setWizardStep(1);
    setWizardError(null);
    setTitle('');
    setCategory('Web & Software Development');
    setSubCategory('Fullstack Development');
    setDescription('');
    setFileAttachments([]);
    setSelectedSkillRequirements([]);
    setSkillSearch('');
    setExperienceLevel(1);
    setScope(1);
    setStartDate('');
    setEndDate('');
    setLocationPreference('Worldwide');
    setPreferredLanguage('Tiếng Việt & Tiếng Anh');
    setPricingType(0);
    setBudgetMin('');
    setBudgetMax('');
    setHourlyRateMin('');
    setHourlyRateMax('');
    setPublishImmediately(true);
  };

  const openEditWizard = (proj: Project) => {
    setEditingProject(proj);
    setWizardStep(1);
    setWizardError(null);
    setTitle(proj.title);
    setCategory(proj.category || 'Web & Software Development');
    setSubCategory(proj.subCategory || '');
    setDescription(proj.description);
    setFileAttachments(proj.fileAttachments || []);
    setSelectedSkillRequirements(proj.skillRequirements || []);
    setSkillSearch('');
    setExperienceLevel(proj.experienceLevel ?? 1);
    setScope(proj.scope ?? 1);
    setStartDate(proj.startDate ? proj.startDate.substring(0, 10) : '');
    setEndDate(proj.endDate ? proj.endDate.substring(0, 10) : '');
    setLocationPreference(proj.locationPreference || 'Worldwide');
    setPreferredLanguage(proj.preferredLanguage || 'Tiếng Việt & Tiếng Anh');
    setPricingType(proj.pricingType ?? 0);
    setBudgetMin(proj.budgetMin != null ? String(proj.budgetMin) : '');
    setBudgetMax(proj.budgetMax != null ? String(proj.budgetMax) : '');
    setHourlyRateMin(proj.hourlyRateMin != null ? String(proj.hourlyRateMin) : '');
    setHourlyRateMax(proj.hourlyRateMax != null ? String(proj.hourlyRateMax) : '');
    setPublishImmediately(false);
    setShowCreateModal(true);
  };

  const openCloneWizard = (proj: Project) => {
    setEditingProject(null);
    setWizardStep(1);
    setWizardError(null);
    setTitle(`${proj.title} (Bản sao)`);
    setCategory(proj.category || 'Web & Software Development');
    setSubCategory(proj.subCategory || '');
    setDescription(proj.description);
    setFileAttachments(proj.fileAttachments || []);
    setSelectedSkillRequirements(
      (proj.skillRequirements || []).map((r) => ({
        skillId: r.skillId,
        skillName: r.skillName,
        isMandatory: r.isMandatory,
        minimumExperienceYears: r.minimumExperienceYears ?? 0,
      }))
    );
    setSkillSearch('');
    setExperienceLevel(proj.experienceLevel ?? 1);
    setScope(proj.scope ?? 1);
    setStartDate(proj.startDate ? proj.startDate.substring(0, 10) : '');
    setEndDate(proj.endDate ? proj.endDate.substring(0, 10) : '');
    setLocationPreference(proj.locationPreference || 'Remote toàn cầu (Worldwide)');
    setPreferredLanguage(proj.preferredLanguage || 'Tiếng Việt & Tiếng Anh');
    setPricingType(proj.pricingType ?? 0);
    setBudgetMin(proj.budgetMin != null ? String(proj.budgetMin) : '');
    setBudgetMax(proj.budgetMax != null ? String(proj.budgetMax) : '');
    setHourlyRateMin(proj.hourlyRateMin != null ? String(proj.hourlyRateMin) : '');
    setHourlyRateMax(proj.hourlyRateMax != null ? String(proj.hourlyRateMax) : '');
    setPublishImmediately(true);
    setShowCreateModal(true);
  };

  const validateWizardUpToStep = (targetStep: 1 | 2 | 3 | 4 | 'submit'): string | null => {
    if (targetStep === 1) return null;
    if (!title.trim() || !description.trim()) {
      return 'Vui lòng nhập đầy đủ tiêu đề và mô tả dự án ở Bước 1.';
    }
    if (targetStep === 2) return null;
    if (selectedSkillRequirements.length === 0) {
      return 'Vui lòng chọn ít nhất 1 kỹ năng yêu cầu ở Bước 2.';
    }
    if (!selectedSkillRequirements.some((s) => s.isMandatory)) {
      return 'Vui lòng đánh dấu ít nhất 1 kỹ năng là Bắt buộc để thuật toán Smart Match sàng lọc ứng viên chính xác.';
    }
    if (targetStep === 3) return null;
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return 'Hạn chót bàn giao phải sau hoặc bằng ngày bắt đầu dự kiến.';
    }
    if (targetStep === 4) return null;

    // 'submit' checks
    if (pricingType === 0) {
      const minVal = budgetMin ? parseFloat(budgetMin) : null;
      const maxVal = budgetMax ? parseFloat(budgetMax) : null;
      if (minVal !== null && maxVal !== null && minVal > maxVal) {
        return 'Ngân sách tối đa phải lớn hơn hoặc bằng ngân sách tối thiểu.';
      }
      if (publishImmediately && (!maxVal || maxVal <= 0)) {
        return 'Vui lòng nhập ngân sách tối đa lớn hơn 0 VND trước khi xuất bản dự án.';
      }
    } else {
      const minVal = hourlyRateMin ? parseFloat(hourlyRateMin) : null;
      const maxVal = hourlyRateMax ? parseFloat(hourlyRateMax) : null;
      if (minVal !== null && maxVal !== null && minVal > maxVal) {
        return 'Mức thù lao giờ tối đa phải lớn hơn hoặc bằng mức tối thiểu.';
      }
      if (publishImmediately && (!maxVal || maxVal <= 0)) {
        return 'Vui lòng nhập mức thù lao giờ tối đa lớn hơn 0 VND/giờ trước khi xuất bản dự án.';
      }
    }
    return null;
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateWizardUpToStep('submit');
    if (validationErr) {
      setWizardError(validationErr);
      return;
    }

    setCreating(true);
    setWizardError(null);

    try {
      const basePayload = {
        title: title.trim(),
        description: description.trim(),
        category,
        subCategory,
        pricingType,
        budgetMin: pricingType === 0 && budgetMin ? parseFloat(budgetMin) : null,
        budgetMax: pricingType === 0 && budgetMax ? parseFloat(budgetMax) : null,
        hourlyRateMin: pricingType === 1 && hourlyRateMin ? parseFloat(hourlyRateMin) : null,
        hourlyRateMax: pricingType === 1 && hourlyRateMax ? parseFloat(hourlyRateMax) : null,
        scope,
        experienceLevel,
        locationPreference,
        preferredLanguage,
        startDate: startDate ? new Date(startDate).toISOString() : null,
        endDate: endDate ? new Date(endDate).toISOString() : null,
        fileAttachments,
      };

      if (editingProject) {
        const projId = editingProject.id;
        await apiClient(`/projects/${projId}`, {
          method: 'PUT',
          body: JSON.stringify(basePayload),
        });

        const oldReqs = editingProject.skillRequirements || [];
        const removed = oldReqs.filter(
          (o) => !selectedSkillRequirements.some((n) => n.skillId === o.skillId)
        );
        for (const rem of removed) {
          await apiClient(`/projects/${projId}/skills/${rem.skillId}`, {
            method: 'DELETE',
          });
        }

        for (const req of selectedSkillRequirements) {
          const prev = oldReqs.find((o) => o.skillId === req.skillId);
          if (
            !prev ||
            prev.isMandatory !== req.isMandatory ||
            (prev.minimumExperienceYears ?? 0) !== (req.minimumExperienceYears ?? 0)
          ) {
            await apiClient(`/projects/${projId}/skills`, {
              method: 'POST',
              body: JSON.stringify({
                skillId: req.skillId,
                isMandatory: req.isMandatory,
                minimumExperienceYears: req.minimumExperienceYears ?? 0,
              }),
            });
          }
        }

        // Sync editingProject.skillRequirements immediately so retrying publish never re-deletes removed skills
        setEditingProject((prev) =>
          prev ? { ...prev, skillRequirements: [...selectedSkillRequirements] } : null
        );

        if (publishImmediately) {
          await apiClient(`/projects/${projId}/publish`, { method: 'POST' });
          await handleGenerateMatches(projId);
          setActionBanner('Đã cập nhật, xuất bản dự án và chạy Smart Match Top 3.');
        } else {
          setActionBanner('Đã cập nhật bản nháp dự án thành công.');
        }

        setShowCreateModal(false);
        resetForm();
        await fetchProjects();
        setSelectedProjectId(projId);
      } else {
        const res = await apiClient<{ id: string }>('/projects', {
          method: 'POST',
          body: JSON.stringify({
            ...basePayload,
            skillRequirements: selectedSkillRequirements.map((s) => ({
              skillId: s.skillId,
              isMandatory: s.isMandatory,
              minimumExperienceYears: s.minimumExperienceYears ?? 0,
            })),
          }),
        });

        if (res.success && res.data) {
          const newProjId = res.data.id;
          // Track created Draft immediately so if /publish fails, retrying updates this Draft instead of creating duplicates
          setEditingProject({
            id: newProjId,
            title: basePayload.title,
            description: basePayload.description,
            category: basePayload.category,
            subCategory: basePayload.subCategory,
            pricingType: basePayload.pricingType,
            budgetMin: basePayload.budgetMin ?? undefined,
            budgetMax: basePayload.budgetMax ?? undefined,
            hourlyRateMin: basePayload.hourlyRateMin ?? undefined,
            hourlyRateMax: basePayload.hourlyRateMax ?? undefined,
            scope: basePayload.scope,
            experienceLevel: basePayload.experienceLevel,
            locationPreference: basePayload.locationPreference,
            preferredLanguage: basePayload.preferredLanguage,
            startDate: basePayload.startDate ?? undefined,
            endDate: basePayload.endDate ?? undefined,
            fileAttachments: basePayload.fileAttachments,
            status: 1,
            createdAt: new Date().toISOString(),
            skillRequirements: [...selectedSkillRequirements],
          });

          if (publishImmediately) {
            await apiClient(`/projects/${newProjId}/publish`, { method: 'POST' });
            await handleGenerateMatches(newProjId);
            setActionBanner('Đã đăng dự án và tìm Top 3 ứng viên Smart Match!');
          } else {
            setActionBanner('Đã lưu dự án dưới dạng Bản nháp.');
          }
          setShowCreateModal(false);
          resetForm();
          await fetchProjects();
          setSelectedProjectId(newProjId);
        }
      }
    } catch (err: unknown) {
      await fetchProjects();
      setWizardError(
        err instanceof ApiException ? err.error.message : 'Lưu dự án thất bại. Vui lòng thử lại.'
      );
    } finally {
      setCreating(false);
    }
  };

  const handlePublishDraft = async (project: Project) => {
    try {
      setPublishingId(project.id);
      setError(null);
      setActionBanner(null);
      await apiClient(`/projects/${project.id}/publish`, { method: 'POST' });
      await fetchProjects();
      await handleGenerateMatches(project.id);
      setActionBanner(`Đã xuất bản dự án "${project.title}" và chạy Smart Match Top 3.`);
    } catch (err: unknown) {
      setError(err instanceof ApiException ? err.error.message : 'Không thể xuất bản dự án.');
    } finally {
      setPublishingId(null);
    }
  };

  const handleCloseProject = async () => {
    if (!closingProject) return;
    try {
      setClosingLoading(true);
      setError(null);
      await apiClient(`/projects/${closingProject.id}/close`, { method: 'POST' });
      setActionBanner(`Đã đóng dự án "${closingProject.title}".`);
      setClosingProject(null);
      await fetchProjects();
    } catch (err: unknown) {
      setError(err instanceof ApiException ? err.error.message : 'Không thể đóng dự án.');
      setClosingProject(null);
    } finally {
      setClosingLoading(false);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingFile(true);
      setWizardError(null);
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiUploadFile<{ url: string }>('/media/upload', formData);
      if (res.success && res.data?.url) {
        setFileAttachments((prev) => [...prev, res.data!.url]);
      }
    } catch (err: unknown) {
      setWizardError(err instanceof ApiException ? err.error.message : 'Tải tệp đính kèm thất bại.');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const filteredProjects = projects.filter((proj) => {
    const query = projectSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      proj.title.toLowerCase().includes(query) ||
      proj.description.toLowerCase().includes(query) ||
      (proj.category && proj.category.toLowerCase().includes(query));

    if (!matchesQuery) return false;
    if (statusFilter === 5) return proj.status === 5 || proj.status === 6;
    if (statusFilter !== 'all' && proj.status !== statusFilter) return false;
    return true;
  });

  const renderProjectBudget = (proj: Project) => {
    if (proj.pricingType === 1) {
      return `${formatHourlyVnd(proj.hourlyRateMin)} – ${formatHourlyVnd(proj.hourlyRateMax)}`;
    }
    return `${formatVnd(proj.budgetMin)} – ${formatVnd(proj.budgetMax)}`;
  };

  return (
    <DashboardLayout>
      <Head>
        <title>Quản Lý Dự Án & Tuyển Dụng | NASH Client Portal</title>
      </Head>

      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Quản Lý Dự Án & Smart Match Top 3
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Đăng tin tuyển dụng chuẩn hóa, lọc ứng viên chính xác bằng thuật toán Explainable Matching.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Đăng dự án tuyển dụng mới
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {actionBanner && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{actionBanner}</span>
            </div>
            <button
              onClick={() => setActionBanner(null)}
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main 2-Column Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Project List (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Dự án của bạn ({filteredProjects.length}/{projects.length})
                </h2>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Tìm kiếm theo tiêu đề, mô tả dự án..."
                  className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all' as const, label: 'Tất cả' },
                  { key: 1, label: 'Nháp' },
                  { key: 2, label: 'Đang tuyển' },
                  { key: 3, label: 'Đang chạy' },
                  { key: 4, label: 'Hoàn thành' },
                  { key: 5, label: 'Đã đóng' },
                ].map((tab) => (
                  <button
                    key={String(tab.key)}
                    type="button"
                    onClick={() => { setStatusFilter(tab.key); setProjectsPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-3xs font-semibold border transition-colors cursor-pointer ${
                      statusFilter === tab.key
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface text-text-secondary border-border hover:bg-surface-subtle'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-surface text-xs text-text-muted">
                Đang tải danh sách dự án...
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
                <Briefcase className="h-10 w-10 text-text-muted mb-2 stroke-1" />
                <p className="text-xs font-bold text-foreground">
                  {projects.length === 0 ? 'Chưa có dự án nào' : 'Không tìm thấy dự án khớp bộ lọc'}
                </p>
                <p className="text-2xs text-text-muted mt-1 max-w-xs">
                  {projects.length === 0
                    ? 'Bấm "Đăng dự án tuyển dụng mới" để tìm các Freelancer sở hữu huy hiệu năng lực chuẩn hóa.'
                    : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {paginateItems(filteredProjects, projectsPage, PROJECTS_PAGE_SIZE).map((proj) => {
                  const isSelected = proj.id === selectedProjectId;
                  const statusMeta = PROJECT_STATUS_META[proj.status] || PROJECT_STATUS_META[1];
                  return (
                    <div
                      key={proj.id}
                      onClick={() => {
                        setSelectedProjectId(proj.id);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                          setTimeout(() => {
                            detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 50);
                        }
                      }}
                      className={`group relative rounded-xl border p-4 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-primary bg-primary-soft/30 shadow-xs'
                          : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-subtle/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${statusMeta.dot}`} />
                            <h3 className="text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">
                              {proj.title}
                            </h3>
                          </div>
                          <p className="mt-1 text-2xs text-text-secondary line-clamp-2 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isSelected ? 'text-primary translate-x-1' : 'text-text-muted'
                          }`}
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-border/50 text-3xs text-text-muted">
                        <span className="font-semibold text-foreground font-mono">
                          {renderProjectBudget(proj)}
                        </span>
                        <span>•</span>
                        <span>{proj.skillRequirements?.length || 0} kỹ năng yêu cầu</span>
                        <span
                          className={`ml-auto rounded-full px-2 py-0.5 font-bold border ${statusMeta.badge}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <Pagination
                  page={projectsPage}
                  total={filteredProjects.length}
                  pageSize={PROJECTS_PAGE_SIZE}
                  onPageChange={setProjectsPage}
                />
              </div>
            )}
          </div>

          {/* Right Column: Smart Match Top 3 for Active Project (7 Cols) */}
          <div ref={detailRef} className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5">
              {activeProject ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-border/70 pb-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-3xs font-bold text-primary">
                        <Sparkles className="h-3 w-3" /> Thuật Toán Khớp Lệnh Explainable Match
                      </div>
                      <h2 className="text-base font-bold text-foreground">{activeProject.title}</h2>
                      <p className="text-2xs text-text-muted">
                        {activeProject.category || 'Công nghệ thông tin'} •{' '}
                        {activeProject.experienceLevel === 2
                          ? 'Yêu cầu: Chuyên gia (Expert)'
                          : activeProject.experienceLevel === 0
                          ? 'Yêu cầu: Cơ bản (Entry)'
                          : 'Yêu cầu: Trung cấp (Intermediate)'}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-2xs text-text-muted">Ngân sách dự kiến</div>
                      <div className="text-sm font-extrabold text-foreground font-mono">
                        {activeProject.pricingType === 1
                          ? `${formatHourlyVnd(activeProject.hourlyRateMin)} – ${formatHourlyVnd(activeProject.hourlyRateMax)}`
                          : formatVnd(activeProject.budgetMax ?? activeProject.budgetMin ?? 0)}
                      </div>
                    </div>
                  </div>

                  {/* Project Lifecycle Action Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProject.status === 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditWizard(activeProject)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Chỉnh sửa bản nháp
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePublishDraft(activeProject)}
                          disabled={publishingId === activeProject.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                        >
                          <Rocket className="h-3.5 w-3.5" />
                          {publishingId === activeProject.id
                            ? 'Đang xuất bản...'
                            : 'Xuất bản & Tìm Top 3'}
                        </button>
                      </>
                    )}

                    {activeProject.status === 2 && (
                      <button
                        type="button"
                        onClick={() => handleGenerateMatches(activeProject.id)}
                        disabled={generatingMatches}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary-soft/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary-soft/60 disabled:opacity-50 cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${generatingMatches ? 'animate-spin' : ''}`}
                        />
                        {generatingMatches ? 'Đang tính toán...' : 'Làm mới Smart Match'}
                      </button>
                    )}

                    {activeProject.status !== 1 && (
                      <button
                        type="button"
                        onClick={() => openCloneWizard(activeProject)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5 text-primary" />
                        Nhân bản dự án
                      </button>
                    )}

                    {(activeProject.status === 3 || activeProject.status === 4) && (
                      <Link
                        href="/dashboard/work"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
                      >
                        Đi tới Hợp đồng &amp; Nghiệm thu →
                      </Link>
                    )}

                    {(activeProject.status === 1 || activeProject.status === 2) && (
                      <button
                        type="button"
                        onClick={() => setClosingProject(activeProject)}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Đóng dự án
                      </button>
                    )}
                  </div>

                  {/* Skills tags */}
                  <div className="space-y-1.5">
                    <span className="text-2xs font-semibold text-text-muted">
                      Kỹ năng bắt buộc & ưu tiên:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.skillRequirements.map((req) => (
                        <span
                          key={req.skillId}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-3xs font-semibold border ${
                            req.isMandatory
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-surface-subtle text-foreground border-border'
                          }`}
                        >
                          {req.skillName}
                          <span className="opacity-60 text-4xs">
                            ({req.isMandatory ? 'Bắt buộc' : 'Ưu tiên'})
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Project File Attachments */}
                  {activeProject.fileAttachments && activeProject.fileAttachments.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-2xs font-semibold text-text-muted">
                        Tài liệu đặc tả đính kèm ({activeProject.fileAttachments.length}):
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeProject.fileAttachments.map((fileUrl, idx) => (
                          <a
                            key={idx}
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-2xs font-medium text-primary hover:underline"
                          >
                            <Paperclip className="h-3 w-3" />
                            Tài liệu #{idx + 1}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Top 3 Matches Section */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-primary" /> Top Ứng Viên Phù Hợp Nhất
                      </h3>
                      <span className="text-3xs text-text-muted">Tối đa 3 ứng viên xuất sắc nhất</span>
                    </div>

                    {inviteSuccess && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                        <span>{inviteSuccess}</span>
                        <Link
                          href="/dashboard/matches"
                          className="text-primary underline hover:text-primary-hover"
                        >
                          Xem trong Lời mời & Bắt tay →
                        </Link>
                      </div>
                    )}

                    {matchError && (
                      <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700">
                        {matchError}
                      </div>
                    )}

                    {loadingMatches || generatingMatches ? (
                      <div className="flex h-36 items-center justify-center text-xs text-text-muted">
                        Đang phân tích và tính toán điểm khớp lệnh...
                      </div>
                    ) : candidates.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border bg-surface-subtle/50 p-6 text-center text-xs text-text-muted space-y-2">
                        {activeProject.status === 1 ? (
                          <p>
                            Dự án đang ở trạng thái Nháp. Hãy bấm &quot;Xuất bản &amp; Tìm Top 3&quot; để hệ thống tự động tìm ứng viên.
                          </p>
                        ) : activeProject.status === 3 || activeProject.status === 4 ? (
                          <div className="space-y-2">
                            <p className="text-foreground font-semibold">
                              {activeProject.status === 3
                                ? 'Dự án đã chốt hợp đồng và đang trong giai đoạn triển khai.'
                                : 'Dự án này đã hoàn thành hợp đồng thành công.'}
                            </p>
                            <Link
                              href="/dashboard/work"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
                            >
                              Quản lý Hợp đồng &amp; Mốc nghiệm thu →
                            </Link>
                          </div>
                        ) : (activeProject.status === 5 || activeProject.status === 6) ? (
                          <p>Dự án này đã đóng.</p>
                        ) : (
                          <>
                            <p>
                              Hiện chưa có ứng viên nào đáp ứng đầy đủ 100% các điều kiện kỹ năng bắt buộc hoặc chưa có dữ liệu Smart Match.
                            </p>
                            {activeProject.status === 2 && (
                              <button
                                type="button"
                                onClick={() => handleGenerateMatches(activeProject.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                Chạy Smart Match ngay
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {candidates.map((cand, idx) => (
                          <div
                            key={cand.id || cand.freelancerId}
                            className="rounded-xl border border-border bg-surface-subtle/40 p-4 transition-all hover:border-primary/50 space-y-3"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">
                                  {cand.freelancerName?.[0] || 'F'}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-xs font-bold text-foreground">
                                      {cand.freelancerName}
                                    </h4>
                                    {idx === 0 && (
                                      <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-4xs font-extrabold">
                                        TOP 1 MATCH
                                      </span>
                                    )}
                                    {cand.matchVersion && (
                                      <span className="rounded bg-surface px-1.5 py-0.5 text-4xs font-mono text-text-muted border border-border">
                                        {cand.matchVersion}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-2xs text-text-muted">
                                    Xếp hạng #{idx + 1}
                                    {cand.headline ? ` • ${cand.headline}` : ''}
                                    {cand.yearsOfExperience != null ? ` • ${cand.yearsOfExperience} năm KN` : ''}
                                    {cand.hourlyRate ? ` • ${formatHourlyVnd(cand.hourlyRate)}` : ''}
                                  </div>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="text-base font-black text-primary">
                                  {Math.round(cand.score)}%
                                </span>
                                <div className="text-3xs text-text-muted">Điểm tương thích</div>
                              </div>
                            </div>

                            {/* Reason Code Pills & Explanation */}
                            <div className="rounded-lg bg-surface p-2.5 border border-border text-2xs space-y-2">
                              {cand.reasonCodes && cand.reasonCodes.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {cand.reasonCodes.map((code) => (
                                    <span
                                      key={code}
                                      className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-4xs font-semibold text-emerald-700"
                                    >
                                      {REASON_CODE_LABELS[code] || code}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <div className="font-semibold text-foreground">
                                Căn cứ giải thích khớp lệnh:
                              </div>
                              {cand.reasons && cand.reasons.length > 0 ? (
                                <ul className="list-disc pl-4 space-y-0.5 text-text-secondary text-3xs">
                                  {cand.reasons.map((reason, rIdx) => (
                                    <li key={rIdx} className="text-emerald-700 font-medium">
                                      {reason}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-3xs text-text-muted">
                                  Đáp ứng các yêu cầu kỹ năng bắt buộc và khả năng sẵn sàng nhận việc.
                                </p>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectFreelancerId(cand.freelancerId);
                                  if (cand.id && cand.status < 2) {
                                    apiClient(`/projects/matches/${cand.id}/status`, {
                                      method: 'PUT',
                                      body: JSON.stringify({ status: 2 }),
                                    }).catch(() => {});
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
                              >
                                <UserCheck className="h-3.5 w-3.5 text-primary" />
                                Xem hồ sơ đầy đủ
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDismissMatch(cand)}
                                disabled={dismissingId === cand.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-subtle hover:text-foreground disabled:opacity-50 cursor-pointer"
                              >
                                <EyeOff className="h-3 w-3" />
                                {dismissingId === cand.id ? 'Đang ẩn...' : 'Bỏ qua'}
                              </button>
                              {openInvitesByProject[activeProject.id]?.[cand.freelancerId] ? (
                                <Link
                                  href={`/dashboard/matches?id=${openInvitesByProject[activeProject.id][cand.freelancerId]}`}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                  Đã mời • Xem đàm phán →
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOfferTarget({
                                      id: cand.freelancerId,
                                      name: cand.freelancerName,
                                    })
                                  }
                                  disabled={activeProject.status !== 2}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                  <Send className="h-3 w-3" />
                                  Gửi lời mời &amp; Hợp đồng
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-text-muted">
                  Chọn một dự án ở danh sách bên trái để xem ứng viên Smart Match.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4-Step Project Creation / Edit Wizard Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header & Interactive Step Indicator */}
            <div className="border-b border-border bg-surface-subtle p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {editingProject
                      ? 'Chỉnh Sửa Dự Án Bản Nháp'
                      : 'Đăng Tin Tuyển Dụng & Dự Án Mới'}
                  </h3>
                  <p className="text-2xs text-text-muted">
                    Bước {wizardStep}/4:{' '}
                    {wizardStep === 1
                      ? 'Tiêu đề, Mẫu nhanh & Chuyên ngành'
                      : wizardStep === 2
                      ? 'Kỹ năng & Trình độ yêu cầu'
                      : wizardStep === 3
                      ? 'Quy mô & Mốc thời gian'
                      : 'Ngân sách & Xác nhận đăng dự án'}
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg p-1.5 text-text-muted hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {([
                  { step: 1, label: '1. Ý tưởng' },
                  { step: 2, label: '2. Kỹ năng' },
                  { step: 3, label: '3. Thời gian' },
                  { step: 4, label: '4. Ngân sách' },
                ] as const).map((item) => {
                  const stepValidationErr = validateWizardUpToStep(item.step);
                  const canJump = item.step <= wizardStep || stepValidationErr === null;
                  const isActive = wizardStep === item.step;
                  const isDone = wizardStep > item.step;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => {
                        if (!canJump && stepValidationErr) {
                          setWizardError(stepValidationErr);
                          return;
                        }
                        setWizardError(null);
                        setWizardStep(item.step);
                      }}
                      className={`group text-left space-y-1.5 cursor-pointer ${!canJump ? 'opacity-60' : ''}`}
                    >
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          isActive
                            ? 'bg-primary'
                            : isDone
                            ? 'bg-emerald-500'
                            : 'bg-border group-hover:bg-primary/40'
                        }`}
                      />
                      <div
                        className={`text-3xs font-bold truncate ${
                          isActive
                            ? 'text-primary'
                            : isDone
                            ? 'text-emerald-700'
                            : 'text-text-muted'
                        }`}
                      >
                        {item.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Body: Wizard Steps */}
            <form onSubmit={handleSaveProject} className="flex-1 overflow-y-auto p-6 space-y-4">
              {wizardError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  {wizardError}
                </div>
              )}

              {/* STEP 1: Title, Templates & Category */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  {/* Quick-Start Templates (Create Mode Only) */}
                  {!editingProject && (
                    <div className="rounded-xl border border-primary/25 bg-primary-soft/20 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-2xs font-bold text-primary">
                          <Sparkles className="h-3.5 w-3.5" />
                          Mẫu khởi tạo nhanh (tự động điền gợi ý)
                        </span>
                        <span className="text-3xs text-text-muted">Chọn 1 mẫu để điền nhanh</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {PROJECT_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className="rounded-lg border border-primary/30 bg-surface px-2.5 py-1.5 text-2xs font-semibold text-foreground hover:border-primary hover:bg-primary-soft/40 transition-colors cursor-pointer"
                          >
                            + {tpl.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Tiêu đề công việc / dự án <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="VD: Xây dựng hệ thống Web Fullstack .NET 8 & Next.js"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Lĩnh vực chính</label>
                      <select
                        value={category}
                        onChange={(e) => {
                          const nextCat = e.target.value;
                          setCategory(nextCat);
                          const subs = CATEGORY_SUBCATEGORIES[nextCat];
                          if (subs && subs.length > 0 && !subs.includes(subCategory)) {
                            setSubCategory(subs[0]);
                          }
                        }}
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                      >
                        <option value="Web & Software Development">Phát triển Phần mềm & Web</option>
                        <option value="Mobile App Development">Lập trình Di động (iOS / Android)</option>
                        <option value="AI, Machine Learning & Data">Trí tuệ nhân tạo & Dữ liệu</option>
                        <option value="UI/UX & Product Design">Thiết kế Giao diện & Trải nghiệm (UI/UX)</option>
                        <option value="DevOps & Cloud Solutions">Hạ tầng Cloud & DevOps</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">Phân ngành cụ thể</label>
                      <input
                        type="text"
                        value={subCategory}
                        onChange={(e) => setSubCategory(e.target.value)}
                        placeholder="VD: Fullstack Engineering"
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Dynamic Sub-Category Quick Chips */}
                  {CATEGORY_SUBCATEGORIES[category] && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-3xs font-semibold text-text-muted">Gợi ý phân ngành:</span>
                      {CATEGORY_SUBCATEGORIES[category].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setSubCategory(sub)}
                          className={`rounded-full px-2.5 py-0.5 text-3xs font-semibold transition-colors cursor-pointer border ${
                            subCategory === sub
                              ? 'border-primary bg-primary text-white'
                              : 'border-border bg-surface-subtle text-text-secondary hover:border-primary/40 hover:text-foreground'
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-foreground">
                        Mô tả chi tiết bài toán & Yêu cầu bàn giao <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-3xs text-text-muted font-mono">
                        {description.trim().length} ký tự
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: '+ Mục tiêu', snippet: '• Mục tiêu dự án: ' },
                        { label: '+ Tính năng chính', snippet: '• Tính năng chính cần phát triển: ' },
                        { label: '+ Tiêu chí nghiệm thu', snippet: '• Tiêu chí bàn giao & nghiệm thu: ' },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => insertDescriptionSection(item.snippet)}
                          className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-3xs font-semibold text-text-secondary hover:border-primary/40 hover:text-primary cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={5}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Mô tả cụ thể bối cảnh dự án, các tính năng cần phát triển, yêu cầu bảo mật, tiến độ và tiêu chí nghiệm thu sản phẩm..."
                      className="w-full rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-foreground focus:border-primary focus:outline-hidden"
                    />
                  </div>

                  {/* Step 1 File Attachments */}
                  <div className="space-y-2 pt-1">
                    <label className="block text-xs font-semibold text-foreground">
                      Tài liệu đặc tả / Đính kèm (PDF, Word, Excel, Ảnh, ZIP • tối đa 10 MB)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-border/40 cursor-pointer">
                        <Paperclip className="h-3.5 w-3.5 text-primary" />
                        <span>{uploadingFile ? 'Đang tải lên...' : 'Chọn tệp đính kèm'}</span>
                        <input
                          type="file"
                          disabled={uploadingFile}
                          onChange={handleAttachmentUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {fileAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {fileAttachments.map((url, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-2xs text-foreground"
                          >
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline"
                            >
                              Tài liệu #{idx + 1}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setFileAttachments((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-text-muted hover:text-rose-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: Skills & Requirements */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-foreground">
                        Chọn các kỹ năng yêu cầu (Nhấn để chọn/bỏ chọn) <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-3xs font-semibold text-primary">
                        Đã chọn {selectedSkillRequirements.length} kỹ năng (
                        {selectedSkillRequirements.filter((s) => s.isMandatory).length} bắt buộc)
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="Tìm kiếm kỹ năng trong danh mục..."
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground mb-2"
                    />

                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2.5 border border-border rounded-xl bg-surface-subtle">
                      {availableSkills
                        .filter((s) => s.name.toLowerCase().includes(skillSearch.toLowerCase()))
                        .map((skill) => {
                          const isSelected = selectedSkillRequirements.some(
                            (s) => s.skillId === skill.id
                          );
                          return (
                            <button
                              type="button"
                              key={skill.id}
                              onClick={() => handleToggleSkill(skill)}
                              className={`rounded-lg px-2.5 py-1 text-2xs font-semibold transition-colors cursor-pointer border ${
                                isSelected
                                  ? 'bg-primary text-white border-primary'
                                  : 'bg-surface text-foreground border-border hover:bg-border/40'
                              }`}
                            >
                              {isSelected ? `✓ ${skill.name}` : `+ ${skill.name}`}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {selectedSkillRequirements.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-2xs font-bold text-foreground">
                        Cấu hình tiêu chí cho từng kỹ năng đã chọn:
                      </div>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {selectedSkillRequirements.map((req) => (
                          <div
                            key={req.skillId}
                            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border border-border bg-surface text-xs"
                          >
                            <span className="font-bold text-foreground">{req.skillName}</span>
                            <div className="flex items-center gap-3">
                              <select
                                value={req.minimumExperienceYears ?? 0}
                                onChange={(e) =>
                                  handleUpdateSkillYears(req.skillId, Number(e.target.value))
                                }
                                className="rounded-md border border-border bg-surface-subtle px-2 py-1 text-2xs font-medium text-foreground focus:border-primary focus:outline-hidden"
                              >
                                <option value={0}>Mọi cấp độ KN</option>
                                <option value={1}>1+ năm KN</option>
                                <option value={2}>2+ năm KN</option>
                                <option value={3}>3+ năm KN</option>
                                <option value={5}>5+ năm KN</option>
                              </select>
                              <label className="flex items-center gap-1.5 text-2xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={req.isMandatory}
                                  onChange={(e) =>
                                    handleUpdateSkillMandatory(req.skillId, e.target.checked)
                                  }
                                  className="rounded border-border text-primary"
                                />
                                <span
                                  className={
                                    req.isMandatory ? 'font-bold text-rose-600' : 'text-text-muted'
                                  }
                                >
                                  {req.isMandatory ? 'Bắt buộc' : 'Ưu tiên'}
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedSkillRequirements((prev) =>
                                    prev.filter((s) => s.skillId !== req.skillId)
                                  )
                                }
                                className="text-text-muted hover:text-rose-600 cursor-pointer"
                                title="Bỏ kỹ năng"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 pt-2 border-t border-border/60">
                    <label className="text-xs font-semibold text-foreground">
                      Cấp độ kinh nghiệm mong muốn
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { level: 0, label: 'Entry Level', desc: 'Cơ bản / 1 năm' },
                        { level: 1, label: 'Intermediate', desc: 'Thực chiến / 2-4 năm' },
                        { level: 2, label: 'Expert / Lead', desc: 'Chuyên sâu / 5+ năm' },
                      ].map((item) => (
                        <button
                          type="button"
                          key={item.level}
                          onClick={() => setExperienceLevel(item.level)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                            experienceLevel === item.level
                              ? 'border-primary bg-primary-soft text-foreground'
                              : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                          }`}
                        >
                          <div className="text-xs font-bold">{item.label}</div>
                          <div className="text-3xs text-text-muted">{item.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Scope & Timeline */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-foreground">Quy mô dự án</label>
                      <span className="text-3xs text-text-muted">Chọn quy mô để tự gợi ý hạn bàn giao</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { s: 0, label: 'Dự án Nhỏ', time: '1 - 2 tuần' },
                        { s: 1, label: 'Dự án Vừa', time: '1 - 3 tháng' },
                        { s: 2, label: 'Dự án Lớn', time: '> 3 - 6 tháng' },
                      ].map((item) => (
                        <button
                          type="button"
                          key={item.s}
                          onClick={() => handleSelectScope(item.s)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                            scope === item.s
                              ? 'border-primary bg-primary-soft text-foreground'
                              : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                          }`}
                        >
                          <div className="text-xs font-bold">{item.label}</div>
                          <div className="text-3xs text-text-muted">{item.time}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Ngày bắt đầu dự kiến
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Hạn chót bàn giao (Deadline)
                      </label>
                      <input
                        type="date"
                        min={startDate || undefined}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {timelineDays !== null && (
                    <div
                      className={`rounded-lg px-3 py-2 text-2xs font-semibold border ${
                        timelineDays >= 0
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      {timelineDays > 0
                        ? `Thời lượng dự kiến: ${timelineDays} ngày (~${Math.max(1, Math.round(timelineDays / 7))} tuần)`
                        : timelineDays === 0
                        ? 'Thời lượng dự kiến: Bàn giao trong cùng ngày'
                        : 'Hạn chót bàn giao phải sau hoặc bằng ngày bắt đầu dự kiến.'}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Ưu tiên vị trí địa lý
                      </label>
                      <SearchableCombobox
                        value={locationPreference}
                        onChange={setLocationPreference}
                        options={LOCATION_OPTIONS}
                        placeholder="Gõ để tìm hoặc chọn vị trí..."
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Ngôn ngữ trao đổi chính
                      </label>
                      <SearchableCombobox
                        value={preferredLanguage}
                        onChange={setPreferredLanguage}
                        options={LANGUAGE_OPTIONS}
                        placeholder="Gõ để tìm hoặc chọn ngôn ngữ..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Budget, Pricing & Live Preview */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Hình thức chi trả thù lao
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPricingType(0)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          pricingType === 0
                            ? 'border-primary bg-primary-soft text-foreground'
                            : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                        }`}
                      >
                        <div className="text-xs font-bold">Giá trọn gói (Fixed Price)</div>
                        <div className="text-3xs text-text-muted">Chi trả theo cột mốc nghiệm thu</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPricingType(1)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          pricingType === 1
                            ? 'border-primary bg-primary-soft text-foreground'
                            : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                        }`}
                      >
                        <div className="text-xs font-bold">Theo giờ (Hourly Rate)</div>
                        <div className="text-3xs text-text-muted">
                          Chi trả dựa trên số giờ làm việc thực tế
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Quick Budget Presets */}
                  <div className="space-y-1.5">
                    <span className="text-3xs font-semibold text-text-muted">Chọn nhanh mức ngân sách:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(pricingType === 0 ? FIXED_BUDGET_PRESETS : HOURLY_BUDGET_PRESETS).map((preset) => {
                        const isSelected =
                          pricingType === 0
                            ? budgetMin === preset.min && budgetMax === preset.max
                            : hourlyRateMin === preset.min && hourlyRateMax === preset.max;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              if (pricingType === 0) {
                                setBudgetMin(preset.min);
                                setBudgetMax(preset.max);
                              } else {
                                setHourlyRateMin(preset.min);
                                setHourlyRateMax(preset.max);
                              }
                            }}
                            className={`rounded-full px-3 py-1 text-2xs font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-primary bg-primary text-white'
                                : 'border-border bg-surface-subtle text-foreground hover:border-primary/40'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {pricingType === 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <CurrencyInput
                        label="Ngân sách tối thiểu (VND)"
                        value={budgetMin}
                        onChange={setBudgetMin}
                        placeholder="VD: 10.000.000"
                        suffix="₫"
                        wordUnit="đồng"
                      />
                      <CurrencyInput
                        label="Ngân sách tối đa (VND)"
                        value={budgetMax}
                        onChange={setBudgetMax}
                        placeholder="VD: 30.000.000"
                        suffix="₫"
                        wordUnit="đồng"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <CurrencyInput
                        label="Mức thù lao giờ tối thiểu (VND/giờ)"
                        value={hourlyRateMin}
                        onChange={setHourlyRateMin}
                        placeholder="VD: 250.000"
                        suffix="₫/giờ"
                        wordUnit="đồng/giờ"
                      />
                      <CurrencyInput
                        label="Mức thù lao giờ tối đa (VND/giờ)"
                        value={hourlyRateMax}
                        onChange={setHourlyRateMax}
                        placeholder="VD: 500.000"
                        suffix="₫/giờ"
                        wordUnit="đồng/giờ"
                      />
                    </div>
                  )}

                  {/* Live Project Summary Preview Card */}
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-4 space-y-2">
                    <div className="text-3xs font-bold uppercase tracking-wider text-text-muted">
                      Xem trước tóm tắt dự án
                    </div>
                    <div className="text-xs font-bold text-foreground">
                      {title || '(Chưa nhập tiêu đề)'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-text-secondary">
                      <span>{category}{subCategory ? ` • ${subCategory}` : ''}</span>
                      <span>•</span>
                      <span>{selectedSkillRequirements.length} kỹ năng</span>
                      {timelineDays && timelineDays > 0 && (
                        <>
                          <span>•</span>
                          <span>{timelineDays} ngày</span>
                        </>
                      )}
                      <span>•</span>
                      <span className="font-mono font-bold text-foreground">
                        {pricingType === 0
                          ? `${formatVnd(Number(budgetMin || 0))} – ${formatVnd(Number(budgetMax || 0))}`
                          : `${formatHourlyVnd(Number(hourlyRateMin || 0))} – ${formatHourlyVnd(Number(hourlyRateMax || 0))}`}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-primary/40 bg-primary-soft/20 p-4 space-y-2">
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={publishImmediately}
                        onChange={(e) => setPublishImmediately(e.target.checked)}
                        className="rounded border-border text-primary"
                      />
                      <span className="font-bold text-foreground">
                        Xuất bản ngay & Tự động chạy Smart Match tìm Top 3 ứng viên
                      </span>
                    </label>
                    <p className="text-3xs text-text-muted pl-5">
                      Nếu không chọn, dự án sẽ được lưu dưới dạng Bản nháp (Draft) và bạn có thể chỉnh sửa tiếp sau.
                    </p>
                  </div>
                </div>
              )}

              {/* Modal Navigation Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                {wizardStep > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setWizardStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Quay lại
                  </button>
                ) : (
                  <div />
                )}

                {wizardStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextStep = (wizardStep + 1) as 1 | 2 | 3 | 4;
                      const err = validateWizardUpToStep(nextStep);
                      if (err) {
                        setWizardError(err);
                        return;
                      }
                      setWizardError(null);
                      setWizardStep(nextStep);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover shadow-xs cursor-pointer"
                  >
                    Tiếp tục <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    {creating
                      ? 'Đang lưu...'
                      : editingProject
                      ? 'Lưu thay đổi dự án'
                      : 'Hoàn tất & Tạo dự án'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      <FreelancerProfileModal
        freelancerId={inspectFreelancerId}
        onClose={() => setInspectFreelancerId(null)}
        onInvite={(fl) => {
          setInspectFreelancerId(null);
          if (activeProject?.status === 2) {
            setOfferTarget(fl);
          }
        }}
      />

      <OfferComposerModal
        isOpen={Boolean(offerTarget)}
        onClose={() => setOfferTarget(null)}
        freelancer={offerTarget}
        fixedProject={activeProject}
        onSuccess={(invitedName) => {
          setInviteSuccess(
            `Đã gửi lời mời hợp tác kèm bản thảo hợp đồng tới ${invitedName}!`
          );
          fetchProjects();
        }}
      />

      {/* Close Project Confirmation Modal */}
      {closingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-sm font-bold text-foreground">Xác nhận đóng dự án</h3>
              <button
                type="button"
                onClick={() => setClosingProject(null)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Bạn có chắc chắn muốn đóng dự án <strong>{closingProject.title}</strong>? Sau khi đóng, dự án sẽ chuyển sang trạng thái Đã đóng / Hủy và không thể tiếp tục tuyển thêm ứng viên.
            </p>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setClosingProject(null)}
                className="rounded-lg border border-border px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={closingLoading}
                onClick={handleCloseProject}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {closingLoading ? 'Đang đóng...' : 'Xác nhận đóng dự án'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
