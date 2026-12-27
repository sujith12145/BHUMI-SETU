import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbProps {
  items: string[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono py-1">
      <Home className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className={i === items.length - 1 ? 'text-slate-200 font-bold' : 'hover:text-slate-300'}>
            {item}
          </span>
        </React.Fragment>
      ))}
    </nav>
  );
};
