import React from 'react';

export const formatVndDigits = (raw: string | number | null | undefined) => {
  if (raw === null || raw === undefined) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
};

export const formatVndShorthand = (raw: string | number | null | undefined, unit = 'đồng') => {
  if (raw === null || raw === undefined) return '';
  const num = Number(String(raw).replace(/\D/g, ''));
  if (!num) return '';
  if (num >= 1_000_000_000) {
    const val = (num / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${val} tỷ ${unit}`;
  }
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${val} triệu ${unit}`;
  }
  if (num >= 1_000) {
    const val = (num / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    return `${val} nghìn ${unit}`;
  }
  return `${num.toLocaleString('vi-VN')} ${unit}`;
};

export interface CurrencyInputProps {
  id?: string;
  label?: React.ReactNode;
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  suffix?: string;
  wordUnit?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CurrencyInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'VD: 10.000.000',
  suffix = '₫',
  wordUnit = 'đồng',
  required = false,
  disabled = false,
  className = '',
}: CurrencyInputProps) {
  const formatted = formatVndDigits(value);
  const shorthand = formatVndShorthand(value, wordUnit);

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-foreground">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          required={required}
          disabled={disabled}
          value={formatted}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-surface py-2 pl-3 pr-14 text-xs font-semibold text-foreground font-mono focus:border-primary focus:outline-hidden focus:ring-1 focus:ring-primary disabled:opacity-60"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-2xs font-bold text-text-muted">
          {suffix}
        </span>
      </div>
      {shorthand && (
        <div className="text-3xs font-semibold text-primary">
          ≈ {shorthand}
        </div>
      )}
    </div>
  );
}
