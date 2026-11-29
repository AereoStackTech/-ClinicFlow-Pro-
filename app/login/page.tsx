'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ClipboardList,
  Info,
  KeyRound,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';
import { ROLE_META } from '@/lib/i18n';
import type { UserRole } from '@/lib/types';

const ROLE_ICONS: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  CLINIC_OWNER: Building2,
  DOCTOR: Stethoscope,
  RECEPTIONIST: ClipboardList,
  PATIENT: UserRound,
};

export default function LoginPage() {
  const { locale, loginWithCredentials, switchDemoRole, authLoading } = useApp();
  const router = useRouter();
  const isAr = locale === 'ar';

  const [email, setEmail] = useState('owner@medflow.demo');
  const [password, setPassword] = useState('Demo@2026');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [googleNotice, setGoogleNotice] = useState(false);

  useEffect(() => {
    fetch('/api/auth/session-token')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.googleOAuthConfigured) setGoogleConfigured(true);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await loginWithCredentials(email, password);
    if (!res.ok) {
      setErrorMsg(
        isAr
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يمكنك استخدام مبدّل الأدوار التجريبي أدناه.'
          : 'Invalid email or password. You can use the instant 4-Role Demo Switcher.'
      );
      return;
    }
    router.push(ROLE_META[res.user.role].defaultPath);
  };

  const handleDemoSwitch = async (role: UserRole) => {
    setErrorMsg(null);
    const loggedUser = await switchDemoRole(role);
    if (loggedUser) {
      router.push(ROLE_META[loggedUser.role].defaultPath);
    }
  };

  const handleGoogleLogin = () => {
    if (googleConfigured) {
      signIn('google', { callbackUrl: '/dashboard' });
    } else {
      setGoogleNotice(true);
    }
  };

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Portfolio Demo Notice */}
          <div className="mb-8 rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/40 px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-sky-950 dark:text-sky-100">
            <Info className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              {isAr
                ? 'نموذج عرض تقني مستقل من تطوير AereoStack: يمكنك اختبار جميع الصلاحيات الأربعة فوراً بنقرة واحدة عبر مبدّل الأدوار دون الحاجة لإنشاء حساب أو ربط قاعدة بيانات.'
                : 'Independent Portfolio Demo by AereoStack: Evaluate all four RBAC roles immediately with one click using the demo switcher—no signup or database setup required.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Instant 4-Role RBAC Demo Switcher */}
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {isAr ? 'معاينة فورية للصلاحيات' : 'Instant Role Evaluation'}
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {isAr ? 'مبدّل الدخول التجريبي للأدوار الأربعة' : '4-Role RBAC Demo Switcher'}
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isAr
                    ? 'اختر أي دور للدخول الفوري ومعاينة الصلاحيات والواجهات المخصصة له داخل MedFlow ClinicOS.'
                    : 'Click any role below to sign in instantaneously and inspect its tailored permissions and workspace.'}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {(['CLINIC_OWNER', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'] as UserRole[]).map(
                    (role) => {
                      const meta = ROLE_META[role];
                      const Icon = ROLE_ICONS[role];
                      return (
                        <button
                          key={role}
                          type="button"
                          disabled={authLoading}
                          onClick={() => handleDemoSwitch(role)}
                          className="group text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/70 p-4 hover:border-sky-500 dark:hover:border-sky-400 hover:bg-sky-50/40 dark:hover:bg-sky-950/30 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100/80 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <ArrowIcon
                              className="h-4 w-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                            {isAr ? meta.labelAr : meta.labelEn}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {isAr ? meta.descAr : meta.descEn}
                          </p>
                          <p className="mt-2.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                            {meta.email}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {isAr
                    ? 'كلمة المرور التجريبية الموحدة:'
                    : 'Shared demo password:'}{' '}
                  <code className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
                    Demo@2026
                  </code>
                </span>
                <Link
                  href="/onboarding"
                  prefetch={true}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                >
                  {isAr ? 'معالج إعداد العيادة ←' : 'Clinic Onboarding Wizard →'}
                </Link>
              </div>
            </section>

            {/* Standard Credentials + Google OAuth Card */}
            <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <KeyRound className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <h2 className="text-xl font-bold">
                    {isAr ? 'تسجيل الدخول بالبريد الإلكتروني' : 'Sign in with Email'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {isAr ? 'كلمة المرور' : 'Password'}
                      </label>
                      <Link
                        href="/reset-password"
                        prefetch={true}
                        className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
                      >
                        {isAr ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                      </Link>
                    </div>
                    <input
                      id="login-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="h-11 w-full rounded-xl bg-sky-600 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {authLoading
                      ? isAr
                        ? 'جارٍ التحقق...'
                        : 'Signing in...'
                      : isAr
                        ? 'تسجيل الدخول'
                        : 'Sign In'}
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span>{isAr ? 'أو' : 'or'}</span>
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {isAr ? 'المتابعة عبر Google OAuth' : 'Continue with Google OAuth'}
                </button>

                {googleNotice && (
                  <p className="mt-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                    {isAr
                      ? 'لتفعيل تسجيل الدخول عبر Google في بيئة الإنتاج، أضف GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET في ملف البيئة. في وضع العرض التجريبي يمكنك استخدام مبدّل الأدوار الأربعة فوراً.'
                      : 'Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment to enable live Google OAuth. Use the 4-Role Demo Switcher for instant preview.'}
                  </p>
                )}
              </div>

              <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
                {isAr ? 'ليس لديك حساب عيادة بعد؟ ' : 'New to MedFlow ClinicOS? '}
                <Link
                  href="/register"
                  prefetch={true}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                >
                  {isAr ? 'إنشاء حساب جديد' : 'Create an account'}
                </Link>
              </p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
