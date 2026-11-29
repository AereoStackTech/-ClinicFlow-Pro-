'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Languages, Menu, Moon, Stethoscope, Sun, X } from 'lucide-react';
import { useApp } from './providers';
import { getCopy } from '@/lib/i18n';

export function SiteHeader() {
  const { locale, toggleLocale, theme, toggleTheme, user } = useApp();
  const pathname = usePathname();
  const t = getCopy(locale);
  const [mobileOpen, setMobileOpen] = useState(false);

  const portalHref =
    user?.role === 'PATIENT'
      ? '/patient'
      : user
        ? '/dashboard'
        : '/login';

  const portalLabel =
    user?.role === 'PATIENT'
      ? t.nav.patientPortal
      : user
        ? t.nav.dashboard
        : t.nav.login;

  const navLinks = [
    { href: '/book', label: t.nav.specialties },
    { href: '/pricing', label: t.nav.pricing },
    { href: '/blog', label: t.nav.blog },
    { href: '/changelog', label: t.nav.changelog },
    { href: portalHref, label: portalLabel },
  ];

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          prefetch={true}
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white shrink-0">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>MedFlow ClinicOS</span>
        </Link>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav
          aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navLinks.map((item) => {
            const isActive =
              item.href !== '/' && pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                prefetch={true}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-sky-600 dark:hover:text-sky-400 ${
                  isActive
                    ? 'text-sky-600 dark:text-sky-400 underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Compact Locale/Theme Switches + Single Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Enable dark mode' : 'Enable light mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/book"
            prefetch={true}
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.bookNow}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-4 shadow-sm">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2">
              <Link
                href="/book"
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700"
              >
                {t.nav.bookNow}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
