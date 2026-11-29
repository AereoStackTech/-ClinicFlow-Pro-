'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Check, Clock, SlidersHorizontal } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';
import { DAY_NAMES } from '@/lib/i18n';

const CURRENCIES = ['SAR', 'AED', 'USD', 'EUR', 'EGP', 'KWD'] as const;
const SLOT_DURATIONS = [15, 20, 30, 45, 60] as const;

export default function OnboardingPage() {
  const { locale, user, switchDemoRole, authFetch } = useApp();
  const router = useRouter();
  const isAr = locale === 'ar';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nameAr, setNameAr] = useState('مجمع ميدفلو الطبي التخصصي');
  const [nameEn, setNameEn] = useState('MedFlow Specialty Medical Center');
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>('SAR');
  const [workStartTime, setWorkStartTime] = useState('09:00');
  const [workEndTime, setWorkEndTime] = useState('20:00');
  const [workingDays, setWorkingDays] = useState<string[]>([
    'SUN',
    'MON',
    'TUE',
    'WED',
    'THU',
    'SAT',
  ]);
  const [defaultSlotMinutes, setDefaultSlotMinutes] = useState<number>(30);
  const [defaultFee, setDefaultFee] = useState<number>(250);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/clinic/onboarding')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.clinic) {
          setNameAr(data.clinic.nameAr);
          setNameEn(data.clinic.nameEn);
          if (CURRENCIES.includes(data.clinic.currency)) {
            setCurrency(data.clinic.currency);
          }
          setWorkStartTime(data.clinic.workStartTime);
          setWorkEndTime(data.clinic.workEndTime);
          setWorkingDays(data.clinic.workingDays);
          setDefaultSlotMinutes(data.clinic.defaultSlotMinutes);
          setDefaultFee(data.clinic.defaultFee);
        }
      })
      .catch(() => {});
  }, []);

  const toggleDay = (code: string) => {
    setWorkingDays((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((d) => d !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      // Ensure Clinic Owner session is active in demo mode before saving
      let tokenHeader: Record<string, string> = {};
      if (!user || user.role !== 'CLINIC_OWNER') {
        await switchDemoRole('CLINIC_OWNER');
        const tokenRes = await fetch('/api/auth/session-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'demo', role: 'CLINIC_OWNER' }),
        });
        if (tokenRes.ok) {
          const tokenData = await tokenRes.json();
          if (tokenData.token) {
            tokenHeader = { Authorization: `Bearer ${tokenData.token}` };
          }
        }
      }

      const res = await authFetch('/api/clinic/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...tokenHeader,
        },
        body: JSON.stringify({
          nameAr,
          nameEn,
          currency,
          workStartTime,
          workEndTime,
          workingDays,
          defaultSlotMinutes,
          defaultFee: Number(defaultFee),
        }),
      });

      if (!res.ok) {
        setErrorMsg(
          isAr
            ? 'تعذّر حفظ إعدادات العيادة. يرجى مراجعة المدخلات.'
            : 'Could not save clinic settings. Please verify your inputs.'
        );
        return;
      }

      router.push('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    {
      num: 1 as const,
      titleAr: 'هوية العيادة والعملة',
      titleEn: 'Clinic Identity & Currency',
      icon: Building2,
    },
    {
      num: 2 as const,
      titleAr: 'أيام وساعات الدوام',
      titleEn: 'Working Days & Hours',
      icon: Clock,
    },
    {
      num: 3 as const,
      titleAr: 'مدة الكشفية والرسوم',
      titleEn: 'Consultation Slot & Fee',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-12 lg:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              {isAr ? 'معالج إعداد العيادة السريع' : 'Clinic Workspace Onboarding'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {isAr
                ? 'أكمل 3 خطوات منظمة لتهيئة جدول العيادة، العملة، ومدة الكشفية الافتراضية.'
                : 'Complete 3 structured steps to configure your clinic currency, operating hours, and consultation defaults.'}
            </p>
          </div>

          {/* 3-Step Indicator */}
          <ol className="mt-8 grid grid-cols-3 gap-3">
            {steps.map((s) => {
              const Icon = s.icon;
              const active = step === s.num;
              const done = step > s.num;
              return (
                <li
                  key={s.num}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    active
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : done
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : active
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : <Icon className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {isAr ? s.titleAr : s.titleEn}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="clinic-name-ar"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {isAr ? 'اسم العيادة (بالعربية)' : 'Clinic Name (Arabic)'}
                  </label>
                  <input
                    id="clinic-name-ar"
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="clinic-name-en"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {isAr ? 'اسم العيادة (بالإنجليزية)' : 'Clinic Name (English)'}
                  </label>
                  <input
                    id="clinic-name-en"
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {isAr ? 'العملة الافتراضية للفواتير والكشفية' : 'Default Billing Currency'}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {CURRENCIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCurrency(c)}
                        className={`font-mono-tabular h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          currency === c
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                    {isAr ? 'أيام العمل الأسبوعية للعيادة' : 'Weekly Operating Days'}
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {DAY_NAMES.map((day) => {
                      const active = workingDays.includes(day.code);
                      return (
                        <button
                          key={day.code}
                          type="button"
                          onClick={() => toggleDay(day.code)}
                          className={`h-11 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-sky-500 bg-sky-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isAr ? day.ar : day.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="work-start"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {isAr ? 'بداية الدوام اليومي' : 'Opening Time'}
                    </label>
                    <input
                      id="work-start"
                      type="time"
                      value={workStartTime}
                      onChange={(e) => setWorkStartTime(e.target.value)}
                      className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="work-end"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {isAr ? 'نهاية الدوام اليومي' : 'Closing Time'}
                    </label>
                    <input
                      id="work-end"
                      type="time"
                      value={workEndTime}
                      onChange={(e) => setWorkEndTime(e.target.value)}
                      className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                    {isAr ? 'مدة الكشفية الافتراضية (بالدقائق)' : 'Default Consultation Duration (minutes)'}
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {SLOT_DURATIONS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDefaultSlotMinutes(mins)}
                        className={`font-mono-tabular h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          defaultSlotMinutes === mins
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="default-fee"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {isAr
                      ? `رسوم الكشفية الافتراضية (${currency})`
                      : `Default Consultation Fee (${currency})`}
                  </label>
                  <input
                    id="default-fee"
                    type="number"
                    min={0}
                    max={5000}
                    value={defaultFee}
                    onChange={(e) => setDefaultFee(Number(e.target.value))}
                    className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {isAr ? 'ملخص الإعدادات قبل الحفظ:' : 'Workspace Configuration Summary:'}
                  </p>
                  <p>
                    {isAr ? nameAr : nameEn} · {currency}
                  </p>
                  <p className="font-mono-tabular">
                    {workStartTime} — {workEndTime} · {defaultSlotMinutes} min · {defaultFee} {currency}
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
              >
                {errorMsg}
              </p>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                className="h-11 rounded-xl border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                {isAr ? 'السابق' : 'Back'}
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
                  className="h-11 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
                >
                  {isAr ? 'الخطوة التالية' : 'Next Step'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleFinish}
                  className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? isAr
                      ? 'جارٍ الحفظ...'
                      : 'Saving...'
                    : isAr
                      ? 'حفظ والانتقال إلى لوحة التحكم'
                      : 'Save & Launch Dashboard'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
