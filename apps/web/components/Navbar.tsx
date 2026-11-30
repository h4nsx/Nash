import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/lib/auth/AuthContext';
import { Menu, X, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  const { user, logout, isInitialized } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
  };

  const navLinks = [
    { href: '/projects', label: 'Tìm việc' },
    { href: '/freelancers', label: 'Tìm người làm' },
    { href: '/categories', label: 'Danh mục' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 relative">
        {/* Brand Logo & Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-foreground md:hidden cursor-pointer"
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/" className="text-xl font-black tracking-tight text-foreground hover:text-primary transition-colors">
            NASH
          </Link>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link) => {
            const active = router.pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-foreground ${active ? 'text-primary font-semibold' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth CTA */}
        <div className="flex items-center gap-2.5">
          {isInitialized && user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary hover:bg-brand-100 transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Bảng điều khiển</span>
                <span className="sm:hidden">Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary transition-all hover:bg-surface-subtle hover:text-foreground cursor-pointer"
              >
                Đăng Xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs sm:text-sm font-medium text-text-secondary transition-colors hover:text-foreground"
              >
                Đăng Nhập
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-primary hover:bg-primary-hover px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-all active:scale-[0.98]"
              >
                Đăng Ký
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 space-y-2 md:hidden">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const active = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {isInitialized && user && (
            <div className="pt-2 border-t border-border flex items-center justify-between">
              <span className="text-xs text-text-muted truncate">
                {user.lastName} {user.firstName} ({user.email})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer shrink-0"
              >
                Đăng Xuất
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
