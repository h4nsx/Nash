import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  page?: number;
  currentPage?: number;
  total?: number;
  totalItems?: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  scrollToTop?: boolean;
  className?: string;
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): T[] {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;
  return items.slice(start, start + safeSize);
}

export function Pagination({
  page,
  currentPage,
  total,
  totalItems,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  scrollToTop = false,
  className = '',
}: PaginationProps) {
  const resolvedPage = page ?? currentPage ?? 1;
  const resolvedTotal = total ?? totalItems ?? 0;
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(resolvedTotal / safeSize));
  const safePage = Math.min(Math.max(1, resolvedPage), totalPages);

  const pageNumbers = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (safePage > 3) pages.push('ellipsis');

    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const showSizeSelector = Boolean(onPageSizeChange && pageSizeOptions && pageSizeOptions.length > 0);
  if (resolvedTotal === 0 || (resolvedTotal <= safeSize && !showSizeSelector)) return null;

  const startItem = (safePage - 1) * safeSize + 1;
  const endItem = Math.min(resolvedTotal, safePage * safeSize);

  const goToPage = (target: number) => {
    const clamped = Math.min(Math.max(1, target), totalPages);
    if (clamped === safePage) return;
    onPageChange(clamped);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border text-xs text-text-secondary ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Hiển thị <span className="font-semibold text-foreground">{startItem}</span>–
          <span className="font-semibold text-foreground">{endItem}</span> trên{' '}
          <span className="font-semibold text-foreground">{resolvedTotal}</span> kết quả
        </span>

        {showSizeSelector && (
          <label className="inline-flex items-center gap-1.5 text-2xs text-text-muted">
            <span>Hiển thị:</span>
            <select
              value={safeSize}
              onChange={(e) => {
                const nextSize = Number(e.target.value);
                if (Number.isFinite(nextSize) && nextSize > 0) {
                  onPageSizeChange?.(nextSize);
                  onPageChange(1);
                }
              }}
              aria-label="Số mục mỗi trang"
              className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer"
            >
              {pageSizeOptions!.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / trang
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center gap-1" aria-label="Phân trang">
          <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={safePage <= 1}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Trang đầu"
            title="Trang đầu"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Trang trước"
            title="Trang trước"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageNumbers.map((p, idx) =>
            p === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-2 text-text-muted">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => goToPage(p)}
                className={`inline-flex items-center justify-center h-8 min-w-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  p === safePage
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-surface text-foreground hover:bg-surface-subtle'
                }`}
                aria-current={p === safePage ? 'page' : undefined}
              >
                {p}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= totalPages}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Trang sau"
            title="Trang sau"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => goToPage(totalPages)}
            disabled={safePage >= totalPages}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Trang cuối"
            title="Trang cuối"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
