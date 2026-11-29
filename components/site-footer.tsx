'use client';

import React from 'react';
import Link from 'next/link';
import { Stethoscope } from 'lucide-react';
import { useApp } from './providers';
import { getCopy } from '@/lib/i18n';

export function SiteFooter() {
  const { locale } = useApp();
  const t = getCopy(locale);

  return (
    <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D19]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              prefetch={true}
              className="inline-flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>MedFlow ClinicOS</span>
            </Link>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                {t.footer.disclaimerTitle}
              </p>
              <p>{t.footer.disclaimerBody}</p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.productCol}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/book" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.book}
                </Link>
              </li>
              <li>
                <Link href="/pricing" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.pricing}
                </Link>
              </li>
              <li>
                <Link href="/onboarding" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.onboarding}
                </Link>
              </li>
              <li>
                <Link href="/login" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.login}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.resourcesCol}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/blog" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.blog}
                </Link>
              </li>
              <li>
                <Link href="/changelog" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.changelog}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/patient" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.patient}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.legalCol}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/privacy" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.terms}
                </Link>
              </li>
              <li>
                <Link href="/refund" prefetch={true} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.footer.links.refund}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>{t.footer.rights}</p>
          <p>Next.js 15 · TypeScript · Prisma · Supabase PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
