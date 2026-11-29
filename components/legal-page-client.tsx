'use client';

import React from 'react';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { useApp } from './providers';

interface LegalSection {
  headingAr: string;
  headingEn: string;
  bodyAr: string;
  bodyEn: string;
}

export function LegalPageClient({
  titleAr,
  titleEn,
  updatedAt,
  sections,
}: {
  titleAr: string;
  titleEn: string;
  updatedAt: string;
  sections: LegalSection[];
}) {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            {isAr ? `آخر تحديث: ${updatedAt}` : `Last updated: ${updatedAt}`}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {isAr ? titleAr : titleEn}
          </h1>

          <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            {sections.map((section) => (
              <section key={section.headingEn} className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? section.headingAr : section.headingEn}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {isAr ? section.bodyAr : section.bodyEn}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
