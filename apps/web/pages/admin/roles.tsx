import { useState, useEffect } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { SelectField } from '@/components/ui/SelectField';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { apiClient, ApiException } from '@/lib/api/client';
import { Plus, Trash2, Edit2, KeyRound, UserPlus, Check, Loader2 } from 'lucide-react';

interface AdminRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isActive: boolean;
  usersCount: number;
}

interface AdminStaff {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  adminRoleId?: string | null;
  adminRoleName: string;
}

const ALL_PERMISSIONS = [
  { key: 'cms', label: 'CMS (Tin tức, Tài liệu, Chính sách, FAQ)' },
  { key: 'crm', label: 'CRM (Liên hệ, Chủ đề, CC Email, Mẫu Email)' },
  { key: 'analytics', label: 'GeoIP & Traffic Logs' },
  { key: 'users', label: 'Quản lý Người dùng' },
  { key: 'settings', label: 'Cài đặt Hệ thống (SEO, Footer, Favicon, SMTP)' },
];

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [rolesPage, setRolesPage] = useState(1);
  const [staffPage, setStaffPage] = useState(1);
  const PAGE_SIZE = 6;
  const [staff, setStaff] = useState<AdminStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: ['cms'] as string[],
    isActive: true,
  });

  const [staffForm, setStaffForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    adminRoleId: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rRes, sRes] = await Promise.all([
        apiClient<AdminRole[]>('/admin/roles'),
        apiClient<AdminStaff[]>('/admin/roles/staff'),
      ]);
      if (rRes.success && rRes.data) setRoles(rRes.data);
      if (sRes.success && sRes.data) setStaff(sRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const togglePerm = (key: string) => {
    setRoleForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editingRoleId) {
        await apiClient(`/admin/roles/${editingRoleId}`, {
          method: 'PUT',
          body: JSON.stringify(roleForm),
        });
        setMsg('Đã cập nhật vai trò.');
      } else {
        await apiClient('/admin/roles', {
          method: 'POST',
          body: JSON.stringify(roleForm),
        });
        setMsg('Đã tạo vai trò mới.');
      }
      setEditingRoleId(null);
      setRoleForm({ name: '', description: '', permissions: ['cms'], isActive: true });
      fetchData();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi lưu vai trò.');
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm('Xóa vai trò quản trị này?')) return;
    await apiClient(`/admin/roles/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await apiClient('/admin/roles/staff', {
        method: 'POST',
        body: JSON.stringify({
          ...staffForm,
          adminRoleId: staffForm.adminRoleId || null,
        }),
      });
      setStaffForm({ email: '', password: '', firstName: '', lastName: '', adminRoleId: '' });
      setMsg('Đã tạo tài khoản nhân sự quản trị.');
      fetchData();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi tạo tài khoản.');
    }
  };

  const handleAssignRole = async (userId: string, adminRoleId: string) => {
    await apiClient('/admin/roles/assign', {
      method: 'PUT',
      body: JSON.stringify({ userId, adminRoleId: adminRoleId || null }),
    });
    setMsg('Đã cập nhật phân quyền nhân sự.');
    fetchData();
  };

  return (
    <AdminLayout requiredPermission="users">
      <Head>
        <title>Phân quyền Admin & Nhân sự | NASH Admin</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-bold tracking-tight">Phân quyền (RBAC)</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Tạo nhóm quyền (ví dụ: Marketing chỉ truy cập CMS, Support chỉ truy cập CRM) và gán cho nhân sự.
          </p>
        </div>

        {msg && (
          <div className="rounded-lg border border-primary/30 bg-primary-soft px-4 py-2.5 text-xs font-medium text-primary">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Left: Role Builder + List */}
            <div className="space-y-4">
              <form onSubmit={handleSaveRole} className="rounded-xl border border-border bg-surface p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <KeyRound className="h-4 w-4 text-primary" />
                  <span>{editingRoleId ? 'Cập nhật nhóm quyền' : 'Tạo nhóm quyền mới'}</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Tên nhóm quyền (VD: Marketing, CRM Support)"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Mô tả ngắn"
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
                />
                <div className="space-y-2">
                  <div className="text-xs font-semibold">Kích hoạt phân hệ được phép truy cập:</div>
                  {ALL_PERMISSIONS.map((p) => {
                    const checked = roleForm.permissions.includes(p.key);
                    return (
                      <label key={p.key} className="flex items-center gap-2.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePerm(p.key)}
                          className="rounded border-border text-primary"
                        />
                        <span>{p.label}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                    <Check className="h-3.5 w-3.5" />
                    {editingRoleId ? 'Lưu cập nhật' : 'Tạo nhóm quyền'}
                  </button>
                  {editingRoleId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoleId(null);
                        setRoleForm({ name: '', description: '', permissions: ['cms'], isActive: true });
                      }}
                      className="rounded-lg border border-border px-3 py-2 text-xs cursor-pointer"
                    >
                      Hủy
                    </button>
                  )}
                </div>
              </form>

              <div className="rounded-xl border border-border bg-surface divide-y divide-border">
                {paginateItems(roles, rolesPage, PAGE_SIZE).map((r) => (
                  <div key={r.id} className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold">{r.name} ({r.usersCount} nhân sự)</div>
                      <p className="text-2xs text-text-muted mt-0.5">{r.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {r.permissions.map((perm) => (
                          <span key={perm} className="rounded bg-primary-soft px-2 py-0.5 text-2xs font-semibold text-primary uppercase">
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingRoleId(r.id);
                          setRoleForm({ name: r.name, description: r.description, permissions: r.permissions, isActive: r.isActive });
                        }}
                        className="p-1.5 rounded hover:bg-surface-subtle text-text-secondary cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDeleteRole(r.id)} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {roles.length === 0 && (
                  <div className="p-6 text-center text-xs text-text-muted">Chưa có nhóm quyền tùy chỉnh nào.</div>
                )}
                {roles.length > PAGE_SIZE && (
                  <div className="px-4 pb-4">
                    <Pagination page={rolesPage} total={roles.length} pageSize={PAGE_SIZE} onPageChange={setRolesPage} />
                  </div>
                )}
              </div>
            </div>

            {/* Right: Create Staff + Assign */}
            <div className="space-y-4">
              <form onSubmit={handleCreateStaff} className="rounded-xl border border-border bg-surface p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <UserPlus className="h-4 w-4 text-primary" />
                  <span>Cấp tài khoản nhân sự quản trị mới</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Họ" value={staffForm.lastName} onChange={(e) => setStaffForm({ ...staffForm, lastName: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                  <input type="text" placeholder="Tên" value={staffForm.firstName} onChange={(e) => setStaffForm({ ...staffForm, firstName: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                </div>
                <input type="email" required placeholder="Email đăng nhập *" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                <input type="password" required placeholder="Mật khẩu *" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                <SelectField
                  value={staffForm.adminRoleId}
                  onChange={(e) => setStaffForm({ ...staffForm, adminRoleId: e.target.value })}
                >
                  <option value="">Admin (Toàn quyền)</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </SelectField>
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  <Plus className="h-3.5 w-3.5" />
                  Tạo tài khoản
                </button>
              </form>

              <div className="rounded-xl border border-border bg-surface divide-y divide-border">
                <div className="px-4 py-3 text-xs font-bold bg-surface-subtle/50">Danh sách tài khoản Admin / Staff</div>
                {paginateItems(staff, staffPage, PAGE_SIZE).map((s) => (
                  <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold">{s.email}</div>
                      <div className="text-2xs text-text-muted">{[s.lastName, s.firstName].filter(Boolean).join(' ')}</div>
                    </div>
                    <SelectField
                      value={s.adminRoleId || ''}
                      onChange={(e) => handleAssignRole(s.id, e.target.value)}
                      wrapperClassName="w-40"
                    >
                      <option value="">SuperAdmin</option>
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </SelectField>
                  </div>
                ))}
                {staff.length > PAGE_SIZE && (
                  <div className="px-4 pb-4">
                    <Pagination page={staffPage} total={staff.length} pageSize={PAGE_SIZE} onPageChange={setStaffPage} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

