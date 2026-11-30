import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { apiClient } from '@/lib/api/client';
import {
  Users,
  FolderKanban,
  Handshake,
  Wallet,
  Mail,
  Activity,
  Globe,
  ArrowRight,
  Loader2,
  FileText,
  Settings,
} from 'lucide-react';

interface OverviewData {
  totalUsers: number;
  freelancersCount: number;
  clientsCount: number;
  totalProjects: number;
  activeContracts: number;
  totalPaidVnd: number;
  newInquiries: number;
  totalTraffic: number;
  recentInquiries: {
    id: string;
    senderName: string;
    senderEmail: string;
    subject: string;
    topicName: string;
    status: string;
    createdAt: string;
  }[];
  topCountries: { country: string; count: number }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient<OverviewData>('/analytics/overview')
      .then((res) => {
        if (res.success && res.data) setData(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <Head>
        <title>Tổng quan Quản trị | NASH Admin</title>
      </Head>

      <div className="w-full min-h-[calc(100vh-8rem)] flex flex-col gap-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-bold tracking-tight">Tổng quan Hệ thống NASH</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Chỉ số vận hành, dòng tiền thanh toán, hộp thư liên hệ mới và lưu lượng truy cập theo thời gian thực.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Executive KPI Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-medium text-text-muted">
                  <span>Tổng người dùng</span>
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div className="mt-2 text-2xl font-bold">{data?.totalUsers ?? 0}</div>
                <div className="mt-1 text-2xs text-text-muted">
                  {data?.freelancersCount ?? 0} Freelancers · {data?.clientsCount ?? 0} Clients
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-medium text-text-muted">
                  <span>Dự án & Hợp đồng đang chạy</span>
                  <FolderKanban className="h-4 w-4 text-amber-600" />
                </div>
                <div className="mt-2 text-2xl font-bold">{data?.totalProjects ?? 0} dự án</div>
                <div className="mt-1 text-2xs text-emerald-700 font-semibold flex items-center gap-1">
                  <Handshake className="h-3 w-3" /> {data?.activeContracts ?? 0} hợp đồng đang hoạt động
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-medium text-text-muted">
                  <span>Tổng giá trị giao dịch hoàn tất</span>
                  <Wallet className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-emerald-700">
                  {(data?.totalPaidVnd ?? 0).toLocaleString('vi-VN')} ₫
                </div>
                <div className="mt-1 text-2xs text-text-muted">Thanh toán qua VietQR / Hệ thống</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch flex-1">
              {/* Recent CRM Inquiries */}
              <div className="lg:col-span-2 rounded-xl border border-border bg-surface overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    <h2 className="text-sm font-bold">Liên hệ mới nhất ({data?.newInquiries ?? 0} chưa xử lý)</h2>
                  </div>
                  <Link href="/admin/crm" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    Mở CRM <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="divide-y divide-border flex-1 flex flex-col justify-center">
                  {(data?.recentInquiries || []).map((inq) => (
                    <div key={inq.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{inq.subject}</div>
                        <div className="text-2xs text-text-muted truncate">
                          {inq.senderName} ({inq.senderEmail}) · {inq.topicName}
                        </div>
                      </div>
                      <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary shrink-0">
                        {inq.status}
                      </span>
                    </div>
                  ))}
                  {(data?.recentInquiries || []).length === 0 && (
                    <div className="p-8 text-center text-xs text-text-muted">Chưa có liên hệ nào.</div>
                  )}
                </div>
              </div>

              {/* GeoIP Traffic Summary */}
              <div className="rounded-xl border border-border bg-surface overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-emerald-600" />
                    <h2 className="text-sm font-bold">Lưu lượng GeoIP</h2>
                  </div>
                  <Link href="/admin/analytics" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    Chi tiết <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="p-5 space-y-3 flex-1">
                  <div className="flex items-center justify-between rounded-lg bg-surface-subtle p-3">
                    <span className="text-xs text-text-secondary flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-primary" /> Tổng lượt truy cập tháng
                    </span>
                    <strong className="text-sm">{data?.totalTraffic ?? 0}</strong>
                  </div>
                  <div className="space-y-2">
                    {(data?.topCountries || []).map((c) => (
                      <div key={c.country} className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary">{c.country}</span>
                        <span className="font-bold">{c.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Access Shortcuts */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'Quản lý Người dùng', desc: 'Xem chi tiết & phân loại tài khoản', href: '/admin/users', icon: Users },
                { title: 'Soạn thảo CMS', desc: 'Tin tức, Tài liệu, Chính sách & FAQ', href: '/admin/cms', icon: FileText },
                { title: 'Hộp thư CRM', desc: 'Trả lời khách hàng & mẫu Email', href: '/admin/crm', icon: Mail },
                { title: 'Cài đặt Hệ thống', desc: 'SEO, Google Analytics, Footer & SMTP', href: '/admin/settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} className="group rounded-xl border border-border bg-surface p-4 hover:border-primary transition-all flex items-start gap-3">
                    <div className="rounded-lg bg-primary-soft p-2.5 text-primary shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground group-hover:text-primary">{item.title}</div>
                      <div className="text-2xs text-text-muted mt-0.5">{item.desc}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
