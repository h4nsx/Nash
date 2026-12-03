import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { apiClient, ApiException } from '@/lib/api/client';
import {
  FolderKanban,
  Search,
  RefreshCw,
  Ban,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';

interface AdminProjectItem {
  id: string;
  title: string;
  category: string;
  clientName: string;
  clientEmail: string;
  pricingType: number;
  budgetMin?: number;
  budgetMax?: number;
  hourlyRateMin?: number;
  hourlyRateMax?: number;
  status: number; // 0: Draft, 1: Published, 2: InProgress, 3: Completed, 4: Cancelled
  skillsCount: number;
  createdAt: string;
}

const STATUS_META: Record<number, { label: string; badge: string }> = {
  1: { label: 'Bản nháp', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  2: { label: 'Đang tuyển', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  3: { label: 'Đang thực hiện', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  4: { label: 'Hoàn thành', badge: 'bg-brand-50 text-primary border-brand-200' },
  5: { label: 'Đã đóng', badge: 'bg-surface-subtle text-text-muted border-border' },
  6: { label: 'Đã hủy', badge: 'bg-surface-subtle text-text-muted border-border' },
};

const formatBudget = (p: AdminProjectItem) => {
  if (p.pricingType === 1) {
    const min = p.hourlyRateMin != null ? `${p.hourlyRateMin.toLocaleString('vi-VN')} ₫/h` : '—';
    const max = p.hourlyRateMax != null ? `${p.hourlyRateMax.toLocaleString('vi-VN')} ₫/h` : '—';
    return `${min} – ${max}`;
  }
  const min = p.budgetMin != null ? `${p.budgetMin.toLocaleString('vi-VN')} ₫` : '—';
  const max = p.budgetMax != null ? `${p.budgetMax.toLocaleString('vi-VN')} ₫` : '—';
  return `${min} – ${max}`;
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [closingTarget, setClosingTarget] = useState<AdminProjectItem | null>(null);
  const [closingLoading, setClosingLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());

      const res = await apiClient<AdminProjectItem[]>(`/projects/admin?${params.toString()}`);
      if (res.success && res.data) {
        setProjects(res.data);
      } else {
        setProjects([]);
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof ApiException ? err.error.message : 'Không thể tải danh sách dự án.',
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    loadProjects();
    setPage(1);
  }, [loadProjects]);

  const handleCloseProject = async () => {
    if (!closingTarget) return;
    try {
      setClosingLoading(true);
      const res = await apiClient(`/projects/admin/${closingTarget.id}/close`, {
        method: 'POST',
      });
      if (res.success) {
        setFeedback({ type: 'ok', text: `Đã đóng dự án "${closingTarget.title}".` });
        setClosingTarget(null);
        await loadProjects();
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof ApiException ? err.error.message : 'Không thể đóng dự án.',
      });
      setClosingTarget(null);
    } finally {
      setClosingLoading(false);
    }
  };

  const paged = paginateItems(projects, page, PAGE_SIZE);

  return (
    <AdminLayout requiredPermission="cms">
      <Head>
        <title>Quản lý Dự án &amp; Tin tuyển dụng | NASH Admin</title>
      </Head>

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-primary" />
              Quản lý Dự án &amp; Tin tuyển dụng
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Giám sát toàn bộ tin tuyển dụng trên sàn, theo dõi trạng thái và đóng các dự án vi phạm.
            </p>
          </div>
          <button
            type="button"
            onClick={loadProjects}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary hover:text-foreground cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-primary' : ''}`} />
            Làm mới
          </button>
        </div>

        {feedback && (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Filter & Search */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'all', label: 'Tất cả' },
                { key: '2', label: 'Đang tuyển' },
                { key: '3', label: 'Đang thực hiện' },
                { key: '4', label: 'Hoàn thành' },
                { key: '1', label: 'Bản nháp' },
                { key: '5', label: 'Đã đóng' },
                { key: '6', label: 'Đã hủy' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => { setStatusFilter(tab.key); setPage(1); }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-text-secondary border-border hover:bg-surface-subtle'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                placeholder="Tìm tiêu đề, danh mục, email Client..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-lg focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold text-text-muted uppercase">
                  <th className="py-2.5 px-3">Dự án</th>
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Ngân sách</th>
                  <th className="py-2.5 px-3">Trạng thái</th>
                  <th className="py-2.5 px-3">Ngày tạo</th>
                  <th className="py-2.5 px-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-text-muted">
                      Đang tải danh sách dự án...
                    </td>
                  </tr>
                ) : paged.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-text-muted">
                      Không có dự án nào phù hợp.
                    </td>
                  </tr>
                ) : (
                  paged.map((proj) => {
                    const meta = STATUS_META[proj.status] || STATUS_META[1];
                    const canClose = proj.status === 1 || proj.status === 2;
                    return (
                      <tr key={proj.id} className="hover:bg-surface-subtle/50">
                        <td className="py-3 px-3">
                          <div className="font-bold text-foreground line-clamp-1">{proj.title}</div>
                          <div className="text-[11px] text-text-muted">
                            {proj.category || 'Chung'} • {proj.skillsCount} kỹ năng
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-foreground">{proj.clientName || 'Client'}</div>
                          <div className="text-[11px] text-text-muted">{proj.clientEmail}</div>
                        </td>
                        <td className="py-3 px-3 font-mono font-semibold text-foreground whitespace-nowrap">
                          {formatBudget(proj)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-text-muted whitespace-nowrap">
                          {new Date(proj.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/projects/${proj.id}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-surface-subtle"
                            >
                              <ExternalLink className="h-3 w-3" /> Xem
                            </Link>
                            {canClose && (
                              <button
                                type="button"
                                onClick={() => setClosingTarget(proj)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                              >
                                <Ban className="h-3 w-3" /> Đóng tin
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={projects.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Close Confirmation Modal */}
      {closingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <h3 className="text-sm font-bold text-foreground">Xác nhận đóng tin tuyển dụng</h3>
              </div>
              <button
                type="button"
                onClick={() => setClosingTarget(null)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Bạn có chắc chắn muốn đóng dự án <strong className="text-foreground">{closingTarget.title}</strong>? Tin tuyển dụng sẽ không còn hiển thị công khai và ngừng ghép nối Smart Match.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setClosingTarget(null)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={closingLoading}
                onClick={handleCloseProject}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {closingLoading ? 'Đang đóng...' : 'Xác nhận đóng'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

