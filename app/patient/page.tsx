'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  Calendar,
  CalendarClock,
  Download,
  FileText,
  Lock,
  UserRound,
  X,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { EmptyState, TableSkeleton } from '@/components/ui-states';
import { useApp } from '@/components/providers';
import { STATUS_LABELS } from '@/lib/i18n';
import type {
  AppointmentRecord,
  MedicalPrescriptionRecord,
  TimeSlotAvailability,
} from '@/lib/types';

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export default function PatientPortalPage() {
  const { locale, user, authReady, switchDemoRole, authFetch } = useApp();
  const isAr = locale === 'ar';

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<MedicalPrescriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState<AppointmentRecord | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [availableSlots, setAvailableSlots] = useState<TimeSlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [savingReschedule, setSavingReschedule] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      authFetch('/api/appointments').then((r) => (r.ok ? r.json() : null)),
      authFetch('/api/prescriptions').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([aptData, rxData]) => {
        if (!active) return;
        if (aptData) {
          setAppointments(Array.isArray(aptData.appointments) ? aptData.appointments : []);
        }
        if (rxData) {
          setPrescriptions(Array.isArray(rxData.prescriptions) ? rxData.prescriptions : []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, authFetch]);

  useEffect(() => {
    if (!rescheduleTarget || !newDate) return;
    let active = true;
    fetch(
      `/api/doctors?doctorId=${encodeURIComponent(
        rescheduleTarget.doctorId
      )}&date=${encodeURIComponent(newDate)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (active) setAvailableSlots(Array.isArray(data.slots) ? data.slots : []);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [rescheduleTarget, newDate]);

  const handleSaveReschedule = async () => {
    if (!rescheduleTarget || !newDate || !newSlot) return;
    setSavingReschedule(true);
    setRescheduleError(null);
    try {
      const res = await authFetch(`/api/appointments/${rescheduleTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: newDate, timeSlot: newSlot, status: 'CONFIRMED' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRescheduleError(
          data.error === 'SLOT_ALREADY_BOOKED'
            ? isAr
              ? 'هذا التوقيت محجوز مسبقاً. اختر ساعة أخرى.'
              : 'That slot is already reserved. Pick another open time.'
            : isAr
              ? 'تعذّرت إعادة الجدولة.'
              : 'Unable to reschedule appointment.'
        );
        return;
      }
      setAppointments((prev) =>
        prev.map((a) => (a.id === rescheduleTarget.id ? data.appointment : a))
      );
      setRescheduleTarget(null);
    } finally {
      setSavingReschedule(false);
    }
  };

  const handleDownloadPrescriptionPdf = (rx: MedicalPrescriptionRecord) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFillColor(2, 132, 199);
    doc.rect(0, 0, 595, 76, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text('MedFlow ClinicOS — Digital Medical Prescription', 40, 36);
    doc.setFontSize(10);
    doc.text('Independent Portfolio Concept by AereoStack (Synthetic Sample Record)', 40, 56);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.text(`Prescription Code: ${rx.code}`, 40, 110);
    doc.text(`Issued Date: ${rx.issuedAt}`, 400, 110);
    doc.text(`Patient: ${rx.patientNameEn}`, 40, 132);
    doc.text(`Physician: ${rx.doctorNameEn} (${rx.specialtyNameEn})`, 40, 152);
    doc.text(`Title: ${rx.doctorTitleEn}`, 40, 170);

    doc.setDrawColor(203, 213, 225);
    doc.line(40, 186, 555, 186);

    doc.setFontSize(12);
    doc.text('Clinical Diagnosis (Demo)', 40, 210);
    doc.setFontSize(10);
    doc.text(rx.diagnosisEn, 40, 228, { maxWidth: 510 });

    doc.setFontSize(12);
    doc.text('Prescribed Medications (Sample)', 40, 266);

    let y = 290;
    rx.medications.forEach((med, i) => {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y - 14, 515, 48, 'F');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(`${i + 1}. ${med.name} — ${med.dosage}`, 52, y + 2);
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`Directions: ${med.frequencyEn}  |  Duration: ${med.durationEn}`, 52, y + 20);
      y += 60;
    });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.text('Physician Notes:', 40, y + 12);
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(rx.notesEn, 40, y + 30, { maxWidth: 510 });

    doc.setDrawColor(226, 232, 240);
    doc.line(40, 770, 555, 770);
    doc.setFontSize(8.5);
    doc.text(
      'Disclaimer: Synthetic demonstration prescription generated by MedFlow ClinicOS (AereoStack Portfolio). Not valid for real medical use.',
      40,
      790,
      { maxWidth: 515 }
    );

    doc.save(`MedFlow-Rx-${rx.code}.pdf`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {!user && authReady ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
                <UserRound className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">
                {isAr ? 'بوابة المريض الرقمية' : 'Patient Self-Service Portal'}
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {isAr
                  ? 'سجّل الدخول بحساب مريض تجريبي بنقرة واحدة لاستعراض المواعيد القادمة وإعادة جدولتها وتحميل الوصفات الطبية بصيغة PDF.'
                  : 'Sign in as the demo patient in one click to inspect upcoming visits, reschedule slots, and download PDF prescriptions.'}
              </p>
              <button
                type="button"
                onClick={() => switchDemoRole('PATIENT')}
                className="mt-6 h-11 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
              >
                {isAr ? 'دخول فوري كـ مريض تجريبي' : 'Enter as Demo Patient'}
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {isAr ? 'بوابة المريض' : 'Patient Portal'}
                  </p>
                  <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                    {isAr ? `مرحباً، ${user?.nameAr}` : `Welcome, ${user?.nameEn}`}
                  </h1>
                </div>
                <Link
                  href="/book"
                  prefetch={true}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
                >
                  {isAr ? '+ حجز موعد جديد' : '+ Book New Visit'}
                </Link>
              </div>

              {/* Section 1: Appointments & Rescheduling */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {isAr ? 'مواعيدي الطبية' : 'My Appointments'}
                  </h2>
                </div>

                {loading ? (
                  <TableSkeleton rows={4} />
                ) : appointments.length === 0 ? (
                  <EmptyState
                    title={isAr ? 'لا توجد مواعيد مسجلة بعد' : 'No Appointments Yet'}
                    description={
                      isAr
                        ? 'احجز موعدك الأول عبر معالج الحجز الفوري لتظهر تذكرتك هنا.'
                        : 'Reserve your first consultation to manage and reschedule it from here.'
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {appointments.map((apt) => {
                      const st = STATUS_LABELS[apt.status];
                      const canReschedule =
                        apt.status === 'CONFIRMED' || apt.status === 'PENDING';
                      return (
                        <article
                          key={apt.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {apt.referenceCode}
                              </span>
                              <span
                                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${st.colorClass}`}
                              >
                                {isAr ? st.ar : st.en}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                              {isAr ? apt.doctorNameAr : apt.doctorNameEn}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {isAr ? apt.specialtyNameAr : apt.specialtyNameEn} ·{' '}
                              {isAr ? 'غرفة' : 'Room'} {apt.doctorRoom}
                            </p>

                            <p className="font-mono-tabular mt-3 text-sm font-semibold text-sky-700 dark:text-sky-400">
                              {apt.date} · {apt.timeSlot}
                            </p>
                          </div>

                          {canReschedule && (
                            <div className="border-t border-slate-100 dark:border-slate-800 pt-3.5 flex items-center justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(apt);
                                  setNewDate(apt.date);
                                  setNewSlot('');
                                  setLoadingSlots(true);
                                  setRescheduleError(null);
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isAr ? 'إعادة جدولة الموعد' : 'Reschedule Visit'}</span>
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Section 2: Digital Medical Prescriptions with PDF Export */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {isAr ? 'الوصفات الطبية الرقمية (PDF)' : 'Digital Medical Prescriptions (PDF)'}
                  </h2>
                </div>

                {loading ? (
                  <TableSkeleton rows={3} />
                ) : prescriptions.length === 0 ? (
                  <EmptyState
                    title={isAr ? 'لا توجد وصفات طبية مسجلة' : 'No Prescriptions Recorded'}
                    description={
                      isAr
                        ? 'ستظهر الوصفات الطبية الصادرة بعد الزيارات هنا مع خيار التحميل بصيغة PDF.'
                        : 'Prescriptions issued after your consultations will appear here with 1-click PDF download.'
                    }
                  />
                ) : (
                  <div className="space-y-5">
                    {prescriptions.map((rx) => (
                      <article
                        key={rx.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                              <span className="font-semibold text-sky-700 dark:text-sky-400">
                                {rx.code}
                              </span>
                              <span>·</span>
                              <span>{rx.issuedAt}</span>
                            </div>
                            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                              {isAr ? rx.doctorNameAr : rx.doctorNameEn} —{' '}
                              {isAr ? rx.specialtyNameAr : rx.specialtyNameEn}
                            </h3>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                              {isAr ? rx.diagnosisAr : rx.diagnosisEn}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadPrescriptionPdf(rx)}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>{isAr ? 'تحميل الوصفة PDF' : 'Download PDF Rx'}</span>
                          </button>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[540px] text-xs sm:text-sm">
                            <thead>
                              <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                <th className="py-2 text-start font-semibold">
                                  {isAr ? 'الدواء (نموذج عرض)' : 'Medication (Sample)'}
                                </th>
                                <th className="py-2 text-start font-semibold">
                                  {isAr ? 'الجرعة' : 'Dosage'}
                                </th>
                                <th className="py-2 text-start font-semibold">
                                  {isAr ? 'طريقة الاستخدام' : 'Directions'}
                                </th>
                                <th className="py-2 text-start font-semibold">
                                  {isAr ? 'المدة' : 'Duration'}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {rx.medications.map((med) => (
                                <tr key={med.name}>
                                  <td className="py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                                    {med.name}
                                  </td>
                                  <td className="py-2.5 font-mono-tabular text-slate-600 dark:text-slate-300">
                                    {med.dosage}
                                  </td>
                                  <td className="py-2.5 text-slate-600 dark:text-slate-300">
                                    {isAr ? med.frequencyAr : med.frequencyEn}
                                  </td>
                                  <td className="py-2.5 text-slate-600 dark:text-slate-300">
                                    {isAr ? med.durationAr : med.durationEn}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                          {isAr ? rx.notesAr : rx.notesEn}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? 'إعادة جدولة الموعد' : 'Reschedule Appointment'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? rescheduleTarget.doctorNameAr : rescheduleTarget.doctorNameEn} ·{' '}
                  {rescheduleTarget.referenceCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isAr ? 'التاريخ الجديد' : 'New Date'}
                </label>
                <input
                  type="date"
                  min={getTodayIso()}
                  value={newDate}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setNewSlot('');
                    setLoadingSlots(true);
                  }}
                  className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  {isAr ? 'اختر الساعة المتاحة' : 'Select Open Time Slot'}
                </p>
                {loadingSlots ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
                    ))}
                  </div>
                ) : availableSlots.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {isAr ? 'لا توجد ساعات متاحة في هذا التاريخ.' : 'No open slots on this date.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                    {availableSlots.map((slot) =>
                      !slot.available ? (
                        <button
                          key={slot.time}
                          type="button"
                          disabled
                          className="font-mono-tabular h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-400 text-xs flex items-center justify-center gap-1 line-through cursor-not-allowed"
                        >
                          <Lock className="h-3 w-3" />
                          <span>{slot.time}</span>
                        </button>
                      ) : (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setNewSlot(slot.time)}
                          className={`font-mono-tabular h-10 rounded-lg border text-xs font-semibold cursor-pointer ${
                            newSlot === slot.time
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {slot.time}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              {rescheduleError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{rescheduleError}</p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="h-10 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={!newSlot || savingReschedule}
                onClick={handleSaveReschedule}
                className="h-10 rounded-xl bg-sky-600 px-5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40 cursor-pointer"
              >
                {savingReschedule
                  ? isAr
                    ? 'جارٍ التحديث...'
                    : 'Updating...'
                  : isAr
                    ? 'تأكيد الموعد الجديد'
                    : 'Confirm New Time'}
              </button>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
