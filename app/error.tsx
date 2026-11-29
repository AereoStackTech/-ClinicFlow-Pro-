'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useApp } from '@/components/providers';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  useEffect(() => {
    console.error('[MedFlow Error Boundary]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-16">
      <div className="max-w-lg w-full text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <p className="font-mono-tabular text-sm font-semibold text-rose-600 dark:text-rose-400">
          500
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
          {isAr ? 'حدث خطأ غير متوقع في العرض' : 'Something Went Wrong'}
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {isAr
            ? 'نعتذر عن هذا الخلل المؤقت. يمكنك إعادة المحاولة فوراً أو العودة إلى الصفحة الرئيسية.'
            : 'An unexpected error occurred while rendering this view. You can retry immediately or return home.'}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isAr ? 'إعادة المحاولة' : 'Try Again'}</span>
          </button>
          <Link
            href="/"
            prefetch={true}
            className="inline-flex h-11 items-center rounded-lg border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isAr ? 'الصفحة الرئيسية' : 'Home Page'}
          </Link>
        </div>
      </div>
    </div>
  );
}
