'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, UserRound } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';

export default function RegisterPage() {
  const { locale, registerAccount, authLoading } = useApp();
  const router = useRouter();
  const isAr = locale === 'ar';

  const [role, setRole] = useState<'CLINIC_OWNER' | 'PATIENT'>('CLINIC_OWNER');
  const [nameAr, setNameAr] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+9665');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const res = await registerAccount({
      email,
      password,
      nameAr,
      nameEn: nameAr,
      phone,
      role,
    });

    if (!res.ok) {
      setErrorMsg(
        res.error === 'EMAIL_EXISTS'
          ? isAr
            ? 'هذا البريد الإلكتروني مسجل مسبقاً.'
            : 'An account with this email already exists.'
          : isAr
            ? 'يرجى التأكد من صحة جميع الحقول وكلمة مرور من 8 أحرف على الأقل.'
            : 'Please verify all fields and use a password of at least 8 characters.'
      );
      return;
    }

    router.push(role === 'CLINIC_OWNER' ? '/onboarding' : '/patient');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-12 lg:py-16">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
              {isAr ? 'إنشاء حساب جديد' : 'Create a MedFlow Account'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {isAr
                ? 'اختر نوع الحساب للانتقال إلى معالج إعداد العيادة أو بوابة المريض.'
                : 'Select your account type to launch clinic onboarding or the patient portal.'}
            </p>

            {/* Account Type Selector */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('CLINIC_OWNER')}
                className={`rounded-xl border p-3.5 text-start transition-colors cursor-pointer ${
                  role === 'CLINIC_OWNER'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Building2 className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold">
                  {isAr ? 'مالك عيادة' : 'Clinic Owner'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? 'إعداد عيادة ولوحة تحكم' : 'Clinic setup & ERP'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole('PATIENT')}
                className={`rounded-xl border p-3.5 text-start transition-colors cursor-pointer ${
                  role === 'PATIENT'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <UserRound className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold">
                  {isAr ? 'مريض' : 'Patient'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? 'إدارة المواعيد والوصفات' : 'Bookings & PDF Rx'}
                </p>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isAr ? 'الاسم الكامل (افتراضي للعرض)' : 'Full Name (Demo Name)'}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder={isAr ? 'مثال: د. عبدالله السعيد' : 'e.g. Dr. Abdullah Al-Saeed'}
                  className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clinic.demo@example.com"
                  className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isAr ? 'رقم الجوال' : 'Phone Number'}
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  minLength={7}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isAr ? 'كلمة المرور (8 أحرف على الأقل)' : 'Password (min 8 characters)'}
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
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
                    ? 'جارٍ الإنشاء...'
                    : 'Creating Account...'
                  : role === 'CLINIC_OWNER'
                    ? isAr
                      ? 'متابعة إلى إعداد العيادة'
                      : 'Continue to Clinic Setup'
                    : isAr
                      ? 'إنشاء حساب المريض'
                      : 'Create Patient Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
              {isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
              <Link
                href="/login"
                prefetch={true}
                className="font-semibold text-sky-700 dark:text-sky-400 hover:underline"
              >
                {isAr ? 'تسجيل الدخول أو التجربة الفورية' : 'Sign in or use 4-Role Demo'}
              </Link>
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
