import React from 'react';
import { cn } from '../../lib/utils';
import { RiskBand } from '../../types';

interface RiskBadgeProps {
  risk: RiskBand | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  score?: number;
  className?: string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ risk, score, className }) => {
  const r = risk.toUpperCase();

  let styles = 'bg-slate-800 text-slate-300 border-slate-700';

  if (r === 'LOW') {
    styles = 'bg-emerald-950 text-emerald-300 border-emerald-800';
  } else if (r === 'MEDIUM') {
    styles = 'bg-amber-950 text-amber-300 border-amber-800';
  } else if (r === 'HIGH') {
    styles = 'bg-red-950 text-red-300 border-red-800';
  } else if (r === 'CRITICAL') {
    styles = 'bg-red-900 text-white border-red-700 font-black animate-pulse';
  }

  return (
    <span
      className={cn(
        'px-2 py-0.5 rounded text-[10px] font-mono font-bold border uppercase tracking-wider inline-flex items-center gap-1',
        styles,
        className
      )}
    >
      <span>{r} RISK</span>
      {score !== undefined && <span className="opacity-80">({score}/100)</span>}
    </span>
  );
};
