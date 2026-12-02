import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { apiClient, apiUploadFile, ApiException } from '@/lib/api/client';
import { Save, Globe, Mail, Image as ImageIcon, Layout, Send, Loader2, Upload, Activity } from 'lucide-react';

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<'seo' | 'footer' | 'branding' | 'smtp' | 'system'>('seo');
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const faviconRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await apiClient<Record<string, string>>('/settings/admin');
        if (res.success && res.data) setSettings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const setVal = (key: string, val: string) =>
    setSettings((prev) => ({ ...prev, [key]: val }));

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      await apiClient('/settings/batch', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setMsg('Đã lưu toàn bộ cấu hình hệ thống thành công!');
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi lưu cài đặt.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFavicon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiUploadFile<{ url: string }>('/media/upload', fd);
      if (res.success && res.data?.url) {
        const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
        const fullUrl = res.data.url.startsWith('http') ? res.data.url : `${apiOrigin}${res.data.url}`;
        setVal('Branding:FaviconUrl', fullUrl);
        await apiClient('/settings', {
          method: 'PUT',
          body: JSON.stringify({ key: 'Branding:FaviconUrl', value: fullUrl }),
        });
        setMsg('Đã cập nhật Favicon mới!');
      }
    } catch {
      setMsg('Upload favicon thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleSmtpTest = async () => {
    if (!testEmail) return;
    try {
      setSaving(true);
      setMsg(null);
      await apiClient('/settings/batch', { method: 'PUT', body: JSON.stringify(settings) });
      const res = await apiClient<{ message: string }>('/settings/smtp-test', {
        method: 'POST',
        body: JSON.stringify({ toEmail: testEmail }),
      });
      setMsg(res.data?.message || 'Gửi email test thành công!');
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Gửi email test thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout requiredPermission="settings">
      <Head>
        <title>Cài đặt Hệ thống (SEO, Footer, Favicon, SMTP) | NASH Admin</title>
      </Head>

      <div className="mx-auto max-w-4xl space-y-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-bold tracking-tight">Cài đặt Hệ thống</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Quản lý SEO mặc định, thông tin liên hệ Footer, icon và máy chủ gửi mail.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border pb-3">
          {[
            { id: 'seo', label: 'Cấu hình SEO', icon: Globe },
            { id: 'footer', label: 'Thông tin Footer', icon: Layout },
            { id: 'branding', label: 'Icon', icon: ImageIcon },
            { id: 'smtp', label: 'Máy chủ Email (SMTP)', icon: Mail },
            { id: 'system', label: 'Hệ thống (Keep-Alive)', icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  tab === t.id ? 'bg-primary text-white' : 'bg-surface border border-border text-text-secondary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {msg && (
          <div className="rounded-lg border border-primary/30 bg-primary-soft px-4 py-2.5 text-xs font-medium text-primary">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <form onSubmit={handleSaveAll} className="rounded-xl border border-border bg-surface p-6 space-y-4">
            {tab === 'seo' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tên trang web hiển thị trên Google</label>
                    <input type="text" value={settings['Seo:SiteTitle'] || ''} onChange={(e) => setVal('Seo:SiteTitle', e.target.value)} placeholder="VD: NASH - Nền tảng kết nối Freelancer & Doanh nghiệp" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Từ khóa tìm kiếm (cách nhau bằng dấu phẩy)</label>
                    <input type="text" value={settings['Seo:DefaultKeywords'] || ''} onChange={(e) => setVal('Seo:DefaultKeywords', e.target.value)} placeholder="freelancer, vietnam, it outsourcing, nash" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mô tả ngắn khi chia sẻ & tìm kiếm</label>
                    <textarea rows={2} value={settings['Seo:DefaultDescription'] || ''} onChange={(e) => setVal('Seo:DefaultDescription', e.target.value)} placeholder="Mô tả ngắn gọn về dịch vụ của bạn..." className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ảnh đại diện khi chia sẻ link (Facebook / Zalo)</label>
                    <input type="text" value={settings['Seo:OgImageUrl'] || ''} onChange={(e) => setVal('Seo:OgImageUrl', e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                </div>

                <div className="border-t border-border pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mã xác minh Google Search Console</label>
                    <input type="text" value={settings['Seo:GoogleSiteVerification'] || ''} onChange={(e) => setVal('Seo:GoogleSiteVerification', e.target.value)} placeholder="Dán mã xác minh Google Search Console" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                    <p className="mt-1 text-2xs text-text-muted">Dán mã xác minh từ Google Search Console để Google lập chỉ mục website.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mã đo lường Google Analytics (GA4)</label>
                    <input type="text" value={settings['Seo:GoogleAnalyticsId'] || ''} onChange={(e) => setVal('Seo:GoogleAnalyticsId', e.target.value)} placeholder="Nhập mã đo lường GA4 (bắt đầu bằng G-)" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                    <p className="mt-1 text-2xs text-text-muted">Nhập Measurement ID (bắt đầu bằng G-) từ Google Analytics.</p>
                  </div>
                </div>
              </div>
            )}

            {tab === 'footer' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tên công ty / Nền tảng</label>
                    <input type="text" value={settings['Footer:CompanyName'] || ''} onChange={(e) => setVal('Footer:CompanyName', e.target.value)} placeholder="NASH Platform" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email liên hệ</label>
                    <input type="email" value={settings['Footer:Email'] || ''} onChange={(e) => setVal('Footer:Email', e.target.value)} placeholder="support@norva.id.vn" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Số điện thoại / Hotline</label>
                    <input type="text" value={settings['Footer:Phone'] || ''} onChange={(e) => setVal('Footer:Phone', e.target.value)} placeholder="0901 234 567" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Địa chỉ văn phòng</label>
                    <input type="text" value={settings['Footer:Address'] || ''} onChange={(e) => setVal('Footer:Address', e.target.value)} placeholder="TP. Hồ Chí Minh, Việt Nam" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mô tả ngắn Footer</label>
                  <input type="text" value={settings['Footer:Description'] || ''} onChange={(e) => setVal('Footer:Description', e.target.value)} placeholder="Network · Ability · Skills · Human" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Bản quyền (Copyright)</label>
                  <input type="text" value={settings['Footer:CopyrightText'] || ''} onChange={(e) => setVal('Footer:CopyrightText', e.target.value)} placeholder="© 2026 NASH Platform. All rights reserved." className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                </div>
              </>
            )}

            {tab === 'branding' && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {settings['Branding:FaviconUrl'] && (
                    <img src={settings['Branding:FaviconUrl']} alt="Favicon" className="h-12 w-12 rounded-lg border border-border object-contain p-1" />
                  )}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => faviconRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-surface-subtle cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Tải lên icon mới (.png / .ico / .jpg / .webp)
                    </button>
                    <input ref={faviconRef} type="file" accept=".ico,.png,.jpg,.jpeg,.webp" className="hidden" onChange={handleUploadFavicon} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hoặc nhập URL Favicon trực tiếp</label>
                  <input type="text" value={settings['Branding:FaviconUrl'] || ''} onChange={(e) => setVal('Branding:FaviconUrl', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                </div>
              </div>
            )}

            {tab === 'smtp' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">SMTP Host *</label>
                    <input type="text" value={settings['Smtp:Host'] || ''} onChange={(e) => setVal('Smtp:Host', e.target.value)} placeholder="smtp.gmail.com" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">SMTP Port *</label>
                    <input type="text" value={settings['Smtp:Port'] || '587'} onChange={(e) => setVal('Smtp:Port', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tên đăng nhập (Username) *</label>
                    <input type="text" value={settings['Smtp:Username'] || ''} onChange={(e) => setVal('Smtp:Username', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mật khẩu ứng dụng (App Password) *</label>
                    <input type="password" value={settings['Smtp:Password'] || ''} onChange={(e) => setVal('Smtp:Password', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tên hiển thị người gửi (From Name)</label>
                    <input type="text" value={settings['Smtp:FromName'] || 'NASH Support'} onChange={(e) => setVal('Smtp:FromName', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email người gửi (From Email)</label>
                    <input type="email" value={settings['Smtp:FromEmail'] || ''} onChange={(e) => setVal('Smtp:FromEmail', e.target.value)} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={(settings['Smtp:EnableSsl'] ?? 'true') === 'true'} onChange={(e) => setVal('Smtp:EnableSsl', e.target.checked ? 'true' : 'false')} />
                  <span>Bật SSL / STARTTLS</span>
                </label>

                <div className="border-t border-border pt-4 flex flex-wrap items-center gap-2">
                  <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="Nhập địa chỉ email để kiểm tra kết nối..." className="rounded-lg border border-border px-3 py-2 text-xs w-full sm:w-64" />
                  <button type="button" onClick={handleSmtpTest} disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg border border-primary text-primary px-3.5 py-2 text-xs font-semibold hover:bg-primary-soft cursor-pointer">
                    <Send className="h-3.5 w-3.5" />
                    Gửi email test
                  </button>
                </div>
              </div>
            )}

            {tab === 'system' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-subtle p-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-foreground">Giữ máy chủ luôn hoạt động (Keep-Alive Pinger)</h3>
                    <p className="text-xs text-text-secondary">
                      Khi bật, GitHub Actions sẽ ping <code className="font-mono text-primary">/health</code> mỗi 12 phút để Render không tự ngủ. Tắt đi nếu bạn muốn Render tự ngủ sau 15 phút để tiết kiệm 750 giờ miễn phí/tháng.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings['System:KeepAliveEnabled'] !== 'false'}
                    onClick={() =>
                      setVal(
                        'System:KeepAliveEnabled',
                        settings['System:KeepAliveEnabled'] === 'false' ? 'true' : 'false'
                      )
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      settings['System:KeepAliveEnabled'] !== 'false' ? 'bg-primary' : 'bg-border-strong'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                        settings['System:KeepAliveEnabled'] !== 'false' ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-border">
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Lưu cài đặt
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}

