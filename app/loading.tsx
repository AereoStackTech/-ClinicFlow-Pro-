import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="h-8 w-44 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-8 w-32 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-12 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-5 w-full rounded bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
            <div className="h-5 w-2/3 rounded bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
          </div>
          <div className="lg:col-span-5 h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="mt-4 h-7 w-20 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
