'use client';

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiClient, ApiException } from '@/lib/api/client';
import {
  AlertCircle,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Briefcase,
  UserCheck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    lastName?: string;
    firstName?: string;
    email?: string;
    password?: string;
  }>({});

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'Freelancer',
  });

  useEffect(() => {
    if (!router.isReady) return;
    const roleParam = typeof router.query.role === 'string' ? router.query.role.toLowerCase() : '';
    if (roleParam === 'client') {
      setForm((prev) => ({ ...prev, role: 'Client' }));
    } else if (roleParam === 'freelancer') {
      setForm((prev) => ({ ...prev, role: 'Freelancer' }));
    }
  }, [router.isReady, router.query.role]);

  const passwordStrength = (() => {
    const p = form.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p) || /[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  const validateForm = () => {
    const nextErrors: {
      lastName?: string;
      firstName?: string;
      email?: string;
      password?: string;
    } = {};

    if (!form.lastName.trim()) {
      nextErrors.lastName = 'Vui lòng nhập họ của bạn.';
    }
    if (!form.firstName.trim()) {
      nextErrors.firstName = 'Vui lòng nhập tên của bạn.';
    }

    const emailTrimmed = form.email.trim();
    if (!emailTrimmed) {
      nextErrors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Địa chỉ email không đúng định dạng.';
    }

    if (!form.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Mật khẩu phải có ít nhất 8 ký tự.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await apiClient<{ userId: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      if (res.success) {
        router.push('/login?registered=true');
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        const baseMsg = (err.error.message || 'Đăng ký thất bại.').trim();
        const detailList = err.error.errors
          ? Array.from(new Set(Object.values(err.error.errors).flat().map((s) => s.trim()).filter(Boolean)))
          : [];
        const uniqueDetails = detailList.filter((d) => !baseMsg.includes(d));
        setError(uniqueDetails.length > 0 ? `${baseMsg} ${uniqueDetails.join(' ')}` : baseMsg);
      } else {
        console.error(err);
        setError('Không thể kết nối đến máy chủ hoặc có lỗi xảy ra.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Đăng ký tài khoản | NASH</title>
      </Head>

      <div className="mx-auto w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Tạo tài khoản NASH
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary">
            Chọn vai trò của bạn và điền thông tin để bắt đầu miễn phí
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p className="font-medium leading-relaxed">{error}</p>
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection First */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Bạn tham gia NASH với vai trò:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'Freelancer' })}
                  className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    form.role === 'Freelancer'
                      ? 'border-primary bg-primary-soft/30 ring-1 ring-primary/25'
                      : 'border-border bg-surface hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        form.role === 'Freelancer'
                          ? 'bg-primary text-white'
                          : 'bg-surface-subtle text-text-secondary'
                      }`}
                    >
                      <UserCheck className="h-4 w-4" />
                    </div>
                    {form.role === 'Freelancer' && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <span className="mt-2.5 text-xs font-bold text-foreground">Chuyên gia (Freelancer)</span>
                  <span className="mt-0.5 text-2xs text-text-muted">Nhận dự án &amp; thi kỹ năng</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'Client' })}
                  className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    form.role === 'Client'
                      ? 'border-primary bg-primary-soft/30 ring-1 ring-primary/25'
                      : 'border-border bg-surface hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        form.role === 'Client'
                          ? 'bg-primary text-white'
                          : 'bg-surface-subtle text-text-secondary'
                      }`}
                    >
                      <Briefcase className="h-4 w-4" />
                    </div>
                    {form.role === 'Client' && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <span className="mt-2.5 text-xs font-bold text-foreground">Khách hàng (Client)</span>
                  <span className="mt-0.5 text-2xs text-text-muted">Đăng dự án &amp; thuê chuyên gia</span>
                </button>
              </div>
            </div>

            {/* Name Row */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="reg-lastName" className="block text-xs font-semibold text-foreground">
                  Họ &amp; tên đệm
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    id="reg-lastName"
                    type="text"
                    autoComplete="family-name"
                    value={form.lastName}
                    onChange={(e) => {
                      setForm({ ...form, lastName: e.target.value });
                      if (fieldErrors.lastName) setFieldErrors((prev) => ({ ...prev, lastName: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.lastName)}
                    className={`block w-full rounded-xl border bg-surface py-2.5 pl-10 pr-3.5 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.lastName
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-border focus:border-primary focus:ring-primary/20'
                    }`}
                    placeholder="Nguyễn Văn"
                  />
                </div>
                {fieldErrors.lastName && (
                  <p className="flex items-center gap-1 text-2xs font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.lastName}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-firstName" className="block text-xs font-semibold text-foreground">
                  Tên
                </label>
                <input
                  id="reg-firstName"
                  type="text"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => {
                    setForm({ ...form, firstName: e.target.value });
                    if (fieldErrors.firstName) setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.firstName)}
                  className={`block w-full rounded-xl border bg-surface py-2.5 px-3.5 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.firstName
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-border focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="An"
                />
                {fieldErrors.firstName && (
                  <p className="flex items-center gap-1 text-2xs font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.firstName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-semibold text-foreground">
                Địa chỉ email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`block w-full rounded-xl border bg-surface py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-border focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="ban@congty.com"
                />
              </div>
              {fieldErrors.email && (
                <p className="flex items-center gap-1 text-2xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-xs font-semibold text-foreground">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`block w-full rounded-xl border bg-surface py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.password
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-border focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="Tối thiểu 8 ký tự"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground cursor-pointer"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Live Password Strength Bar */}
              {form.password.length > 0 && (
                <div className="space-y-1 pt-0.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 rounded-full transition-colors ${
                          passwordStrength >= lvl
                            ? passwordStrength === 1
                              ? 'bg-amber-500'
                              : passwordStrength === 2
                              ? 'bg-sky-500'
                              : 'bg-emerald-500'
                            : 'bg-border'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-3xs text-text-muted">
                    Độ mạnh:{' '}
                    <span className="font-semibold text-foreground">
                      {passwordStrength <= 1 ? 'Cơ bản (nên thêm chữ hoa & số)' : passwordStrength === 2 ? 'Khá tốt' : 'Mạnh'}
                    </span>
                  </p>
                </div>
              )}

              {fieldErrors.password && (
                <p className="flex items-center gap-1 text-2xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Tạo tài khoản</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-3xs text-text-muted leading-relaxed">
              Bằng việc đăng ký, bạn đồng ý với{' '}
              <Link href="/terms" className="text-primary hover:underline">
                Điều khoản sử dụng
              </Link>{' '}
              và{' '}
              <Link href="/privacy" className="text-primary hover:underline">
                Chính sách bảo mật
              </Link>{' '}
              của NASH.
            </p>
          </form>

          <div className="border-t border-border pt-4 text-center text-xs sm:text-sm text-text-secondary">
            Đã có tài khoản NASH?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
