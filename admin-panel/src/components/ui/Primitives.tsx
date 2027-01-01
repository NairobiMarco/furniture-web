import React from 'react';
import { X } from 'lucide-react';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4DFD6]">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold text-[#1F1E1C] tracking-[-0.01em]" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#59554F] max-w-2xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>
      )}
    </div>
  );
}

export function Panel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white border border-[#E4DFD6] ${className}`}>
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  }[size];
  const variants = {
    primary: 'bg-[#5C402C] text-white hover:bg-[#473121]',
    secondary: 'bg-white text-[#1F1E1C] border border-[#D0C8BC] hover:bg-[#FAF9F6]',
    ghost: 'text-[#59554F] hover:text-[#1F1E1C] hover:bg-[#F2ECE5]/60',
    danger: 'bg-[#991B1B] text-white hover:bg-[#7F1D1D]',
  }[variant];

  return (
    <button type={type} className={`${base} ${sizes} ${variants} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function StatusText({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'nominal' | 'warning' | 'danger' | 'neutral' | 'accent';
}) {
  const color = {
    nominal: 'text-[#166534]',
    warning: 'text-[#92400E]',
    danger: 'text-[#991B1B]',
    accent: 'text-[#5C402C]',
    neutral: 'text-[#59554F]',
  }[tone];

  return <span className={`text-xs font-medium whitespace-nowrap ${color}`}>{label}</span>;
}

export function statusTone(status: string): 'nominal' | 'warning' | 'danger' | 'neutral' | 'accent' {
  const s = status.toLowerCase();
  if (['active', 'paid', 'delivered', 'approved', 'processed', 'published'].includes(s)) return 'nominal';
  if (['pending', 'processing', 'awaiting pickup', 'in transit', 'out for delivery', 'requested', 'under inspection', 'invited', 'scheduled', 'ready for dispatch', 'shipped', 'order placed', 'payment confirmed'].includes(s)) return 'warning';
  if (['failed', 'cancelled', 'refunded', 'blocked', 'rejected', 'expired', 'suspended', 'delayed', 'flagged', 'return requested', 'out of stock'].includes(s)) return 'danger';
  if (['draft', 'archived', 'disabled', 'hidden'].includes(s)) return 'neutral';
  return 'accent';
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex items-center border border-[#E4DFD6] bg-[#FAF9F6] p-0.5 max-w-full overflow-x-auto">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-[#1F1E1C] border border-[#E4DFD6]'
                : 'text-[#59554F] border border-transparent hover:text-[#1F1E1C]'
            }`}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span className="ml-1.5 text-[#78736B] tabular-nums">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function InputField({
  label,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-[#59554F] mb-1.5">{label}</span>}
      <input
        className="w-full h-10 px-3 bg-white border border-[#D0C8BC] text-sm text-[#1F1E1C] placeholder:text-[#9A948B] focus:border-[#5C402C] focus:outline-none"
        {...props}
      />
    </label>
  );
}

export function SelectField({
  label,
  children,
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-[#59554F] mb-1.5">{label}</span>}
      <select
        className="w-full h-10 px-3 bg-white border border-[#D0C8BC] text-sm text-[#1F1E1C] focus:border-[#5C402C] focus:outline-none"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function TextareaField({
  label,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-[#59554F] mb-1.5">{label}</span>}
      <textarea
        className="w-full p-3 bg-white border border-[#D0C8BC] text-sm text-[#1F1E1C] placeholder:text-[#9A948B] focus:border-[#5C402C] focus:outline-none"
        {...props}
      />
    </label>
  );
}

export function SafeImg({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#EFEBE4] text-[#78736B] text-[11px] font-medium select-none ${className}`}
      >
        {alt.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1E1C]/45">
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-white border border-[#D0C8BC] w-full max-h-[90vh] flex flex-col ${
          wide ? 'max-w-3xl' : 'max-w-xl'
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E4DFD6] shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-[#1F1E1C]">{title}</h2>
            {subtitle && <p className="text-xs text-[#78736B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#78736B] hover:text-[#1F1E1C] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-16 px-6 text-center">
      <p className="text-sm font-medium text-[#1F1E1C]">{title}</p>
      <p className="mt-1 text-xs text-[#78736B] max-w-sm mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
