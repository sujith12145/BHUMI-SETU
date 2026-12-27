import React from 'react';
import { cn } from '../../lib/utils';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  actions?: React.ReactNode;
  breadcrumbs?: string[];
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  icon: Icon,
  badge,
  actions,
  breadcrumbs,
  className,
}) => {
  return (
    <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-2', className)}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="text-[11px] text-slate-400 font-mono flex items-center space-x-1 mb-1">
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={i}>
              <span>{b}</span>
              {i < breadcrumbs.length - 1 && <span className="text-slate-600">/</span>}
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            {Icon && <Icon className="w-5 h-5 text-indigo-400 shrink-0" />}
            <h2 className="text-lg font-black tracking-tight text-white">{title}</h2>
            {badge && (
              <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        {actions && <div className="flex items-center space-x-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
};
