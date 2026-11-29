'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, FileQuestion } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';

export default function NotFoundPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-lg w-full text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <FileQuestion className="h-7 w-7" />
          </div>
          <p className="font-mono-tabular text-sm font-semibold text-sky-600 dark:text-sky-400">
            404
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'الصفحة المطلوبة غير موجودة' : 'Page Not Found'}
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isAr
              ? 'تعذّر العثور على المسار الذي طلبته داخل MedFlow ClinicOS. يمكنك العودة إلى الصفحة الرئيسية أو حجز موعد مباشر.'
              : 'We could not find the page you requested in MedFlow ClinicOS. Return to the home page or jump straight to appointment booking.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              prefetch={true}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
            >
              {isAr ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
            </Link>
            <Link
              href="/book"
              prefetch={true}
              className="inline-flex h-11 items-center rounded-lg border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isAr ? 'حجز موعد' : 'Book Appointment'}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
