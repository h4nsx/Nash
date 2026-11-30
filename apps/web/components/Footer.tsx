import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api/client';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';

export function Footer() {
  const [info, setInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    apiClient<Record<string, string>>('/settings/public')
      .then((res) => {
        if (res.success && res.data) setInfo(res.data);
      })
      .catch(() => {});
  }, []);

  const brandName = info['Footer:CompanyName'] || 'NASH';
  const brandDesc =
    info['Footer:Description'] ||
    'Nền tảng kết nối Freelancer đã kiểm định năng lực với Doanh nghiệp qua Smart Match minh bạch.';

  return (
    <footer className="border-t border-border bg-surface text-text-secondary">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-10 text-center sm:text-left">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Contact */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4 flex flex-col items-center sm:items-start">
            <div className="space-y-2">
              <Link
                href="/"
                className="inline-block text-xl font-black tracking-tight text-foreground hover:text-primary transition-colors"
              >
                {brandName}
              </Link>
              <p className="text-xs leading-relaxed text-text-muted max-w-sm mx-auto sm:mx-0">
                {brandDesc}
              </p>
            </div>

            {(info['Footer:Email'] || info['Footer:Phone'] || info['Footer:Address']) && (
              <div className="space-y-2 pt-1 text-xs text-text-secondary flex flex-col items-center sm:items-start">
                {info['Footer:Email'] && (
                  <a
                    href={`mailto:${info['Footer:Email']}`}
                    className="flex items-center gap-2 hover:text-primary transition-colors w-fit"
                  >
                    <Mail className="h-3.5 w-3.5 text-text-muted shrink-0" />
                    <span>{info['Footer:Email']}</span>
                  </a>
                )}
                {info['Footer:Phone'] && (
                  <a
                    href={`tel:${info['Footer:Phone'].replace(/\s+/g, '')}`}
                    className="flex items-center gap-2 hover:text-primary transition-colors w-fit"
                  >
                    <Phone className="h-3.5 w-3.5 text-text-muted shrink-0" />
                    <span>{info['Footer:Phone']}</span>
                  </a>
                )}
                {info['Footer:Address'] && (
                  <div className="flex items-start justify-center sm:justify-start gap-2 text-text-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{info['Footer:Address']}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Marketplace Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Khám phá
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/projects" className="hover:text-primary transition-colors">
                  Tìm việc làm
                </Link>
              </li>
              <li>
                <Link href="/freelancers" className="hover:text-primary transition-colors">
                  Tìm chuyên gia
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-primary transition-colors">
                  Danh mục kỹ năng
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-primary transition-colors">
                  Đăng ký tài khoản
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Resources */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Nội dung &amp; Hỗ trợ
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/docs" className="hover:text-primary transition-colors">
                  Tài liệu hướng dẫn
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-primary transition-colors">
                  Câu hỏi thường gặp (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-primary transition-colors">
                  Tin tức &amp; Cập nhật
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Liên hệ hỗ trợ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Pháp lý
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Điều khoản sử dụng
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Trust Bar */}
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p className="text-center sm:text-left">
            {info['Footer:CopyrightText'] || `© ${new Date().getFullYear()} NASH Platform. All rights reserved.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle border border-border px-2.5 py-0.5 text-text-secondary">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              Verified Skills
            </span>
            <span className="rounded-full bg-surface-subtle border border-border px-2.5 py-0.5 text-text-secondary">
              Smart Match
            </span>
            <span className="rounded-full bg-surface-subtle border border-border px-2.5 py-0.5 text-text-secondary">
              Direct Handshake
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
