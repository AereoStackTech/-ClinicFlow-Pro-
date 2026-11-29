'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Mail } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';

export default function ResetPasswordPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {isAr ? 'تم استلام طلب الاستعادة (وضع العرض)' : 'Reset Request Received (Demo)'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isAr
                  ? `في النسخة الإنتاجية المرتبطة بخدمة البريد، سيصل رابط إعادة التعيين إلى ${email}. يمكنك الآن الدخول مباشرة عبر مبدّل الأدوار التجريبي.`
                  : `In production, a reset link would be dispatched to ${email}. For immediate preview, use the 4-Role Demo Switcher on the sign-in screen.`}
              </p>
              <Link
                href="/login"
                prefetch={true}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
              >
                {isAr ? 'العودة لتسجيل الدخول' : 'Return to Sign In'}
              </Link>
            </div>
          ) : (
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                <Mail className="h-5 w-5" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-slate-50">
                {isAr ? 'إعادة تعيين كلمة المرور' : 'Reset Your Password'}
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {isAr
                  ? 'أدخل بريدك الإلكتروني المسجل لاستلام تعليمات إعادة تعيين كلمة المرور.'
                  : 'Enter your registered email address to receive password recovery instructions.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@medflow.demo"
                    className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-sky-600 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
                >
                  {isAr ? 'إرسال رابط الاستعادة' : 'Send Recovery Link'}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-500">
                <Link
                  href="/login"
                  prefetch={true}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                >
                  {isAr ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}
                </Link>
              </p>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
