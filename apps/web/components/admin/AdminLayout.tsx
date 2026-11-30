import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/lib/auth/AuthContext';
import { apiClient } from '@/lib/api/client';
import {
  ShieldCheck,
  Users,
  FileText,
  Mail,
  Activity,
  KeyRound,
  Settings,
  LogOut,
  Loader2,
  Menu,
  X,
  FolderKanban,
} from 'lucide-react';

interface AdminPermsResponse {
  roleName: string;
  isSuperAdmin: boolean;
  permissions: string[];
}

export function AdminLayout({
  children,
  requiredPermission,
}: {
  children: React.ReactNode;
  requiredPermission?: string;
}) {
  const { user, logout, isInitialized } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminMeta, setAdminMeta] = useState<AdminPermsResponse | null>(null);
  const [loadingPerms, setLoadingPerms] = useState(true);

  useEffect(() => {
    if (isInitialized) {
      if (!user) {
        document.cookie = 'X-Access-Token=; path=/; max-age=0;';
        router.replace('/login?redirect=/admin');
      } else if (user.role !== 'Admin') {
        router.replace('/dashboard');
      }
    }
  }, [user, isInitialized, router]);

  useEffect(() => {
    if (!user || user.role !== 'Admin') return;
    const loadPerms = async () => {
      try {
        setLoadingPerms(true);
        const res = await apiClient<AdminPermsResponse>('/admin/roles/me');
        if (res.success && res.data) {
          setAdminMeta(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPerms(false);
      }
    };
    loadPerms();
  }, [user]);

  if (!isInitialized || !user || user.role !== 'Admin' || loadingPerms) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const perms = adminMeta?.permissions || [];
  const hasPerm = (perm?: string) => !perm || adminMeta?.isSuperAdmin || perms.includes(perm);

  const navItems = [
    { name: 'Tổng quan', href: '/admin', icon: ShieldCheck, perm: undefined },
    { name: 'Quản lý Người dùng', href: '/admin/users', icon: Users, perm: 'users' },
    { name: 'Quản lý Dự án', href: '/admin/projects', icon: FolderKanban, perm: 'cms' },
    { name: 'CMS Nội dung & FAQ', href: '/admin/cms', icon: FileText, perm: 'cms' },
    { name: 'Hợp đồng & Mẫu', href: '/admin/contracts', icon: FileText, perm: 'cms' },
    { name: 'Kỹ năng & Bài test', href: '/admin/skills', icon: ShieldCheck, perm: 'cms' },
    { name: 'CRM & Email Liên hệ', href: '/admin/crm', icon: Mail, perm: 'crm' },
    { name: 'GeoIP & Traffic Log', href: '/admin/analytics', icon: Activity, perm: 'analytics' },
    { name: 'Phân quyền', href: '/admin/roles', icon: KeyRound, perm: 'users' },
    { name: 'Cài đặt SEO & SMTP', href: '/admin/settings', icon: Settings, perm: 'settings' },
  ].filter((item) => hasPerm(item.perm));

  const forbidden = requiredPermission && !hasPerm(requiredPermission);

  const SidebarContent = (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-surface select-none">
      <div className="relative flex h-16 items-center justify-center border-b border-border px-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-wider text-foreground">
          <span>NASH ADMIN</span>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute right-4 rounded-lg p-1 text-text-muted md:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = router.pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-primary text-white font-semibold shadow-xs'
                  : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-text-muted'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3 space-y-2 pb-5">
        <div className="rounded-lg bg-surface-subtle border border-border/60 px-3 py-2">
          <div className="text-xs font-bold text-foreground truncate">{user.email}</div>
          <div className="text-2xs font-semibold text-primary mt-0.5">
            {adminMeta?.roleName || 'Admin'}
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden md:block">{SidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}
      {mobileOpen && (
        <div className="fixed inset-y-0 left-0 z-50 md:hidden">{SidebarContent}</div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8 md:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-text-secondary">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold text-sm">NASH Admin</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {forbidden ? (
            <div className="mx-auto max-w-lg rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800">
              <h2 className="text-base font-bold">Không có quyền truy cập</h2>
              <p className="mt-1 text-xs">
                Vai trò <strong>{adminMeta?.roleName}</strong> chưa được cấp quyền cho phân hệ này.
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

