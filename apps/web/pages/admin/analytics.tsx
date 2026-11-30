import { useState, useEffect } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Pagination } from '@/components/ui/Pagination';
import { apiClient } from '@/lib/api/client';
import { Activity, Globe, Trash2, Plus, Loader2, RefreshCw } from 'lucide-react';

interface TrafficLog {
  id: string;
  ipAddress: string;
  country: string;
  countryCode: string;
  city: string;
  path: string;
  method: string;
  source: string;
  notes: string;
  createdAt: string;
}

interface AnalyticsData {
  totalLogs: number;
  topCountries: { country: string; count: number }[];
  topSources: { source: string; count: number }[];
  logs: TrafficLog[];
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [logsPage, setLogsPage] = useState(1);
  const LOGS_PAGE_SIZE = 10;
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [newLog, setNewLog] = useState({ ipAddress: '', path: '/', source: 'Direct', notes: '' });
  const [msg, setMsg] = useState<string | null>(null);

  const fetchLogs = async (q = search) => {
    try {
      setLoading(true);
      const res = await apiClient<AnalyticsData>(`/analytics/logs?search=${encodeURIComponent(q)}`);
      if (res.success && res.data) setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs('');
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiClient('/analytics/logs', { method: 'POST', body: JSON.stringify(newLog) });
    setNewLog({ ipAddress: '', path: '/', source: 'Direct', notes: '' });
    setMsg('Đã thêm bản ghi traffic mới.');
    fetchLogs();
  };

  const handlePurge = async () => {
    if (!confirm('Xóa toàn bộ log traffic hiện tại?')) return;
    const res = await apiClient<{ message: string }>('/analytics/logs/purge', { method: 'DELETE' });
    setMsg(res.data?.message || 'Đã dọn dẹp log.');
    fetchLogs();
  };

  return (
    <AdminLayout requiredPermission="analytics">
      <Head>
        <title>GeoIP & Traffic Logs | NASH Admin</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">GeoIP, Nguồn Truy Cập & Traffic Logs</h1>
            <p className="mt-1 text-xs text-text-secondary">
              Theo dõi IP, quốc gia, nguồn truy cập. Hệ thống tự động dọn dẹp log cũ vào ngày mùng 1 hàng tháng.
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => fetchLogs()} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-surface-subtle cursor-pointer">
              <RefreshCw className="h-3.5 w-3.5" />
              Làm mới
            </button>
            <button onClick={handlePurge} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 cursor-pointer">
              <Trash2 className="h-3.5 w-3.5" />
              Dọn log ngay
            </button>
          </div>
        </div>

        {msg && <div className="rounded-lg border border-primary/30 bg-primary-soft px-4 py-2 text-xs font-medium text-primary">{msg}</div>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted"><span>Tổng lượt ghi nhận</span><Activity className="h-4 w-4 text-primary" /></div>
            <div className="mt-2 text-2xl font-bold">{data?.totalLogs ?? 0}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted mb-1"><span>Top Quốc gia (GeoIP)</span><Globe className="h-4 w-4 text-emerald-600" /></div>
            <div className="space-y-1 text-xs">
              {(data?.topCountries || []).map((c) => (
                <div key={c.country} className="flex justify-between"><span>{c.country}</span><strong>{c.count}</strong></div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="text-xs text-text-muted mb-1">Top Nguồn truy cập (Source)</div>
            <div className="space-y-1 text-xs">
              {(data?.topSources || []).map((s) => (
                <div key={s.source} className="flex justify-between"><span>{s.source}</span><strong>{s.count}</strong></div>
              ))}
            </div>
          </div>
        </div>

        {/* Manual CRUD Create + Search */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <form onSubmit={handleCreate} className="rounded-xl border border-border bg-surface p-4 space-y-2">
            <div className="text-xs font-bold">Thêm / Kiểm tra GeoIP thủ công</div>
            <input type="text" required placeholder="Địa chỉ IP (VD: 8.8.8.8) *" value={newLog.ipAddress} onChange={(e) => setNewLog({ ...newLog, ipAddress: e.target.value })} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" placeholder="Path" value={newLog.path} onChange={(e) => setNewLog({ ...newLog, path: e.target.value })} className="rounded-lg border border-border px-3 py-1.5 text-xs" />
              <input type="text" placeholder="Nguồn" value={newLog.source} onChange={(e) => setNewLog({ ...newLog, source: e.target.value })} className="rounded-lg border border-border px-3 py-1.5 text-xs" />
            </div>
            <input type="text" placeholder="Ghi chú" value={newLog.notes} onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs" />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"><Plus className="h-3.5 w-3.5" />Thêm Log</button>
          </form>

          <div className="lg:col-span-2 rounded-xl border border-border bg-surface overflow-hidden">
            <div className="border-b border-border p-3 flex gap-2">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Lọc theo IP, đường dẫn, thành phố, ghi chú..." className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs" />
              <button onClick={() => fetchLogs(search)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">Tìm</button>
            </div>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
            ) : (
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-subtle text-text-muted uppercase">
                    <tr>
                      <th className="px-3 py-2">IP & GeoIP</th>
                      <th className="px-3 py-2">Đường dẫn & Nguồn</th>
                      <th className="px-3 py-2">Ghi chú</th>
                      <th className="px-3 py-2 text-right">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(data?.logs || [])
                      .slice((logsPage - 1) * LOGS_PAGE_SIZE, logsPage * LOGS_PAGE_SIZE)
                      .map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-2">
                          <div className="font-mono font-semibold">{l.ipAddress}</div>
                          <div className="text-2xs text-text-muted">{l.country} ({l.city || l.countryCode})</div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="font-medium">{l.path}</div>
                          <div className="text-2xs text-text-muted">{l.source} · {new Date(l.createdAt).toLocaleString('vi-VN')}</div>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            defaultValue={l.notes}
                            placeholder="Ghi chú + Enter"
                            onKeyDown={async (e) => {
                              if (e.key === 'Enter') {
                                await apiClient(`/analytics/logs/${l.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ ipAddress: l.ipAddress, notes: (e.target as HTMLInputElement).value }),
                                });
                                setMsg('Đã lưu ghi chú.');
                              }
                            }}
                            className="w-full rounded border border-border px-2 py-1 text-2xs"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button onClick={async () => { await apiClient(`/analytics/logs/${l.id}`, { method: 'DELETE' }); fetchLogs(); }} className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              page={logsPage}
              pageSize={LOGS_PAGE_SIZE}
              total={(data?.logs || []).length}
              onPageChange={setLogsPage}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

