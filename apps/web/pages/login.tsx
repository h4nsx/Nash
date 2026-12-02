'use client';

import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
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
      const res = await apiClient<{ userId?: string; role: string; email: string; firstName: string; lastName: string; token?: string }>('/auth/login', {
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
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="inline-block w-full text-center text-3xl font-black tracking-tight text-foreground mb-4">
          NASH
        </Link>
        <h2 className="text-center text-xl font-bold tracking-tight text-foreground">
          Đăng nhập
        </h2>
        <p className="mt-2 text-center text-sm text-text-secondary">
          Truy cập tài khoản NASH của bạn
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow-sm border border-border sm:rounded-xl sm:px-10">

        {router.query.registered && !error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="font-medium">Đăng ký tài khoản thành công! Vui lòng đăng nhập để tiếp tục.</p>
          </div>
        )}

        {router.query.session_expired && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="font-medium">Phiên làm việc đã hết hạn sau một thời gian không hoạt động. Vui lòng đăng nhập lại để tiếp tục.</p>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p className="font-medium leading-relaxed">{error}</p>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              className={`mt-1.5 block w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground placeholder-text-muted focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.email
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-border focus:border-primary focus:ring-primary/20'
              }`}
              placeholder="Email của bạn"
            />
            {fieldErrors.email && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-foreground">
                Mật khẩu
              </label>
              <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                Quên mật khẩu?
              </Link>
            </div>
            <input
              type="password"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              className={`mt-1.5 block w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground placeholder-text-muted focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.password
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-border focus:border-primary focus:ring-primary/20'
              }`}
              placeholder="••••••••"
            />
            {fieldErrors.password && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Đăng Nhập'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Đăng ký ngay
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
}
