import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page?: number;
  currentPage?: number;
  total?: number;
  totalItems?: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): T[] {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function Pagination({
  page,
  currentPage,
  total,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}: PaginationProps) {
  const resolvedPage = page ?? currentPage ?? 1;
  const resolvedTotal = total ?? totalItems ?? 0;
  const totalPages = Math.max(1, Math.ceil(resolvedTotal / pageSize));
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

  if (resolvedTotal <= pageSize) return null;

  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(resolvedTotal, safePage * pageSize);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border text-xs text-text-secondary ${className}`}
    >
      <div>
        Hiển thị <span className="font-semibold text-foreground">{startItem}</span>–
        <span className="font-semibold text-foreground">{endItem}</span> trên{' '}
        <span className="font-semibold text-foreground">{resolvedTotal}</span> kết quả
      </div>

      <nav className="flex items-center gap-1" aria-label="Phân trang">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Trang trước"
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
              onClick={() => onPageChange(p)}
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
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border bg-surface text-foreground hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Trang sau"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
