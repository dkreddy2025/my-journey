import React from 'react';

interface ProgressBarProps {
  value: number; // 0 - 100
  color?: string;
  height?: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'var(--accent)',
  height = 'h-1.5',
  className = '',
}) => {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`w-full overflow-hidden rounded-full bg-slate-500/20 ${height} ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
};
