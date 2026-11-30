import { useState, useEffect } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Pagination } from '@/components/ui/Pagination';
import { apiClient, ApiException } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/AuthContext';
import { Users, UserCheck, Briefcase, ShieldCheck, Search, Trash2, Eye, X, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AdminUserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  adminRoleName?: string | null;
  profileSummary?: string | null;
  location?: string | null;
  createdAt: string;
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Freelancer' | 'Client' | 'Admin'>('All');
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUserRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await apiClient<AdminUserRow[]>('/users');
      if (res.success && res.data) setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      setDeleting(true);
      setFeedback(null);
      await apiClient(`/users/${userToDelete.id}`, { method: 'DELETE' });
      setFeedback({ type: 'ok', text: `Đã xóa tài khoản ${userToDelete.email} thành công.` });
      setUserToDelete(null);
      await loadUsers();
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof ApiException ? err.error.message : 'Không thể xóa tài khoản người dùng.',
      });
      setUserToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const fullName = `${u.lastName} ${u.firstName}`.toLowerCase();
    const matchQuery = !q || fullName.includes(q) || u.email.toLowerCase().includes(q) || (u.profileSummary || '').toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  const roleBadgeClass = (role: string) => {
    if (role === 'Admin') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (role === 'Client') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  return (
    <AdminLayout requiredPermission="users">
      <Head>
        <title>Quản lý Người dùng | NASH Admin</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-bold tracking-tight">Quản lý Người dùng</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Tra cứu, lọc theo vai trò và xem thông tin chi tiết toàn bộ tài khoản trên nền tảng.
          </p>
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

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted"><span>Tổng tài khoản</span><Users className="h-4 w-4 text-primary" /></div>
            <div className="mt-1.5 text-2xl font-bold">{users.length}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted"><span>Freelancers</span><UserCheck className="h-4 w-4 text-emerald-600" /></div>
            <div className="mt-1.5 text-2xl font-bold">{users.filter((u) => u.role === 'Freelancer').length}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted"><span>Clients</span><Briefcase className="h-4 w-4 text-amber-600" /></div>
            <div className="mt-1.5 text-2xl font-bold">{users.filter((u) => u.role === 'Client').length}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-text-muted"><span>Admin / Staff</span><ShieldCheck className="h-4 w-4 text-rose-600" /></div>
            <div className="mt-1.5 text-2xl font-bold">{users.filter((u) => u.role === 'Admin').length}</div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Freelancer', 'Client', 'Admin'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    roleFilter === r ? 'bg-primary text-white' : 'bg-surface-subtle text-text-secondary hover:text-foreground'
                  }`}
                >
                  {r === 'All' ? 'Tất cả' : r}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tên, email, công ty..."
                className="w-full rounded-lg border border-border bg-surface-subtle py-1.5 pl-8 pr-3 text-xs focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle text-text-muted uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Người dùng</th>
                    <th className="px-5 py-3 font-semibold">Vai trò</th>
                    <th className="px-5 py-3 font-semibold">Thông tin hồ sơ</th>
                    <th className="px-5 py-3 font-semibold">Ngày tham gia</th>
                    <th className="px-5 py-3 font-semibold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered
                    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                    .map((u) => {
                    const initial = (u.firstName?.[0] || u.lastName?.[0] || 'U').toUpperCase();
                    return (
                      <tr key={u.id} className="hover:bg-surface-subtle/50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initial}</div>
                            <div>
                              <div className="font-bold text-foreground">{[u.lastName, u.firstName].filter(Boolean).join(' ') || 'Chưa cập nhật'}</div>
                              <div className="text-2xs text-text-muted">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-2xs font-semibold ${roleBadgeClass(u.role)}`}>
                            {u.role === 'Admin' && u.adminRoleName ? `${u.role} (${u.adminRoleName})` : u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-text-secondary">
                          <div>{u.profileSummary || '—'}</div>
                          {u.location && <div className="text-2xs text-text-muted">{u.location}</div>}
                        </td>
                        <td className="px-5 py-3 text-text-muted">{u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : '—'}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button onClick={() => setSelectedUser(u)} className="rounded p-1.5 text-text-secondary hover:bg-surface-subtle cursor-pointer" title="Xem chi tiết"><Eye className="h-3.5 w-3.5" /></button>
                            {currentUser?.userId !== u.id && (
                              <button onClick={() => setUserToDelete(u)} className="rounded p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer" title="Xóa tài khoản"><Trash2 className="h-3.5 w-3.5" /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-5 pb-4">
                <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold">Chi tiết tài khoản</h3>
              <button onClick={() => setSelectedUser(null)} className="p-1 text-text-muted cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <div><span className="text-text-muted">ID:</span> <span className="font-mono">{selectedUser.id}</span></div>
              <div><span className="text-text-muted">Họ tên:</span> <strong>{[selectedUser.lastName, selectedUser.firstName].filter(Boolean).join(' ') || '—'}</strong></div>
              <div><span className="text-text-muted">Email:</span> {selectedUser.email}</div>
              <div><span className="text-text-muted">Vai trò:</span> {selectedUser.role} {selectedUser.adminRoleName ? `(${selectedUser.adminRoleName})` : ''}</div>
              <div><span className="text-text-muted">Hồ sơ:</span> {selectedUser.profileSummary || 'Chưa cập nhật'}</div>
              <div><span className="text-text-muted">Khu vực:</span> {selectedUser.location || 'Chưa cập nhật'}</div>
              <div><span className="text-text-muted">Ngày tạo:</span> {new Date(selectedUser.createdAt).toLocaleString('vi-VN')}</div>
            </div>
          </div>
        </div>
      )}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <h3 className="text-sm font-bold text-foreground">Xác nhận xóa tài khoản</h3>
              </div>
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Bạn có chắc chắn muốn xóa tài khoản <strong className="text-foreground">{userToDelete.email}</strong>? Toàn bộ hồ sơ và dữ liệu liên quan sẽ bị xóa vĩnh viễn và không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteUser}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

