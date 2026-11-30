import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  children: React.ReactNode;
  wrapperClassName?: string;
}

interface ParsedOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export function SelectField({
  children,
  className = '',
  wrapperClassName = '',
  value,
  defaultValue,
  onChange,
  disabled,
  ...props
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const options: ParsedOption[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement<{ value?: string | number; children?: React.ReactNode; disabled?: boolean }>(child) && child.type === 'option') {
      options.push({
        value: child.props.value !== undefined ? String(child.props.value) : String(child.props.children ?? ''),
        label: child.props.children,
        disabled: child.props.disabled,
      });
    }
  });

  const currentVal = value !== undefined ? String(value) : defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? '';
  const selectedOption = options.find((o) => o.value === currentVal) || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (optValue: string) => {
    setOpen(false);
    if (onChange) {
      const syntheticEvent = {
        target: { value: optValue, name: props.name || '' },
        currentTarget: { value: optValue, name: props.name || '' },
      } as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${wrapperClassName}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-border bg-surface py-2 pl-3 pr-2.5 text-left text-xs font-medium text-foreground shadow-2xs transition-all hover:border-border-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
          open ? 'border-primary ring-2 ring-primary/15' : ''
        } ${className}`}
      >
        <span className="truncate">{selectedOption?.label ?? 'Chọn...'}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-text-muted transition-transform duration-150 ${open ? 'rotate-180 text-primary' : ''}`} />
      </button>

      {open && options.length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg ring-1 ring-black/5">
          {options.map((opt) => {
            const isSelected = opt.value === currentVal;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={opt.disabled}
                onClick={() => !opt.disabled && handleSelect(opt.value)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-primary/10 font-semibold text-primary'
                    : 'font-medium text-text-main hover:bg-slate-100/80'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
