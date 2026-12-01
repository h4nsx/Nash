import React, { useState, useRef, useEffect, useId } from 'react';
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
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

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
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === currentVal));
  const selectedOption = options[selectedIndex] || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || options.length === 0) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex);
        return;
      }
      for (let i = highlightedIndex + 1; i < options.length; i++) {
        if (!options[i].disabled) {
          setHighlightedIndex(i);
          break;
        }
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex);
        return;
      }
      for (let i = highlightedIndex - 1; i >= 0; i--) {
        if (!options[i].disabled) {
          setHighlightedIndex(i);
          break;
        }
      }
      return;
    }

    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      const target = options[highlightedIndex] ?? selectedOption;
      if (target && !target.disabled) {
        handleSelect(target.value);
      }
    }
  };

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown} className={`relative ${wrapperClassName}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={props['aria-label']}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => {
            const next = !prev;
            if (next) setHighlightedIndex(selectedIndex);
            return next;
          });
        }}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-border bg-surface py-2 pl-3 pr-2.5 text-left text-xs font-medium text-foreground shadow-2xs transition-all hover:border-border-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
          open ? 'border-primary ring-2 ring-primary/15' : ''
        } ${className}`}
      >
        <span className="truncate">{selectedOption?.label ?? 'Chọn...'}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-text-muted transition-transform duration-150 ${open ? 'rotate-180 text-primary' : ''}`} />
      </button>

      {open && options.length > 0 && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg ring-1 ring-black/5"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === currentVal;
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => !opt.disabled && handleSelect(opt.value)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-primary/10 font-semibold text-primary'
                    : isHighlighted
                    ? 'bg-slate-100 font-medium text-text-main'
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
