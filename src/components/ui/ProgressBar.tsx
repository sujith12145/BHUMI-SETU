import React from 'react';
import { cn } from '../../lib/utils';

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  showPct?: boolean;
  color?: 'emerald' | 'amber' | 'red' | 'indigo' | 'purple' | 'sky';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  showPct = true,
  color = 'indigo',
  className,
}) => {
  const bgColors = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    indigo: 'bg-indigo-500',
    purple: 'bg-purple-500',
    sky: 'bg-sky-500',
  };

  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full space-y-1', className)}>
      {(label || showPct) && (
        <div className="flex justify-between text-xs text-slate-300 font-medium">
          {label && <span>{label}</span>}
          {showPct && <span className="font-mono font-bold">{clamped}%</span>}
        </div>
      )}
      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-300', bgColors[color])}
          style={{ width: `${clamped}%` }}
        ></div>
      </div>
    </div>
  );
};
