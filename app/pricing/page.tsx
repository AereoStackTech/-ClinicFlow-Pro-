'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';

interface PricingTier {
  id: string;
  nameAr: string;
  nameEn: string;
  audienceAr: string;
  audienceEn: string;
  monthlySar: number;
  annualSar: number;
  featured?: boolean;
  featuresAr: string[];
  featuresEn: string[];
}

const TIERS: PricingTier[] = [
  {
    id: 'solo',
    nameAr: 'Solo Clinic — عيادة فردية',
    nameEn: 'Solo Clinic',
    audienceAr: 'للأطباء المستقلين والعيادات الخاصة بطبيب واحد إلى طبيبين',
    audienceEn: 'For independent practices with 1–2 physicians',
    monthlySar: 290,
    annualSar: 230,
    featuresAr: [
      'حتى طبيبين و 3 مستخدمي استقبال',
      '500 موعد شهرياً مع قفل الساعات الآلي',
      'تذاكر حجز QR ومشاركة واتساب فورية',
      'بوابة المريض وتحميل الوصفات PDF',
      'تصدير تقارير المواعيد بصيغة CSV',
    ],
    featuresEn: [
      'Up to 2 physicians & 3 reception seats',
      '500 monthly bookings with automatic slot locking',
      'Printable QR tickets & 1-tap WhatsApp share',
      'Patient portal & PDF prescription downloads',
      'CSV appointment reports export',
    ],
  },
  {
    id: 'multi',
    nameAr: 'Multi-Doctor Center — مركز متعدد التخصصات',
    nameEn: 'Multi-Doctor Center',
    audienceAr: 'للمراكز الطبية متعددة العيادات والتخصصات',
    audienceEn: 'For growing multi-specialty clinics & polyclinics',
    monthlySar: 790,
    annualSar: 630,
    featured: true,
    featuresAr: [
      'حتى 15 طبيباً وتخصصات غير محدودة',
      'مواعيد غير محدودة مع إدارة طابور الانتظار',
      'لوحة مؤشرات حية (KPIs) ورسوم بيانية تفاعلية',
      'صلاحيات RBAC كاملة للأدوار الأربعة',
      'إدارة جداول الدوام والإجازات لكل طبيب',
      'دعم الربط المباشر بقاعدة بيانات Supabase PostgreSQL',
    ],
    featuresEn: [
      'Up to 15 physicians & unlimited specialties',
      'Unlimited bookings & live waiting-room queue',
      'Live KPI command center & interactive analytics',
      'Full 4-role RBAC permissions across teams',
      'Per-doctor roster & leave date management',
      'Dedicated Supabase PostgreSQL schema readiness',
    ],
  },
  {
    id: 'enterprise',
    nameAr: 'Hospital Enterprise — مؤسسات ومستشفيات',
    nameEn: 'Hospital Enterprise',
    audienceAr: 'للمجموعات الطبية متعددة الفروع والمستشفيات الخاصة',
    audienceEn: 'For multi-branch healthcare groups & private hospitals',
    monthlySar: 1950,
    annualSar: 1590,
    featuresAr: [
      'أطباء وفروع غير محدودة ضمن لوحة موحدة',
      'عزل قواعد بيانات مخصص ونسخ احتياطي يومي',
      'تخصيص الهوية البصرية والنطاق الخاص بالمنشأة',
      'سجل تدقيق شامل لصلاحيات المستخدمين',
      'تكاملات مستقبلية لبوابات الدفع ورسائل SMS',
    ],
    featuresEn: [
      'Unlimited branches & physicians in one console',
      'Isolated PostgreSQL tenancy & automated backups',
      'Custom clinic branding & white-label domain',
      'Comprehensive RBAC audit logging',
      'Prepared hooks for online payment & SMS reminders',
    ],
  },
];

const COMPARISON_ROWS = [
  {
    labelAr: 'عدد الأطباء المشمولين',
    labelEn: 'Included Physicians',
    solo: '2',
    multi: '15',
    enterprise: 'Unlimited',
  },
  {
    labelAr: 'المواعيد الشهرية',
    labelEn: 'Monthly Appointments',
    solo: '500 / mo',
    multi: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    labelAr: 'قفل الساعات لمنع التضارب وتذاكر QR',
    labelEn: 'Conflict-Free Locking & QR Tickets',
    solo: 'Included',
    multi: 'Included',
    enterprise: 'Included',
  },
  {
    labelAr: 'صلاحيات الأدوار الأربعة (RBAC)',
    labelEn: '4-Role RBAC Permissions',
    solo: 'Standard',
    multi: 'Full',
    enterprise: 'Custom Policies',
  },
  {
    labelAr: 'تصدير CSV والوصفات الطبية PDF',
    labelEn: 'CSV Exports & PDF Prescriptions',
    solo: 'Included',
    multi: 'Included',
    enterprise: 'Included + Custom Brand',
  },
  {
    labelAr: 'تعدد الفروع والعملات',
    labelEn: 'Multi-Branch & Currencies',
    solo: '1 Branch',
    multi: 'Up to 3 Branches',
    enterprise: 'Unlimited Branches',
  },
];

const FAQS = [
  {
    qAr: 'هل الأسعار المعروضة حقيقية وهل يوجد دفع إلكتروني فعلي في هذا العرض؟',
    qEn: 'Are these real billing charges or an interactive concept demo?',
    aAr: 'هذا المشروع نموذج عرض تقني مستقل (Portfolio Concept) من تطوير AereoStack. واجهة الباقات وتبديل الفوترة تفاعلية بالكامل لعرض تجربة SaaS للعيادات دون تحصيل أي مدفوعات حقيقية.',
    aEn: 'MedFlow ClinicOS is an independent portfolio concept by AereoStack. Pricing cards and billing toggles are interactive SaaS UI models with no real card charging.',
  },
  {
    qAr: 'هل يمكن تشغيل المنصة فوراً دون إعداد قاعدة بيانات؟',
    qEn: 'Can the platform run immediately without configuring a database?',
    aAr: 'نعم، يتحقق الخادم تلقائياً من وجود DATABASE_URL؛ وفي حال غيابه يعمل النظام بسلاسة تامة ببيانات تجريبية غنية في الذاكرة (Zero-Config Fallback)، ويتصل تلقائياً بـ Supabase PostgreSQL بمجرد توفير رابط الاتصال.',
    aEn: 'Yes. The server checks DATABASE_URL before touching Prisma; when absent, it seamlessly serves bilingual in-memory demo data with HTTP 200 responses and switches automatically to Supabase PostgreSQL once configured.',
  },
  {
    qAr: 'كيف يمنع النظام حجز نفس الموعد لمريضين؟',
    qEn: 'How does MedFlow prevent double-bookings?',
    aAr: 'عند اختيار الطبيب والتاريخ، يحسب النظام الأوقات الشاغرة من جدول دوام الطبيب ويستبعد أيام الإجازة والمواعيد المؤكدة، ثم يعيد التحقق خادمياً لحظة التأكيد لإغلاق الساعة فوراً.',
    aEn: 'Slots are calculated live from each doctor’s weekly schedule and leave dates, then re-validated server-side on submission so any booked slot locks immediately.',
  },
  {
    qAr: 'هل يدعم النظام اللغة العربية (RTL) والإنجليزية (LTR) بالكامل؟',
    qEn: 'Does the platform fully support Arabic (RTL) and English (LTR)?',
    aAr: 'نعم، جميع الواجهات التسويقية ومعالج الحجز ولوحة التحكم وبوابة المريض والوصفات تدعم التبديل الفوري بين العربية والإنجليزية والوضعين الفاتح والداكن.',
    aEn: 'Yes. Marketing pages, the booking wizard, clinic dashboard, and patient portal all toggle live between Arabic RTL, English LTR, and Light/Dark themes.',
  },
];

export default function PricingPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [interval, setInterval] = useState<'monthly' | 'annual'>('annual');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              {isAr
                ? 'باقات واضحة مصممة لحجم عيادتك أو مركزك الطبي'
                : 'Transparent clinic plans scaled to your medical practice'}
            </h1>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              {isAr
                ? 'اختر دورة الفوترة المناسبة وقارن المزايا والحدود التشغيلية بكل شفافية.'
                : 'Switch between monthly and annual billing and compare exact operational limits across tiers.'}
            </p>

            {/* Billing Interval Segmented Control */}
            <div className="mt-7 inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={`h-10 rounded-lg px-5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  interval === 'monthly'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isAr ? 'فوترة شهرية' : 'Monthly Billing'}
              </button>
              <button
                type="button"
                onClick={() => setInterval('annual')}
                className={`h-10 rounded-lg px-5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  interval === 'annual'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isAr ? 'فوترة سنوية (وفر 20%)' : 'Annual Billing (Save 20%)'}
              </button>
            </div>
          </div>

          {/* 3 Tier Cards */}
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {TIERS.map((tier) => {
              const price = interval === 'monthly' ? tier.monthlySar : tier.annualSar;
              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl border p-7 flex flex-col justify-between ${
                    tier.featured
                      ? 'border-sky-500 dark:border-sky-400 bg-white dark:bg-slate-900 ring-1 ring-sky-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {isAr ? tier.nameAr : tier.nameEn}
                      </h2>
                      {tier.featured && (
                        <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                          {isAr ? 'الأكثر اختياراً' : 'Recommended'}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      {isAr ? tier.audienceAr : tier.audienceEn}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-mono-tabular text-4xl font-bold text-slate-900 dark:text-slate-50">
                        {price}
                      </span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {isAr ? 'ر.س / شهرياً' : 'SAR / month'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {interval === 'annual'
                        ? isAr
                          ? 'تُفوتر سنوياً (نموذج تسعير افتراضي للعرض)'
                          : 'Billed annually (Concept pricing demo)'
                        : isAr
                          ? 'مرونة الإلغاء في أي وقت (نموذج عرض)'
                          : 'Cancel anytime (Concept pricing demo)'}
                    </p>

                    <ul className="mt-6 space-y-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                      {(isAr ? tier.featuresAr : tier.featuresEn).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <Check
                            className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link
                      href={`/register?plan=${tier.id}`}
                      prefetch={true}
                      className={`flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                        tier.featured
                          ? 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isAr ? 'ابدأ إعداد العيادة' : 'Start Clinic Setup'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Feature Comparison Table */}
          <section className="mt-16">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {isAr ? 'مقارنة المزايا والحدود التشغيلية' : 'Operational Comparison Matrix'}
            </h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300">
                    <th className="px-5 py-4 text-start font-semibold">
                      {isAr ? 'الميزة' : 'Capability'}
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">Solo Clinic</th>
                    <th className="px-5 py-4 text-start font-semibold text-sky-700 dark:text-sky-400">
                      Multi-Doctor Center
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">Hospital Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.labelEn} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                        {isAr ? row.labelAr : row.labelEn}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-slate-600 dark:text-slate-300">
                        {row.solo}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {row.multi}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-slate-600 dark:text-slate-300">
                        {row.enterprise}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ Accordion */}
          <section className="mt-16 max-w-3xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 text-center">
              {isAr ? 'الأسئلة الشائعة حول المنصة والباقات' : 'Frequently Asked Questions'}
            </h2>
            <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.qEn} className="p-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-start font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">
                        {isAr ? faq.qAr : faq.qEn}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {isAr ? faq.aAr : faq.aEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
