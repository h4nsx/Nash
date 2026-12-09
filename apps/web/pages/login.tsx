'use client';

import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const validateForm = () => {
    const nextErrors: { email?: string; password?: string } = {};
    const emailTrimmed = form.email.trim();
    if (!emailTrimmed) {
      nextErrors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Địa chỉ email không đúng định dạng.';
    }
    if (!form.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu.';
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
      const res = await apiClient<{
        userId?: string;
        role: string;
        email: string;
        firstName: string;
        lastName: string;
        token?: string;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      if (res.success && res.data) {
        if (res.data.token) {
          localStorage.setItem('nash_token', res.data.token);
          const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `X-Access-Token=${encodeURIComponent(res.data.token)}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
        }
        login(res.data);

        // Redirect based on role with strict open-redirect guard
        const rawRedirect = typeof router.query.redirect === 'string' ? router.query.redirect : null;
        const isSafeInternal =
          rawRedirect !== null &&
          rawRedirect.startsWith('/') &&
          !rawRedirect.startsWith('//') &&
          !rawRedirect.startsWith('/\\');

        if (res.data.role === 'Admin') {
          router.push(isSafeInternal && rawRedirect!.startsWith('/admin') ? rawRedirect! : '/admin');
        } else if (isSafeInternal && !rawRedirect!.startsWith('/admin')) {
          router.push(rawRedirect!);
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        const baseMsg = (err.error.message || 'Đăng nhập thất bại.').trim();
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
    <div className="bg-background py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Đăng nhập | NASH</title>
      </Head>

      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Đăng nhập
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary">
            Truy cập không gian làm việc NASH của bạn
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          {router.query.registered && !error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="font-medium leading-relaxed">
                Đăng ký tài khoản thành công! Vui lòng đăng nhập để bắt đầu.
              </p>
            </div>
          )}

          {router.query.session_expired && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="font-medium leading-relaxed">
                Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p className="font-medium leading-relaxed">{error}</p>
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-foreground">
                Địa chỉ email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-email"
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
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-semibold text-foreground">
                  Mật khẩu
                </label>
                <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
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
                  placeholder="Nhập mật khẩu của bạn"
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
              {fieldErrors.password && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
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
                  <span>Đăng nhập</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="border-t border-border pt-5 text-center text-xs sm:text-sm text-text-secondary">
            Chưa có tài khoản NASH?{' '}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Đăng ký miễn phí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
