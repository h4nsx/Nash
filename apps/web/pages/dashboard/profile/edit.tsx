import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { apiClient, ApiException } from '@/lib/api/client';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { useAuth } from '@/lib/auth/AuthContext';
import {
  groupWorkExperiencesByCompany,
  sortWorkExperiences,
  groupEducationsBySchool,
  sortEducations,
} from '@/lib/workExperience';
import {
  User,
  Briefcase,
  GraduationCap,
  Award,
  Globe,
  Plus,
  Pencil,
  Trash2,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Layers,
  Calendar,
  Languages
} from 'lucide-react';

interface PortfolioItem {
  id?: string;
  title: string;
  role: string;
  description: string;
  liveUrl?: string;
  repoUrl?: string;
  techStack: string[];
  imageUrls: string[];
}

interface WorkExperience {
  id?: string;
  companyName: string;
  position: string;
  startDate: string;
  endDate?: string;
  isCurrentRole: boolean;
  description: string;
}

interface Education {
  id?: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
}

interface Certification {
  id?: string;
  name: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

interface LanguageProficiency {
  id?: string;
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
  portfolioItems: PortfolioItem[];
  workExperiences: WorkExperience[];
  educations: Education[];
  certifications: Certification[];
  languages: LanguageProficiency[];
}

export default function EditProfilePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [headline, setHeadline] = useState('');
  const [hourlyRate, setHourlyRate] = useState<string>('');
  const [yearsOfExperience, setYearsOfExperience] = useState<string>('');
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [timezone, setTimezone] = useState('UTC+7');
  const [hoursPerWeek, setHoursPerWeek] = useState('> 30 hrs/week');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');

  // Collections
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [languages, setLanguages] = useState<LanguageProficiency[]>([]);

  // Item Modals
  const [editingPortfolio, setEditingPortfolio] = useState<PortfolioItem | null>(null);
  const [editingPortfolioIndex, setEditingPortfolioIndex] = useState<number | null>(null);
  const [portfolioFormError, setPortfolioFormError] = useState<string | null>(null);
  const portfolioFormRef = useRef<HTMLDivElement>(null);
  const [techStackInput, setTechStackInput] = useState('');
  const [editingExperience, setEditingExperience] = useState<WorkExperience | null>(null);
  const [editingExperienceIndex, setEditingExperienceIndex] = useState<number | null>(null);
  const [experienceFormError, setExperienceFormError] = useState<string | null>(null);
  const experienceFormRef = useRef<HTMLDivElement>(null);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);
  const [editingEducationIndex, setEditingEducationIndex] = useState<number | null>(null);
  const [educationFormError, setEducationFormError] = useState<string | null>(null);
  const educationFormRef = useRef<HTMLDivElement>(null);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [editingCertIndex, setEditingCertIndex] = useState<number | null>(null);
  const [certFormError, setCertFormError] = useState<string | null>(null);
  const certFormRef = useRef<HTMLDivElement>(null);
  const [editingLang, setEditingLang] = useState<LanguageProficiency | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient<FullFreelancerProfile>('/users/me/profile');
        if (res.success && res.data) {
          const p = res.data;
          setHeadline(p.headline || '');
          setHourlyRate(p.hourlyRate != null ? p.hourlyRate.toString() : '');
          setYearsOfExperience(p.yearsOfExperience != null ? p.yearsOfExperience.toString() : '');
          setIsAvailable(p.isAvailable);
          setBio(p.bio || '');
          setCity(p.city || '');
          setCountry(p.country || '');
          setTimezone(p.timezone || 'UTC+7');
          setHoursPerWeek(p.hoursPerWeek || '> 30 hrs/week');
          setGithubUrl(p.githubUrl || '');
          setLinkedinUrl(p.linkedinUrl || '');
          setWebsiteUrl(p.websiteUrl || '');
          setPortfolioItems(p.portfolioItems || []);
          setWorkExperiences(p.workExperiences || []);
          setEducations(p.educations || []);
          setCertifications(p.certifications || []);
          setLanguages(p.languages || []);
        }
      } catch (err: unknown) {
        if (err instanceof ApiException) {
          setError(err.error.message || 'Lỗi khi tải thông tin hồ sơ.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);
    setError(null);

    try {
      const payload = {
        headline,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null,
        yearsOfExperience: yearsOfExperience ? parseInt(yearsOfExperience) : null,
        isAvailable,
        bio,
        city,
        country,
        timezone,
        hoursPerWeek,
        githubUrl: githubUrl || null,
        linkedinUrl: linkedinUrl || null,
        websiteUrl: websiteUrl || null,
        portfolioItems,
        workExperiences,
        educations,
        certifications,
        languages
      };

      const res = await apiClient('/users/me/profile', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (res.success) {
        setSuccess('Cập nhật hồ sơ & portfolio thành công!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(res.message || 'Không thể cập nhật hồ sơ.');
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setError(err.error.message || 'Lỗi lưu thông tin.');
      } else {
        setError('Đã xảy ra lỗi không xác định.');
      }
    } finally {
      setSaving(false);
    }
  };

  // Helper Portfolio Add/Edit/Remove
  const openPortfolioForm = (item: PortfolioItem, index: number | null) => {
    setEditingPortfolio({ ...item });
    setEditingPortfolioIndex(index);
    setTechStackInput((item.techStack || []).join(', '));
    setPortfolioFormError(null);
    setTimeout(() => {
      portfolioFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  const handleSavePortfolioItem = () => {
    if (!editingPortfolio) return;
    const trimmedTitle = editingPortfolio.title.trim();
    if (!trimmedTitle) {
      setPortfolioFormError('Vui lòng nhập Tên dự án trước khi lưu.');
      return;
    }

    const techStack = techStackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedItem: PortfolioItem = {
      ...editingPortfolio,
      title: trimmedTitle,
      role: editingPortfolio.role.trim(),
      description: editingPortfolio.description.trim(),
      liveUrl: editingPortfolio.liveUrl?.trim() || '',
      repoUrl: editingPortfolio.repoUrl?.trim() || '',
      techStack,
    };

    if (editingPortfolioIndex !== null) {
      setPortfolioItems((prev) =>
        prev.map((item, idx) => (idx === editingPortfolioIndex ? updatedItem : item))
      );
    } else {
      setPortfolioItems((prev) => [...prev, updatedItem]);
    }
    setEditingPortfolio(null);
    setEditingPortfolioIndex(null);
    setPortfolioFormError(null);
    setTechStackInput('');
  };

  const handleRemovePortfolioItem = (idx: number) => {
    setPortfolioItems((prev) => prev.filter((_, i) => i !== idx));
    if (editingPortfolioIndex === idx) {
      setEditingPortfolio(null);
      setEditingPortfolioIndex(null);
      setPortfolioFormError(null);
    }
  };

  // Helper Experience Add/Edit/Remove
  const openExperienceForm = (exp: WorkExperience, index: number | null) => {
    setEditingExperience({ ...exp });
    setEditingExperienceIndex(index);
    setExperienceFormError(null);
    setTimeout(() => {
      experienceFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  const handleSaveExperience = () => {
    if (!editingExperience) return;
    const companyName = editingExperience.companyName.trim();
    const position = editingExperience.position.trim();
    if (!companyName || !position) {
      setExperienceFormError('Vui lòng nhập đầy đủ Công ty / Tổ chức và Vị trí / Chức danh.');
      return;
    }

    const normalized: WorkExperience = {
      ...editingExperience,
      companyName,
      position,
      endDate: editingExperience.isCurrentRole ? undefined : editingExperience.endDate,
      description: editingExperience.description.trim(),
    };

    setWorkExperiences((prev) => {
      const next =
        editingExperienceIndex !== null
          ? prev.map((item, idx) => (idx === editingExperienceIndex ? normalized : item))
          : [...prev, normalized];
      return sortWorkExperiences(next);
    });
    setEditingExperience(null);
    setEditingExperienceIndex(null);
    setExperienceFormError(null);
  };

  const handleRemoveExperience = (idx: number) => {
    setWorkExperiences((prev) => prev.filter((_, i) => i !== idx));
    if (editingExperienceIndex === idx) {
      setEditingExperience(null);
      setEditingExperienceIndex(null);
      setExperienceFormError(null);
    }
  };

  // Helper Education Add/Edit/Remove
  const openEducationForm = (edu: Education, index: number | null) => {
    setEditingEducation({ ...edu });
    setEditingEducationIndex(index);
    setEducationFormError(null);
    setTimeout(() => {
      educationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  const handleSaveEducation = () => {
    if (!editingEducation) return;
    const school = editingEducation.school.trim();
    if (!school) {
      setEducationFormError('Vui lòng nhập tên Trường đại học / học viện.');
      return;
    }

    const normalized: Education = {
      ...editingEducation,
      school,
      degree: editingEducation.degree.trim(),
      fieldOfStudy: editingEducation.fieldOfStudy.trim(),
      startYear: Number.isFinite(editingEducation.startYear) ? editingEducation.startYear : new Date().getFullYear(),
      endYear: editingEducation.endYear && Number.isFinite(editingEducation.endYear) ? editingEducation.endYear : undefined,
    };

    setEducations((prev) => {
      const next =
        editingEducationIndex !== null
          ? prev.map((item, idx) => (idx === editingEducationIndex ? normalized : item))
          : [...prev, normalized];
      return sortEducations(next);
    });
    setEditingEducation(null);
    setEditingEducationIndex(null);
    setEducationFormError(null);
  };

  const handleRemoveEducation = (idx: number) => {
    setEducations((prev) => prev.filter((_, i) => i !== idx));
    if (editingEducationIndex === idx) {
      setEditingEducation(null);
      setEditingEducationIndex(null);
      setEducationFormError(null);
    }
  };

  // Helper Certification Add/Edit/Remove
  const openCertForm = (cert: Certification, index: number | null) => {
    setEditingCert({ ...cert });
    setEditingCertIndex(index);
    setCertFormError(null);
    setTimeout(() => {
      certFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  const handleSaveCert = () => {
    if (!editingCert) return;
    const name = editingCert.name.trim();
    if (!name) {
      setCertFormError('Vui lòng nhập Tên chứng chỉ.');
      return;
    }

    const normalized: Certification = {
      ...editingCert,
      name,
      issuer: editingCert.issuer.trim(),
      credentialId: editingCert.credentialId?.trim() || '',
      credentialUrl: editingCert.credentialUrl?.trim() || '',
    };

    setCertifications((prev) =>
      editingCertIndex !== null
        ? prev.map((item, idx) => (idx === editingCertIndex ? normalized : item))
        : [...prev, normalized]
    );
    setEditingCert(null);
    setEditingCertIndex(null);
    setCertFormError(null);
  };

  const handleRemoveCert = (idx: number) => {
    setCertifications((prev) => prev.filter((_, i) => i !== idx));
    if (editingCertIndex === idx) {
      setEditingCert(null);
      setEditingCertIndex(null);
      setCertFormError(null);
    }
  };

  // Helper Language Add/Remove
  const handleSaveLanguage = () => {
    if (!editingLang || !editingLang.language) return;
    setLanguages((prev) => [...prev, editingLang]);
    setEditingLang(null);
  };

  const handleRemoveLanguage = (idx: number) => {
    setLanguages((prev) => prev.filter((_, i) => i !== idx));
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-64 items-center justify-center text-xs text-text-muted">
          Đang tải dữ liệu hồ sơ...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head>
        <title>Chỉnh Sửa Hồ Sơ & Portfolio | NASH</title>
      </Head>

      <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6 pb-12">
        {/* Top bar navigation & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary hover:text-foreground transition-colors self-start whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              Xem hồ sơ công khai
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-foreground">Hồ Sơ &amp; Portfolio Toàn Diện</h1>
              <p className="text-2xs text-text-muted">Chuẩn hóa thông tin năng lực để tối ưu thuật toán Smart Match.</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover transition-colors cursor-pointer w-full sm:w-auto shrink-0 whitespace-nowrap"
          >
            <Save className="h-4 w-4 shrink-0" />
            {saving ? 'Đang lưu...' : 'Lưu tất cả thay đổi'}
          </button>
        </div>

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Header & General Identity */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
            <User className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">1. Tiêu Đề Nghề Nghiệp & Trạng Thái</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-foreground">
                Tiêu đề chuyên môn (Professional Headline) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Ví dụ: Senior Fullstack Engineer (.NET / React / Cloud Architect)"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                required
              />
            </div>

            <CurrencyInput
              label="Mức thù lao mong muốn (VND/giờ)"
              value={hourlyRate}
              onChange={setHourlyRate}
              placeholder="VD: 300.000"
              suffix="₫/giờ"
              wordUnit="đồng/giờ"
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Số năm kinh nghiệm làm việc</label>
              <input
                type="number"
                min="0"
                max="50"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                placeholder="VD: 5"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Thời gian có thể làm việc / tuần</label>
              <CustomSelect
                value={hoursPerWeek}
                onChange={(val) => setHoursPerWeek(val)}
                options={[
                  { value: '> 30 hrs/week', label: 'Hơn 30 giờ/tuần (Toàn thời gian)' },
                  { value: '< 30 hrs/week', label: 'Dưới 30 giờ/tuần (Bán thời gian)' },
                  { value: 'As needed', label: 'Linh hoạt theo từng dự án' },
                ]}
                ariaLabel="Thời gian có thể làm việc mỗi tuần"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Trạng thái nhận việc</label>
              <div className="flex flex-wrap items-center gap-3 pt-1.5">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="radio"
                    name="isAvailable"
                    checked={isAvailable === true}
                    onChange={() => setIsAvailable(true)}
                    className="text-primary border-border focus:ring-0"
                  />
                  <span className="font-medium text-emerald-700">Sẵn sàng nhận dự án mới</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="radio"
                    name="isAvailable"
                    checked={isAvailable === false}
                    onChange={() => setIsAvailable(false)}
                    className="text-primary border-border focus:ring-0"
                  />
                  <span className="font-medium text-text-muted">Đang bận / Tạm ngưng</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Thành phố &amp; Quốc gia</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Thành phố (VD: Hà Nội)"
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                />
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Quốc gia (VD: Việt Nam)"
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Múi giờ làm việc</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="VD: UTC+7 (Indochina Time)"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* 2. Professional Bio */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
            <Layers className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">2. Giới Thiệu Chuyên Môn (Overview / Bio)</h2>
          </div>

          <div className="space-y-1.5">
            <textarea
              rows={6}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Mô tả tóm tắt kinh nghiệm làm việc, giải pháp công nghệ đã thực hiện, phong cách làm việc và cam kết của bạn đối với khách hàng..."
              className="w-full rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-foreground focus:border-primary focus:outline-hidden"
            />
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-3xs font-semibold text-text-muted">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-semibold text-text-muted">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="text-3xs font-semibold text-text-muted">Website Cá Nhân</label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://yourdomain.com"
                className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* 3. Portfolio Showcase Items */}
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">3. Dự Án Tiêu Biểu (Portfolio Showcase)</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                openPortfolioForm(
                  {
                    title: '',
                    role: '',
                    description: '',
                    liveUrl: '',
                    repoUrl: '',
                    techStack: [],
                    imageUrls: [],
                  },
                  null
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-border/60 transition-colors border border-border cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm Dự Án
            </button>
          </div>

          {portfolioItems.length === 0 ? (
            <p className="text-2xs text-text-muted italic">Chưa có dự án nào trong portfolio.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {portfolioItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className={`relative rounded-xl border p-4 space-y-2 transition-colors ${
                    editingPortfolioIndex === idx
                      ? 'border-primary bg-primary-soft/15'
                      : 'border-border bg-surface-subtle/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-foreground truncate">{item.title}</h4>
                      <p className="text-2xs font-medium text-primary">{item.role}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openPortfolioForm(item, idx)}
                        title="Chỉnh sửa dự án"
                        aria-label="Chỉnh sửa dự án"
                        className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-primary transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePortfolioItem(idx)}
                        title="Xóa dự án"
                        aria-label="Xóa dự án"
                        className="rounded-md p-1 text-text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-2xs text-text-secondary line-clamp-3">{item.description}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.techStack?.map((t, tIdx) => (
                      <span key={tIdx} className="rounded-md bg-surface px-1.5 py-0.5 text-3xs font-medium text-foreground border border-border">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add / Edit Portfolio Form Inline */}
          {editingPortfolio && (
            <div ref={portfolioFormRef} className="rounded-xl border border-primary/40 bg-primary-soft/10 p-4 space-y-3">
              <h4 className="text-xs font-bold text-foreground">
                {editingPortfolioIndex !== null ? 'Chỉnh Sửa Dự Án' : 'Thêm Dự Án Mới'}
              </h4>
              {portfolioFormError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-2xs font-medium text-rose-700">
                  {portfolioFormError}
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Tên dự án *"
                  value={editingPortfolio.title}
                  onChange={(e) => {
                    setEditingPortfolio({ ...editingPortfolio, title: e.target.value });
                    if (portfolioFormError) setPortfolioFormError(null);
                  }}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <input
                  type="text"
                  placeholder="Vai trò của bạn (VD: Lead Frontend) *"
                  value={editingPortfolio.role}
                  onChange={(e) => setEditingPortfolio({ ...editingPortfolio, role: e.target.value })}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <input
                  type="url"
                  placeholder="Live URL Demo"
                  value={editingPortfolio.liveUrl || ''}
                  onChange={(e) => setEditingPortfolio({ ...editingPortfolio, liveUrl: e.target.value })}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <input
                  type="url"
                  placeholder="GitHub Repository URL"
                  value={editingPortfolio.repoUrl || ''}
                  onChange={(e) => setEditingPortfolio({ ...editingPortfolio, repoUrl: e.target.value })}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
              </div>
              <input
                type="text"
                placeholder="Công nghệ sử dụng (cách nhau bởi dấu phẩy: React, .NET, PostgreSQL)"
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
              />
              <textarea
                rows={3}
                placeholder="Mô tả bài toán, cách giải quyết và kết quả..."
                value={editingPortfolio.description}
                onChange={(e) => setEditingPortfolio({ ...editingPortfolio, description: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs text-foreground"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPortfolio(null);
                    setEditingPortfolioIndex(null);
                    setPortfolioFormError(null);
                  }}
                  className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-surface-subtle cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSavePortfolioItem}
                  className="px-3 py-1 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover cursor-pointer"
                >
                  {editingPortfolioIndex !== null ? 'Lưu thay đổi' : 'Xác nhận thêm'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4. Work Experience */}
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">4. Kinh Nghiệm Làm Việc (Work Experience)</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                openExperienceForm(
                  {
                    companyName: '',
                    position: '',
                    startDate: new Date().toISOString().split('T')[0],
                    isCurrentRole: true,
                    description: '',
                  },
                  null
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-border/60 transition-colors border border-border cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm Kinh Nghiệm
            </button>
          </div>

          {workExperiences.length === 0 ? (
            <p className="text-2xs text-text-muted italic">Chưa có kinh nghiệm làm việc nào được liệt kê.</p>
          ) : (
            <div className="space-y-3">
              {groupWorkExperiencesByCompany(workExperiences).map((group) => (
                <div
                  key={group.companyKey}
                  className="rounded-xl border border-border bg-surface-subtle/50 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
                    <div className="text-xs font-bold text-primary">{group.companyName}</div>
                    <span className="text-3xs font-medium text-text-muted">
                      {group.roles.length > 1 ? `${group.roles.length} vị trí · ` : ''}
                      {group.totalDurationLabel}
                    </span>
                  </div>

                  <div className={group.roles.length > 1 ? 'space-y-3 pl-4 border-l-2 border-primary/25' : 'space-y-2'}>
                    {group.roles.map(({ item: exp, originalIndex, durationLabel }) => (
                      <div
                        key={exp.id || originalIndex}
                        className={`relative flex items-start justify-between gap-2 rounded-lg p-2 -mx-2 transition-colors ${
                          editingExperienceIndex === originalIndex ? 'bg-primary-soft/20 ring-1 ring-primary/40' : ''
                        }`}
                      >
                        {group.roles.length > 1 && (
                          <span className="absolute -left-[21px] top-3.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-surface" />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs font-bold text-foreground">{exp.position}</div>
                          <div className="text-3xs text-text-muted">
                            {new Date(exp.startDate).toLocaleDateString('vi-VN')} -{' '}
                            {exp.isCurrentRole
                              ? 'Hiện tại'
                              : exp.endDate
                              ? new Date(exp.endDate).toLocaleDateString('vi-VN')
                              : 'Không rõ'}{' '}
                            · {durationLabel}
                          </div>
                          {exp.description && (
                            <p className="text-2xs text-text-secondary mt-1">{exp.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openExperienceForm(exp, originalIndex)}
                            title="Chỉnh sửa kinh nghiệm"
                            aria-label="Chỉnh sửa kinh nghiệm"
                            className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-primary transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveExperience(originalIndex)}
                            title="Xóa kinh nghiệm"
                            aria-label="Xóa kinh nghiệm"
                            className="rounded-md p-1 text-text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {editingExperience && (
            <div ref={experienceFormRef} className="rounded-xl border border-primary/40 bg-primary-soft/10 p-4 space-y-3">
              <h4 className="text-xs font-bold text-foreground">
                {editingExperienceIndex !== null ? 'Chỉnh Sửa Kinh Nghiệm Làm Việc' : 'Thêm Kinh Nghiệm Làm Việc'}
              </h4>
              {experienceFormError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-2xs font-medium text-rose-700">
                  {experienceFormError}
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Công ty / Tổ chức *"
                  value={editingExperience.companyName}
                  onChange={(e) => {
                    setEditingExperience({ ...editingExperience, companyName: e.target.value });
                    if (experienceFormError) setExperienceFormError(null);
                  }}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <input
                  type="text"
                  placeholder="Vị trí / Chức danh *"
                  value={editingExperience.position}
                  onChange={(e) => {
                    setEditingExperience({ ...editingExperience, position: e.target.value });
                    if (experienceFormError) setExperienceFormError(null);
                  }}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <div className="space-y-1">
                  <label className="text-3xs text-text-muted">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={editingExperience.startDate?.split('T')[0] || ''}
                    onChange={(e) => setEditingExperience({ ...editingExperience, startDate: e.target.value })}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-3xs text-text-muted">Ngày kết thúc</label>
                  <input
                    type="date"
                    disabled={editingExperience.isCurrentRole}
                    value={editingExperience.endDate?.split('T')[0] || ''}
                    onChange={(e) => setEditingExperience({ ...editingExperience, endDate: e.target.value })}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground disabled:opacity-50"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingExperience.isCurrentRole}
                  onChange={(e) => setEditingExperience({ ...editingExperience, isCurrentRole: e.target.checked })}
                  className="rounded border-border text-primary"
                />
                <span>Hiện vẫn đang công tác tại vị trí này</span>
              </label>
              <textarea
                rows={3}
                placeholder="Mô tả trách nhiệm & thành tích đạt được..."
                value={editingExperience.description}
                onChange={(e) => setEditingExperience({ ...editingExperience, description: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs text-foreground"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingExperience(null);
                    setEditingExperienceIndex(null);
                    setExperienceFormError(null);
                  }}
                  className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-surface-subtle cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSaveExperience}
                  className="px-3 py-1 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover cursor-pointer"
                >
                  {editingExperienceIndex !== null ? 'Lưu thay đổi' : 'Xác nhận thêm'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. Education & Certifications */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Education */}
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">Học Vấn (Education)</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  openEducationForm(
                    {
                      school: '',
                      degree: '',
                      fieldOfStudy: '',
                      startYear: new Date().getFullYear() - 4,
                      endYear: new Date().getFullYear(),
                    },
                    null
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-border/60 border border-border cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Thêm
              </button>
            </div>

            {educations.length === 0 ? (
              <p className="text-2xs text-text-muted italic">Chưa có thông tin học vấn.</p>
            ) : (
              <div className="space-y-3">
                {groupEducationsBySchool(educations).map((group) => (
                  <div
                    key={group.schoolKey}
                    className="rounded-xl border border-border bg-surface-subtle/50 p-3 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-1.5">
                      <div className="font-bold text-primary">{group.school}</div>
                      {group.yearSpanLabel && (
                        <span className="text-3xs font-medium text-text-muted">
                          {group.programs.length > 1 ? `${group.programs.length} chương trình · ` : ''}
                          {group.yearSpanLabel}
                        </span>
                      )}
                    </div>

                    <div className={group.programs.length > 1 ? 'space-y-2.5 pl-4 border-l-2 border-primary/25' : 'space-y-1.5'}>
                      {group.programs.map(({ item: edu, originalIndex }) => (
                        <div
                          key={edu.id || originalIndex}
                          className={`relative flex items-start justify-between gap-2 rounded-lg p-1.5 -mx-1.5 transition-colors ${
                            editingEducationIndex === originalIndex ? 'bg-primary-soft/20 ring-1 ring-primary/40' : ''
                          }`}
                        >
                          {group.programs.length > 1 && (
                            <span className="absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full bg-primary border-2 border-surface" />
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground">
                              {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(' - ') || 'Chương trình học'}
                            </div>
                            <div className="text-3xs text-text-muted">
                              {edu.startYear} - {edu.endYear || 'Hiện tại'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEducationForm(edu, originalIndex)}
                              title="Chỉnh sửa học vấn"
                              aria-label="Chỉnh sửa học vấn"
                              className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-primary transition-colors cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveEducation(originalIndex)}
                              title="Xóa học vấn"
                              aria-label="Xóa học vấn"
                              className="rounded-md p-1 text-text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingEducation && (
              <div ref={educationFormRef} className="rounded-xl border border-primary/40 bg-primary-soft/10 p-3 space-y-2 text-xs">
                <h4 className="text-xs font-bold text-foreground">
                  {editingEducationIndex !== null ? 'Chỉnh Sửa Học Vấn' : 'Thêm Học Vấn Mới'}
                </h4>
                {educationFormError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-2xs font-medium text-rose-700">
                    {educationFormError}
                  </div>
                )}
                <input
                  type="text"
                  placeholder="Trường đại học / học viện *"
                  value={editingEducation.school}
                  onChange={(e) => {
                    setEditingEducation({ ...editingEducation, school: e.target.value });
                    if (educationFormError) setEducationFormError(null);
                  }}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <input
                  type="text"
                  placeholder="Bằng cấp (VD: Cử nhân, Kỹ sư)"
                  value={editingEducation.degree}
                  onChange={(e) => setEditingEducation({ ...editingEducation, degree: e.target.value })}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <input
                  type="text"
                  placeholder="Chuyên ngành (VD: Khoa học máy tính)"
                  value={editingEducation.fieldOfStudy}
                  onChange={(e) => setEditingEducation({ ...editingEducation, fieldOfStudy: e.target.value })}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Năm bắt đầu"
                    value={editingEducation.startYear || ''}
                    onChange={(e) =>
                      setEditingEducation({
                        ...editingEducation,
                        startYear: e.target.value ? parseInt(e.target.value, 10) : 0,
                      })
                    }
                    className="w-1/2 rounded border border-border bg-surface px-2.5 py-1 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Năm kết thúc (để trống nếu đang học)"
                    value={editingEducation.endYear || ''}
                    onChange={(e) =>
                      setEditingEducation({
                        ...editingEducation,
                        endYear: e.target.value ? parseInt(e.target.value, 10) : undefined,
                      })
                    }
                    className="w-1/2 rounded border border-border bg-surface px-2.5 py-1 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEducation(null);
                      setEditingEducationIndex(null);
                      setEducationFormError(null);
                    }}
                    className="px-2.5 py-1 rounded border border-border hover:bg-surface-subtle cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEducation}
                    className="px-2.5 py-1 rounded bg-primary text-white font-semibold hover:bg-primary-hover cursor-pointer"
                  >
                    {editingEducationIndex !== null ? 'Lưu thay đổi' : 'Lưu'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Certifications */}
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">Chứng Chỉ Quốc Tế</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  openCertForm(
                    {
                      name: '',
                      issuer: '',
                      credentialId: '',
                      credentialUrl: '',
                    },
                    null
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-border/60 border border-border cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Thêm
              </button>
            </div>

            {certifications.length === 0 ? (
              <p className="text-2xs text-text-muted italic">Chưa có chứng chỉ quốc tế.</p>
            ) : (
              <div className="space-y-2">
                {certifications.map((cert, idx) => (
                  <div
                    key={cert.id || idx}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-xs transition-colors ${
                      editingCertIndex === idx ? 'border-primary bg-primary-soft/15' : 'border-border'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-foreground">{cert.name}</div>
                      <div className="text-2xs text-text-secondary">{cert.issuer}</div>
                      {cert.credentialUrl && (
                        <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="text-3xs text-primary underline inline-flex items-center gap-0.5 mt-0.5">
                          Xem xác thực <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openCertForm(cert, idx)}
                        title="Chỉnh sửa chứng chỉ"
                        aria-label="Chỉnh sửa chứng chỉ"
                        className="rounded-md p-1 text-text-muted hover:bg-surface-subtle hover:text-primary transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCert(idx)}
                        title="Xóa chứng chỉ"
                        aria-label="Xóa chứng chỉ"
                        className="rounded-md p-1 text-text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingCert && (
              <div ref={certFormRef} className="rounded-xl border border-primary/40 bg-primary-soft/10 p-3 space-y-2 text-xs">
                <h4 className="text-xs font-bold text-foreground">
                  {editingCertIndex !== null ? 'Chỉnh Sửa Chứng Chỉ' : 'Thêm Chứng Chỉ Mới'}
                </h4>
                {certFormError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-2xs font-medium text-rose-700">
                    {certFormError}
                  </div>
                )}
                <input
                  type="text"
                  placeholder="Tên chứng chỉ (VD: AWS Certified Solutions Architect) *"
                  value={editingCert.name}
                  onChange={(e) => {
                    setEditingCert({ ...editingCert, name: e.target.value });
                    if (certFormError) setCertFormError(null);
                  }}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <input
                  type="text"
                  placeholder="Tổ chức cấp (VD: Amazon Web Services)"
                  value={editingCert.issuer}
                  onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <input
                  type="url"
                  placeholder="Đường link chứng nhận online"
                  value={editingCert.credentialUrl || ''}
                  onChange={(e) => setEditingCert({ ...editingCert, credentialUrl: e.target.value })}
                  className="w-full rounded border border-border bg-surface px-2.5 py-1 text-xs"
                />
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCert(null);
                      setEditingCertIndex(null);
                      setCertFormError(null);
                    }}
                    className="px-2.5 py-1 rounded border border-border hover:bg-surface-subtle cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCert}
                    className="px-2.5 py-1 rounded bg-primary text-white font-semibold hover:bg-primary-hover cursor-pointer"
                  >
                    {editingCertIndex !== null ? 'Lưu thay đổi' : 'Lưu'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 6. Languages */}
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">6. Ngôn Ngữ Giao Tiếp (Languages)</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingLang({
                  language: '',
                  proficiencyLevel: 'Fluent'
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-border/60 border border-border cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Thêm Ngôn Ngữ
            </button>
          </div>

          {languages.length === 0 ? (
            <p className="text-2xs text-text-muted italic">Chưa cập nhật ngôn ngữ giao tiếp.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {languages.map((l, idx) => (
                <div key={idx} className="flex items-center gap-2 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs">
                  <span className="font-bold text-foreground">{l.language}</span>
                  <span className="text-2xs text-text-muted">({l.proficiencyLevel})</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveLanguage(idx)}
                    className="text-text-muted hover:text-rose-600 ml-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {editingLang && (
            <div className="rounded-xl border border-primary/40 bg-primary-soft/10 p-3 flex items-center gap-2 text-xs">
              <input
                type="text"
                placeholder="Ngôn ngữ (VD: Tiếng Anh)"
                value={editingLang.language}
                onChange={(e) => setEditingLang({ ...editingLang, language: e.target.value })}
                className="flex-1 rounded border border-border bg-surface px-2.5 py-1 text-xs"
              />
              <CustomSelect
                size="sm"
                dropUp
                value={editingLang.proficiencyLevel}
                onChange={(val) => setEditingLang({ ...editingLang, proficiencyLevel: val })}
                options={[
                  { value: 'Native or Bilingual', label: 'Bản ngữ (Native)' },
                  { value: 'Fluent', label: 'Lưu loát (Fluent)' },
                  { value: 'Conversational', label: 'Giao tiếp tốt (Conversational)' },
                  { value: 'Basic', label: 'Cơ bản (Basic)' },
                ]}
                ariaLabel="Trình độ ngoại ngữ"
                className="w-52"
              />
              <button type="button" onClick={handleSaveLanguage} className="px-3 py-1 rounded bg-primary text-white font-semibold">Lưu</button>
              <button type="button" onClick={() => setEditingLang(null)} className="px-2.5 py-1 rounded border">Hủy</button>
            </div>
          )}
        </div>

        {/* Bottom Save Bar */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Đang lưu thay đổi...' : 'Lưu tất cả thay đổi'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
