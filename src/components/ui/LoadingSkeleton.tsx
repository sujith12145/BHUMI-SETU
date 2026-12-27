import React from 'react';
import { cn } from '../../lib/utils';

export interface LoadingSkeletonProps {
  className?: string;
  rows?: number;
  variant?: 'rows' | 'card' | 'table' | 'map' | 'chart' | 'form';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className,
  rows = 3,
  variant = 'rows',
}) => {
  if (variant === 'card') {
    return (
      <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 animate-pulse', className)}>
        <div className="flex items-center justify-between">
          <div className="h-4 bg-slate-800 rounded w-1/3"></div>
          <div className="h-6 w-16 bg-slate-800 rounded-full"></div>
        </div>
        <div className="h-8 bg-slate-800 rounded w-2/3"></div>
        <div className="space-y-2 pt-2">
          <div className="h-3 bg-slate-800/80 rounded w-full"></div>
          <div className="h-3 bg-slate-800/80 rounded w-4/5"></div>
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={cn('bg-slate-900 border border-slate-800 rounded-xl overflow-hidden animate-pulse', className)}>
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between">
          <div className="h-4 bg-slate-800 rounded w-1/4"></div>
          <div className="h-4 bg-slate-800 rounded w-1/6"></div>
        </div>
        <div className="p-4 space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-2 border-b border-slate-800/50 last:border-0">
              <div className="h-4 bg-slate-800/80 rounded w-1/5"></div>
              <div className="h-4 bg-slate-800/80 rounded w-1/4"></div>
              <div className="h-4 bg-slate-800/80 rounded w-1/6"></div>
              <div className="h-6 bg-slate-800/80 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'map') {
    return (
      <div className={cn('bg-slate-900 border border-slate-800 rounded-xl h-96 relative overflow-hidden animate-pulse flex items-center justify-center', className)}>
        <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-indigo-900/60 border border-indigo-700/50 flex items-center justify-center mx-auto text-indigo-400">
              <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="h-4 bg-slate-800 rounded w-48 mx-auto"></div>
            <div className="h-3 bg-slate-800/60 rounded w-32 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 animate-pulse', className)}>
        <div className="flex justify-between items-center">
          <div className="h-4 bg-slate-800 rounded w-1/3"></div>
          <div className="h-3 bg-slate-800/80 rounded w-20"></div>
        </div>
        <div className="h-48 bg-slate-950/80 rounded-lg p-4 flex items-end justify-between gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-800/80 rounded-t w-full"
              style={{ height: `${20 + (i * 11) % 70}%` }}
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'form') {
    return (
      <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 animate-pulse', className)}>
        <div className="h-5 bg-slate-800 rounded w-1/3 mb-4"></div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 bg-slate-800/80 rounded w-1/4"></div>
            <div className="h-10 bg-slate-950 rounded-lg border border-slate-800 w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-3 animate-pulse', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 bg-slate-800/80 rounded-xl w-full"></div>
      ))}
    </div>
  );
};
