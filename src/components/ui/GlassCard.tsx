import React from 'react';
import { X } from 'lucide-react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', onClick, style }) => (
  <div
    onClick={onClick}
    style={style}
    className={`glass-card rounded-2xl p-4 sm:p-5 ${onClick ? 'cursor-pointer hover:translate-y-[-1px]' : ''} ${className}`}
  >
    {children}
  </div>
);

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  badge?: string;
  sectionNumber?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  right,
  badge,
  sectionNumber,
}) => (
  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div className="glass-subtle rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-primary flex items-baseline gap-2">
          {sectionNumber && (
            <span className="font-mono-clock text-sm sm:text-base font-medium text-muted">
              {sectionNumber} <span className="opacity-45">/</span>
            </span>
          )}
          <span>{title}</span>
        </h1>
        {badge && (
          <span
            className="tabular-nums rounded-full border border-slate-400/20 px-2.5 py-0.5 text-[11px] font-medium"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {badge}
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-xs sm:text-sm text-secondary">{subtitle}</p>}
    </div>
    {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
  </div>
);

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-400/25 px-4 py-8 text-center">
    {icon && <div className="mb-2 text-muted opacity-80">{icon}</div>}
    <p className="text-sm font-medium text-primary">{title}</p>
    {description && <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`glass-strong w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6 section-enter`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-400/15 pb-3">
          <h3 className="font-display text-base sm:text-lg font-semibold text-primary">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-primary"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
