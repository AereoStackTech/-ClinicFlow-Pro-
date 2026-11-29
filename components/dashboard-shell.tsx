'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarCheck,
  CalendarPlus,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldAlert,
  SlidersHorizontal,
  Stethoscope,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useApp } from './providers';
import { ROLE_META } from '@/lib/i18n';
import type { UserRole } from '@/lib/types';

export function DashboardShell({
  breadcrumbAr,
  breadcrumbEn,
  action,
  children,
}: {
  breadcrumbAr: string;
  breadcrumbEn: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const {
    locale,
    toggleLocale,
    theme,
    toggleTheme,
    user,
    authReady,
    switchDemoRole,
    logout,
  } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const isAr = locale === 'ar';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isStaff =
    user?.role === 'CLINIC_OWNER' ||
    user?.role === 'DOCTOR' ||
    user?.role === 'RECEPTIONIST';

  const navItems = [
    {
      href: '/dashboard',
      labelAr: 'لوحة المؤشرات',
      labelEn: 'Overview & KPIs',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: '/dashboard/appointments',
      labelAr: 'إدارة المواعيد',
      labelEn: 'Appointments',
      icon: CalendarCheck,
    },
    {
      href: '/dashboard/doctors',
      labelAr: 'الأطباء والدوام',
      labelEn: 'Doctors & Rosters',
      icon: Users,
    },
    {
      href: '/onboarding',
      labelAr: 'إعداد العيادة',
      labelEn: 'Clinic Setup',
      icon: SlidersHorizontal,
    },
    {
      href: '/book',
      labelAr: 'الحجز العام',
      labelEn: 'Public Booking',
      icon: CalendarPlus,
    },
  ];

  const handleRoleSwitch = async (role: UserRole) => {
    const nextUser = await switchDemoRole(role);
    if (nextUser) {
      if (role === 'PATIENT') {
        router.push('/patient');
      } else {
        router.refresh();
      }
    }
  };

  if (authReady && !isStaff) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-12">
        <div className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr
              ? 'مساحة مخصصة لطاقم وإدارة العيادة'
              : 'Clinic Staff Workspace Required'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isAr
              ? 'اختر أحد الأدوار الإدارية أو الطبية أدناه للمعاينة الفورية للوحة التحكم دون إنشاء حساب.'
              : 'Pick any staff role below for instant 1-click access to the clinic dashboard.'}
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['CLINIC_OWNER', 'DOCTOR', 'RECEPTIONIST'] as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSwitch(role)}
                className="h-11 rounded-xl bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
              >
                {isAr ? ROLE_META[role].labelAr : ROLE_META[role].labelEn}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-4 text-xs text-slate-500">
            <Link href="/patient" prefetch={true} className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
              {isAr ? 'بوابة المريض' : 'Patient Portal'}
            </Link>
            <span>·</span>
            <Link href="/" prefetch={true} className="hover:underline">
              {isAr ? 'الصفحة الرئيسية' : 'Home Page'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526]">
        <div className="h-16 flex items-center px-5 border-b border-slate-200 dark:border-slate-800">
          <Link
            href="/"
            prefetch={true}
            className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>MedFlow ClinicOS</span>
          </Link>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`flex h-10 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick RBAC Demo Switcher inside Sidebar */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isAr ? 'تبديل الدور التجريبي (RBAC)' : 'Switch Demo Role (RBAC)'}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(['CLINIC_OWNER', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'] as UserRole[]).map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={`h-8 rounded-lg px-2 text-[11px] font-semibold transition-colors truncate cursor-pointer ${
                    user?.role === r
                      ? 'bg-sky-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isAr ? ROLE_META[r].labelAr : ROLE_META[r].labelEn}
                </button>
              )
            )}
          </div>

          {user && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {isAr ? user.nameAr : user.nameEn}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isAr ? ROLE_META[user.role].labelAr : ROLE_META[user.role].labelEn}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push('/login');
                }}
                aria-label={isAr ? 'تسجيل الخروج' : 'Sign Out'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 bg-white dark:bg-[#0D1526] h-full border-e border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                MedFlow ClinicOS
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => setSidebarOpen(false)}
                    className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{isAr ? item.labelAr : item.labelEn}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-slate-950/50"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 hidden sm:inline">
                {isAr ? 'لوحة العيادة' : 'Clinic ERP'}
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {isAr ? breadcrumbAr : breadcrumbEn}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {action}
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
