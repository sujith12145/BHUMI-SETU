import React from 'react';
import { AlertTriangle, Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AlertCardProps {
  title: string;
  description: string;
  severity?: 'CRITICAL' | 'WARNING' | 'INFO';
  action?: React.ReactNode;
  className?: string;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  title,
  description,
  severity = 'WARNING',
  action,
  className,
}) => {
  const styles = {
    CRITICAL: 'bg-red-950/40 border-red-800 text-red-200',
    WARNING: 'bg-amber-950/40 border-amber-800 text-amber-200',
    INFO: 'bg-indigo-950/40 border-indigo-800 text-indigo-200',
  };

  return (
    <div className={cn('p-4 rounded-xl border space-y-2 text-xs', styles[severity], className)}>
      <div className="flex items-center justify-between font-bold">
        <span className="flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-current" />
          {title}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed opacity-90">{description}</p>
      {action && <div className="pt-1 flex justify-end">{action}</div>}
    </div>
  );
};

interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className,
}) => {
  return (
    <div className={cn('relative w-full', className)}>
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
