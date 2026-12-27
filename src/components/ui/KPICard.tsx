import React from 'react';
import { cn } from '../../lib/utils';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  accentColor?: 'indigo' | 'emerald' | 'sky' | 'purple' | 'amber' | 'red';
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive = true,
  accentColor = 'indigo',
  className,
}) => {
  const iconColors = {
    indigo: 'text-indigo-400',
    emerald: 'text-emerald-400',
    sky: 'text-sky-400',
    purple: 'text-purple-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
  };

  return (
    <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md hover:border-slate-700 transition-all', className)}>
      <div className="flex items-center justify-between text-slate-400 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider">{title}</span>
        {Icon && <Icon className={cn('w-4 h-4', iconColors[accentColor])} />}
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-2xl font-black text-white">{value}</span>
        {trend && (
          <span className={cn('text-xs font-bold', trendPositive ? 'text-emerald-400' : 'text-red-400')}>
            {trend}
          </span>
        )}
      </div>
      {subtitle && <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">{subtitle}</div>}
    </div>
  );
};
