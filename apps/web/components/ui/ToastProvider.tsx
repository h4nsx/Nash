import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
  title?: string;
}

type ToastListener = (item: ToastItem) => void;
const listeners = new Set<ToastListener>();

function emitToast(variant: ToastVariant, message: string, title?: string) {
  const item: ToastItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    variant,
    message,
    title,
  };
  listeners.forEach((listener) => listener(item));
}

export const toast = {
  success: (message: string, title?: string) => emitToast('success', message, title),
  error: (message: string, title?: string) => emitToast('error', message, title),
  warning: (message: string, title?: string) => emitToast('warning', message, title),
  info: (message: string, title?: string) => emitToast('info', message, title),
};

function getFriendlyValidationMessage(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  const v = el.validity;
  const fieldLabel =
    el.getAttribute('aria-label') ||
    el.getAttribute('placeholder')?.replace(/\s*\*$/, '').trim() ||
    'trường này';

  if (v.valueMissing) {
    return `Vui lòng điền ${fieldLabel}.`;
  }
  if (v.typeMismatch) {
    if (el.type === 'email') return 'Vui lòng nhập địa chỉ email hợp lệ.';
    if (el.type === 'url') return 'Vui lòng nhập đường dẫn URL hợp lệ (bắt đầu bằng http:// hoặc https://).';
    return `Định dạng của ${fieldLabel} chưa hợp lệ.`;
  }
  if (v.tooShort && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    return `${fieldLabel} cần tối thiểu ${el.minLength} ký tự.`;
  }
  if (v.tooLong && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    return `${fieldLabel} vượt quá độ dài tối đa (${el.maxLength} ký tự).`;
  }
  if (v.rangeUnderflow && el instanceof HTMLInputElement) {
    return `Giá trị của ${fieldLabel} phải lớn hơn hoặc bằng ${el.min}.`;
  }
  if (v.rangeOverflow && el instanceof HTMLInputElement) {
    return `Giá trị của ${fieldLabel} phải nhỏ hơn hoặc bằng ${el.max}.`;
  }
  if (v.patternMismatch) {
    return `Định dạng của ${fieldLabel} chưa đúng yêu cầu.`;
  }
  return 'Vui lòng kiểm tra lại thông tin đã nhập.';
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; iconColor: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    container: 'border-emerald-200 bg-surface text-foreground',
    iconColor: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-200 bg-surface text-foreground',
    iconColor: 'text-rose-600',
    Icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200 bg-surface text-foreground',
    iconColor: 'text-amber-600',
    Icon: AlertTriangle,
  },
  info: {
    container: 'border-brand-200 bg-surface text-foreground',
    iconColor: 'text-primary',
    Icon: Info,
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handleAdd: ToastListener = (item) => {
      setToasts((prev) => {
        // Deduplicate identical messages within active toasts
        const filtered = prev.filter((t) => t.message !== item.message);
        return [...filtered.slice(-3), item];
      });
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, 4200);
    };

    listeners.add(handleAdd);
    return () => {
      listeners.delete(handleAdd);
    };
  }, []);

  // Intercept native browser HTML5 validation tooltips ("Please fill out this field.")
  // and display clean Vietnamese NASH toasts + focus highlight instead.
  useEffect(() => {
    let lastInvalidAt = 0;

    const handleInvalid = (e: Event) => {
      const target = e.target;
      if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLTextAreaElement) &&
        !(target instanceof HTMLSelectElement)
      ) {
        return;
      }

      e.preventDefault();

      const now = Date.now();
      // When a form has multiple invalid fields, only toast & focus the first one
      if (now - lastInvalidAt < 120) return;
      lastInvalidAt = now;

      target.focus({ preventScroll: false });
      target.classList.add('ring-2', 'ring-rose-500/40', 'border-rose-500');
      const clearHighlight = () => {
        target.classList.remove('ring-2', 'ring-rose-500/40', 'border-rose-500');
        target.removeEventListener('input', clearHighlight);
        target.removeEventListener('change', clearHighlight);
      };
      target.addEventListener('input', clearHighlight);
      target.addEventListener('change', clearHighlight);

      toast.warning(getFriendlyValidationMessage(target), 'Thiếu thông tin');
    };

    document.addEventListener('invalid', handleInvalid, true);
    return () => {
      document.removeEventListener('invalid', handleInvalid, true);
    };
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 print:hidden"
      >
        {toasts.map((t) => {
          const { container, iconColor, Icon } = VARIANT_STYLES[t.variant];
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ring-1 ring-black/5 backdrop-blur-xs transition-all animate-in fade-in slide-in-from-top-2 ${container}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1 text-xs leading-relaxed">
                {t.title && <div className="font-bold text-foreground mb-0.5">{t.title}</div>}
                <div className="text-text-secondary font-medium">{t.message}</div>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Đóng thông báo"
                className="rounded-md p-0.5 text-text-muted hover:bg-surface-subtle hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
