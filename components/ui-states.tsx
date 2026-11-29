'use client';

import React from 'react';
import {
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Inbox,
  Smile,
  Sparkles,
  Stethoscope,
} from 'lucide-react';

export function SpecialtyIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'HeartPulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Baby':
      return <Baby className={className} aria-hidden="true" />;
    case 'Bone':
      return <Bone className={className} aria-hidden="true" />;
    case 'Smile':
      return <Smile className={className} aria-hidden="true" />;
    case 'Brain':
      return <Brain className={className} aria-hidden="true" />;
    default:
      return <Stethoscope className={className} aria-hidden="true" />;
  }
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
        <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-8 w-28 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-4 w-40 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
            <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse hidden sm:block" />
            <div className="h-6 w-20 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
        >
          <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-7 w-28 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-3 w-36 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
