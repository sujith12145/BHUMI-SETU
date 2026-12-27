import React from 'react';
import { cn } from '../../lib/utils';

export type StatusType =
  | 'ON_TRACK'
  | 'ATTENTION'
  | 'DELAYED'
  | 'CRITICAL'
  | 'ACQUIRED'
  | 'PENDING'
  | 'APPROVED'
  | 'BREACHED'
  | 'IN_PROGRESS'
  | 'COMPLETED';

interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const s = status.toUpperCase();

  let colorClasses = 'bg-slate-800 text-slate-300 border-slate-700';

  if (s === 'ON_TRACK' || s === 'ACQUIRED' || s === 'APPROVED' || s === 'COMPLETED') {
    colorClasses = 'bg-emerald-950 text-emerald-300 border-emerald-800';
  } else if (s === 'ATTENTION' || s === 'IN_PROGRESS' || s === 'PENDING') {
    colorClasses = 'bg-amber-950 text-amber-300 border-amber-800';
  } else if (s === 'CRITICAL' || s === 'DELAYED' || s === 'BREACHED') {
    colorClasses = 'bg-red-950 text-red-300 border-red-800';
  }

  return (
    <span
      className={cn(
        'px-2 py-0.5 rounded text-[10px] font-mono font-bold border uppercase tracking-wider inline-flex items-center gap-1',
        colorClasses,
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current inline-block"></span>
      {status.replace('_', ' ')}
    </span>
  );
};
