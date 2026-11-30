'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiClient, ApiException } from '@/lib/api/client';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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
    role: 'Freelancer', // Default role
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
        // Automatically redirect to login after successful registration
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
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="inline-block w-full text-center text-3xl font-black tracking-tight text-foreground mb-4">
          NASH
        </Link>
        <h2 className="text-center text-xl font-bold tracking-tight text-foreground">
          Tạo tài khoản mới
        </h2>
        <p className="mt-2 text-center text-sm text-text-secondary">
          Bắt đầu tìm việc hoặc đăng dự án trên NASH
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow-sm border border-border sm:rounded-xl sm:px-10">

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p className="font-medium leading-relaxed">{error}</p>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-foreground">
                Họ
              </label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => {
                  setForm({ ...form, lastName: e.target.value });
                  if (fieldErrors.lastName) setFieldErrors((prev) => ({ ...prev, lastName: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.lastName)}
                className={`mt-1.5 block w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground placeholder-text-muted focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.lastName
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-border focus:border-primary focus:ring-primary/20'
                }`}
                placeholder="Họ của bạn"
              />
              {fieldErrors.lastName && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.lastName}</span>
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground">
                Tên
              </label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => {
                  setForm({ ...form, firstName: e.target.value });
                  if (fieldErrors.firstName) setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.firstName)}
                className={`mt-1.5 block w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground placeholder-text-muted focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.firstName
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-border focus:border-primary focus:ring-primary/20'
                }`}
                placeholder="Tên của bạn"
              />
              {fieldErrors.firstName && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.firstName}</span>
                </p>
              )}
            </div>
          </div>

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
            <label className="block text-sm font-medium text-foreground">
              Mật khẩu
            </label>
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
              placeholder="Ít nhất 8 ký tự"
            />
            {fieldErrors.password && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Bạn là:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'Freelancer' })}
                className={`rounded-lg border p-4 text-center transition-all ${
                  form.role === 'Freelancer'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                }`}
              >
                <span className="block font-semibold">Chuyên Gia</span>
                <span className="mt-1 block text-xs opacity-80">Tôi muốn tìm việc</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'Client' })}
                className={`rounded-lg border p-4 text-center transition-all ${
                  form.role === 'Client'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-text-secondary hover:bg-surface-subtle'
                }`}
              >
                <span className="block font-semibold">Khách Hàng</span>
                <span className="mt-1 block text-xs opacity-80">Tôi muốn thuê người</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Tạo Tài Khoản'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Đăng nhập
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
}
