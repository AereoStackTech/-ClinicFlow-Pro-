'use client';

import React from 'react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useApp } from '@/components/providers';

const RELEASES = [
  {
    version: '1.4.0',
    date: '2026-11-24',
    titleAr: 'دعم بوابة المريض والوصفات الطبية PDF ومبدّل الأدوار الأربعة',
    titleEn: 'Patient Portal PDF Prescriptions & 4-Role RBAC Demo Switcher',
    notesAr: [
      'إطلاق بوابة المريض مع إعادة الجدولة الحية وفق الساعات المتاحة فعلياً.',
      'توليد وتحميل الوصفات الطبية المنسقة بصيغة PDF مباشرة من المتصفح.',
      'إضافة مبدّل الدخول التجريبي بنقرة واحدة لتجربة صلاحيات المالك، الطبيب، الاستقبال، والمريض.',
    ],
    notesEn: [
      'Launched Patient Portal with live slot-checked appointment rescheduling.',
      'Added client-side PDF clinical prescription export via jsPDF.',
      'Introduced 1-click 4-Role RBAC Demo Switcher on /login for instant evaluation.',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-10',
    titleAr: 'جداول TanStack لإدارة المواعيد والأطباء وتصدير CSV',
    titleEn: 'TanStack Table Queue Management, Doctor Schedules & CSV Export',
    notesAr: [
      'بناء جدول المواعيد بالبحث الفوري، الفلترة حسب الحالة، وتحديث حالة المريض بنقرة واحدة.',
      'إضافة إدارة جداول الدوام الأسبوعي وأيام الإجازات لكل طبيب مع مزامنة فورية لتقويم الحجز.',
      'إتاحة تصدير تقارير المواعيد اليومية بصيغة CSV متوافقة مع Excel.',
    ],
    notesEn: [
      'Built reception appointment queue on TanStack Table with 1-click status progression.',
      'Added physician roster and leave-date editor synced live with public booking slots.',
      'Enabled UTF-8 CSV exports for front-desk reconciliation.',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-10-22',
    titleAr: 'معالج حجز المواعيد من 4 خطوات وتذكرة QR مع واتساب',
    titleEn: '4-Step Conflict-Free Booking Wizard & Scannable QR Tickets',
    notesAr: [
      'تطوير معالج الحجز المتدرج للهاتف وسطح المكتب مع قفل الساعات المحجوزة تلقائياً.',
      'توليد تذكرة طبية برقم مرجعي فريد ورمز QR قابل للطباعة أو المشاركة عبر واتساب.',
      'تفعيل طبقة البيانات المرنة Zero-Config Fallback المتوافقة مع Supabase PostgreSQL و Prisma ORM.',
    ],
    notesEn: [
      'Shipped thumb-friendly 4-step booking flow with server-side slot locking.',
      'Added scannable QR digital ticket with print stylesheet and wa.me WhatsApp sharing.',
      'Engineered Zero-Config In-Memory Fallback alongside full Prisma Supabase schema.',
    ],
  },
];

export default function ChangelogPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {isAr ? 'سجل التحديثات (Changelog)' : 'Platform Changelog'}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {isAr
              ? 'أبرز التطويرات التقنية والوظيفية في نموذج MedFlow ClinicOS.'
              : 'Key engineering and clinical workflow milestones shipped in MedFlow ClinicOS.'}
          </p>

          <div className="mt-10 space-y-6">
            {RELEASES.map((release) => (
              <section
                key={release.version}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  <span className="font-semibold text-sky-700 dark:text-sky-400">
                    v{release.version}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{release.date}</span>
                </div>
                <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? release.titleAr : release.titleEn}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-disc ps-5">
                  {(isAr ? release.notesAr : release.notesEn).map((note) => (
                    <li key={note} className="leading-relaxed">
                      {note}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
