'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Search,
  Star,
  UserRound,
} from 'lucide-react';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { SpecialtyIcon } from './ui-states';
import { useApp } from './providers';
import { getCopy } from '@/lib/i18n';
import type { DoctorRecord, SpecialtyRecord } from '@/lib/types';

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function getInitials(name: string): string {
  const parts = name.replace(/^(د\.|Dr\.)\s*/i, '').trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

export function HomePageClient({
  specialties,
  doctors,
}: {
  specialties: SpecialtyRecord[];
  doctors: DoctorRecord[];
}) {
  const { locale } = useApp();
  const router = useRouter();
  const t = getCopy(locale);
  const isAr = locale === 'ar';

  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso);
  const [directoryFilter, setDirectoryFilter] = useState<string>('all');

  const searchDoctors = useMemo(() => {
    if (!selectedSpecialty) return doctors;
    return doctors.filter((d) => d.specialtyId === selectedSpecialty);
  }, [doctors, selectedSpecialty]);

  const filteredDirectoryDoctors = useMemo(() => {
    if (directoryFilter === 'all') return doctors;
    return doctors.filter((d) => d.specialtyId === directoryFilter);
  }, [doctors, directoryFilter]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedSpecialty) params.set('specialty', selectedSpecialty);
    if (selectedDoctor) params.set('doctor', selectedDoctor);
    if (selectedDate) params.set('date', selectedDate);
    router.push(`/book${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section: 2-column balanced split */}
        <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex flex-col justify-center"
              >
                <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  {t.hero.kicker}
                </p>

                <h1
                  className="mt-4 font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.18]"
                  style={{
                    fontSize: 'clamp(2.1rem, 3.8vw, 3.4rem)',
                    textWrap: 'balance',
                  }}
                >
                  {t.hero.headline}
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.hero.subheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/book"
                    prefetch={true}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 transition-colors whitespace-nowrap"
                  >
                    <span>{t.hero.primaryCta}</span>
                    <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/login"
                    prefetch={true}
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <span>{t.hero.secondaryCta}</span>
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <div className="relative h-72 sm:h-88 lg:h-full min-h-[300px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                  <Image
                    src="/images/hero-modern-clinic.jpg"
                    alt={
                      isAr
                        ? 'ردهة استقبال طبية حديثة وهادئة في نظام ميدفلو كلينيك أو إس'
                        : 'Calm sunlit modern medical clinic reception lounge'
                    }
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                    <p className="text-xs text-slate-200">
                      {isAr
                        ? 'مجمع ميدفلو الطبي التخصصي · عرض تفاعلي'
                        : 'MedFlow Specialty Medical Center · Interactive Concept'}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {isAr
                        ? '6 تخصصات طبية · حجز مباشر برمز QR · لوحة تشغيل حية'
                        : '6 Specialties · Instant QR Booking · Live Clinic ERP'}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Full-Width Quick Booking Search Strip */}
            <form
              onSubmit={handleQuickSearch}
              className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/90 p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.hero.searchTitle}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'الساعات المحجوزة تُغلق تلقائياً لمنع التضارب'
                    : 'Reserved slots lock automatically to prevent double-booking'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
                <div className="md:col-span-3">
                  <label
                    htmlFor="quick-specialty"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    {t.hero.specialtyLabel}
                  </label>
                  <select
                    id="quick-specialty"
                    value={selectedSpecialty}
                    onChange={(e) => {
                      setSelectedSpecialty(e.target.value);
                      setSelectedDoctor('');
                    }}
                    className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  >
                    <option value="">{t.hero.allSpecialties}</option>
                    {specialties.map((spec) => (
                      <option key={spec.id} value={spec.id}>
                        {isAr ? spec.nameAr : spec.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="quick-doctor"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    {t.hero.doctorLabel}
                  </label>
                  <select
                    id="quick-doctor"
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  >
                    <option value="">{t.hero.allDoctors}</option>
                    {searchDoctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {isAr ? doc.nameAr : doc.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="quick-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    {t.hero.dateLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="quick-date"
                      type="date"
                      min={getTodayIso()}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>{t.hero.searchAction}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Trust Statistics Strip */}
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 border-t border-slate-200 dark:border-slate-800 pt-8">
              {t.trust.map((item) => (
                <div key={item.value} className="space-y-1">
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                    {item.value}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetric Bento Grid Capabilities */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
                style={{ textWrap: 'balance' }}
              >
                {t.bento.heading}
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                {t.bento.subheading}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {t.bento.items.map((item, idx) => {
                const colSpan =
                  idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
                return (
                  <div
                    key={item.index}
                    className={`${colSpan} rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between`}
                  >
                    <div>
                      <p className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {item.index}.
                      </p>
                      <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <p className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {item.metric}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Specialties & Doctors Directory */}
        <section
          id="directory"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {t.directory.heading}
                </h2>
                <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                  {t.directory.subheading}
                </p>
              </div>

              {/* Interactive Specialty Filter Controls */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200/70 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDirectoryFilter('all')}
                  className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    directoryFilter === 'all'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.directory.allFilter}
                </button>
                {specialties.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setDirectoryFilter(spec.id)}
                    className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      directoryFilter === spec.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {isAr ? spec.nameAr : spec.nameEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDirectoryDoctors.map((doc) => (
                <article
                  key={doc.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/80 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      {doc.avatarUrl ? (
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800">
                          <Image
                            src={doc.avatarUrl}
                            alt={isAr ? doc.nameAr : doc.nameEn}
                            fill
                            sizes="64px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold text-lg">
                          {getInitials(isAr ? doc.nameAr : doc.nameEn)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                          {isAr ? doc.specialtyNameAr : doc.specialtyNameEn}
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                          {isAr ? doc.nameAr : doc.nameEn}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                          {isAr ? doc.titleAr : doc.titleEn}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {isAr ? doc.bioAr : doc.bioEn}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      <span className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-200 font-semibold">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                        {doc.rating.toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {doc.yearsExperience} {t.directory.yearsExp}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.directory.room} {doc.roomNumber}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.directory.consultationFee}
                      </p>
                      <p className="font-mono-tabular text-base font-bold text-slate-900 dark:text-slate-100">
                        {doc.consultationFee} {isAr ? 'ر.س' : 'SAR'}
                      </p>
                    </div>
                    <Link
                      href={`/book?specialty=${doc.specialtyId}&doctor=${doc.id}`}
                      prefetch={true}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 transition-colors whitespace-nowrap"
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.directory.bookDoctor}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Specialties Quick Summary Grid */}
            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200 dark:border-slate-800 pt-10">
              {specialties.map((spec) => (
                <Link
                  key={spec.id}
                  href={`/book?specialty=${spec.id}`}
                  prefetch={true}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 hover:border-sky-400 dark:hover:border-sky-600 transition-colors flex items-start gap-3.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                    <SpecialtyIcon name={spec.iconName} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {isAr ? spec.nameAr : spec.nameEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {isAr ? spec.descriptionAr : spec.descriptionEn}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Attributable Testimonials */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {t.testimonials.heading}
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                {t.testimonials.subheading}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {t.testimonials.items.map((item) => (
                <blockquote
                  key={item.name}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      “{item.quote}”
                    </p>
                    <p className="mt-4 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {item.outcome}
                    </p>
                  </div>
                  <footer className="mt-6 flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.role}
                      </p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Action Band */}
        <section className="pb-16 lg:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-sky-200/80 dark:border-sky-900/70 bg-sky-950 dark:bg-slate-900 px-6 py-10 sm:px-10 sm:py-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {t.ctaBand.heading}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t.ctaBand.body}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/login"
                  prefetch={true}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-sky-500 px-6 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
                >
                  <span>{t.ctaBand.primary}</span>
                  <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pricing"
                  prefetch={true}
                  className="inline-flex h-12 items-center rounded-xl border border-slate-600 px-5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  {t.ctaBand.secondary}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
