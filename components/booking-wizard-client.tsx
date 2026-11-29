'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  Printer,
  RotateCcw,
  Star,
} from 'lucide-react';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { SpecialtyIcon } from './ui-states';
import { useApp } from './providers';
import type {
  AppointmentRecord,
  DoctorRecord,
  SpecialtyRecord,
  TimeSlotAvailability,
} from '@/lib/types';

function getOffsetIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getInitials(name: string): string {
  return name
    .replace(/^(د\.|Dr\.)\s*/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

export function BookingWizardClient({
  specialties,
  doctors,
}: {
  specialties: SpecialtyRecord[];
  doctors: DoctorRecord[];
}) {
  const { locale, user, authFetch } = useApp();
  const searchParams = useSearchParams();
  const isAr = locale === 'ar';

  const initialSpecialty = searchParams.get('specialty') || '';
  const initialDoctor = searchParams.get('doctor') || '';
  const initialDate = searchParams.get('date') || getOffsetIso(0);

  const matchedInitDoctor = doctors.find((d) => d.id === initialDoctor);
  const resolvedInitSpecialty =
    initialSpecialty || matchedInitDoctor?.specialtyId || '';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(() => {
    if (matchedInitDoctor) return 3;
    if (resolvedInitSpecialty) return 2;
    return 1;
  });

  const [specialtyId, setSpecialtyId] = useState(resolvedInitSpecialty);
  const [doctorId, setDoctorId] = useState(matchedInitDoctor?.id || '');
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedSlot, setSelectedSlot] = useState('');

  const [slots, setSlots] = useState<TimeSlotAvailability[]>([]);
  const [isOnLeave, setIsOnLeave] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [patientName, setPatientName] = useState(() =>
    user ? (isAr ? user.nameAr : user.nameEn) : ''
  );
  const [patientPhone, setPatientPhone] = useState(() => user?.phone || '+9665');
  const [patientEmail, setPatientEmail] = useState(() => user?.email || '');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedTicket, setConfirmedTicket] = useState<AppointmentRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const filteredDoctors = useMemo(() => {
    if (!specialtyId) return doctors;
    return doctors.filter((d) => d.specialtyId === specialtyId);
  }, [doctors, specialtyId]);

  const activeDoctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) || null,
    [doctors, doctorId]
  );

  const quickDates = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, idx) => {
        const iso = getOffsetIso(idx);
        const dateObj = new Date(`${iso}T12:00:00Z`);
        return {
          iso,
          labelAr: dateObj.toLocaleDateString('ar-SA', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          }),
          labelEn: dateObj.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          }),
        };
      }),
    []
  );

  useEffect(() => {
    if (!doctorId || !selectedDate) return;
    let mounted = true;
    const loadSlots = async () => {
      try {
        const res = await fetch(
          `/api/doctors?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(
            selectedDate
          )}`
        );
        const data = await res.json();
        if (!mounted) return;
        setSlots(Array.isArray(data.slots) ? data.slots : []);
        setIsOnLeave(Boolean(data.isOnLeave));
      } catch {
        if (mounted) setSlots([]);
      } finally {
        if (mounted) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      mounted = false;
    };
  }, [doctorId, selectedDate]);

  useEffect(() => {
    if (!confirmedTicket) return;
    let active = true;
    const payload = JSON.stringify({
      ref: confirmedTicket.referenceCode,
      doctor: confirmedTicket.doctorNameEn,
      date: confirmedTicket.date,
      time: confirmedTicket.timeSlot,
      room: confirmedTicket.doctorRoom,
    });
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [confirmedTicket]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoctor || !selectedSlot) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await authFetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialtyId: activeDoctor.specialtyId,
          doctorId: activeDoctor.id,
          date: selectedDate,
          timeSlot: selectedSlot,
          patientName,
          patientPhone,
          patientEmail,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === 'SLOT_ALREADY_BOOKED') {
          setErrorMsg(
            isAr
              ? 'عذراً، تم حجز هذه الساعة للتو. يرجى اختيار توقيت آخر متاح.'
              : 'This time slot was just reserved. Please select another available slot.'
          );
          setStep(3);
        } else {
          setErrorMsg(
            isAr
              ? 'تعذّر إتمام الحجز. يرجى التأكد من صحة البيانات المدخلة.'
              : 'Could not confirm booking. Please verify your contact details.'
          );
        }
        return;
      }
      setConfirmedTicket(data.appointment);
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setConfirmedTicket(null);
    setQrDataUrl('');
    setSelectedSlot('');
    setNotes('');
    setStep(1);
  };

  const whatsappHref = useMemo(() => {
    if (!confirmedTicket) return '#';
    const message = isAr
      ? `تذكرة حجز MedFlow ClinicOS\nالرقم المرجعي: ${confirmedTicket.referenceCode}\nالطبيب: ${confirmedTicket.doctorNameAr}\nالتخصص: ${confirmedTicket.specialtyNameAr}\nالتاريخ: ${confirmedTicket.date}\nالساعة: ${confirmedTicket.timeSlot}\nالعيادة: ${confirmedTicket.doctorRoom}`
      : `MedFlow ClinicOS Booking Ticket\nRef: ${confirmedTicket.referenceCode}\nDoctor: ${confirmedTicket.doctorNameEn}\nSpecialty: ${confirmedTicket.specialtyNameEn}\nDate: ${confirmedTicket.date}\nTime: ${confirmedTicket.timeSlot}\nRoom: ${confirmedTicket.doctorRoom}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }, [confirmedTicket, isAr]);

  const stepLabels = [
    { num: 1 as const, ar: 'التخصص', en: 'Specialty' },
    { num: 2 as const, ar: 'الطبيب', en: 'Doctor' },
    { num: 3 as const, ar: 'الموعد المتاح', en: 'Date & Slot' },
    { num: 4 as const, ar: 'التأكيد و QR', en: 'Confirm & QR' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="no-print">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {isAr ? 'حجز موعد طبي فوري' : 'Instant Appointment Booking'}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {isAr
                ? 'أربع خطوات واضحة تحجز ساعتك بدقة وتصدر تذكرة رقمية مزودة برمز QR فوراً.'
                : 'Four streamlined steps with live slot locking and an instant printable QR ticket.'}
            </p>

            {/* 4-Step Progress Bar */}
            <ol className="mt-7 grid grid-cols-4 gap-2 sm:gap-3">
              {stepLabels.map((item) => {
                const active = !confirmedTicket && step === item.num;
                const done = Boolean(confirmedTicket) || step > item.num;
                return (
                  <li
                    key={item.num}
                    className={`rounded-xl border px-3 py-2.5 text-center sm:text-start transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100'
                        : done
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span
                        className={`font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : active
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : item.num}
                      </span>
                      <span className="hidden sm:inline text-xs font-semibold truncate">
                        {isAr ? item.ar : item.en}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Confirmed QR Medical Ticket View */}
          {confirmedTicket ? (
            <section className="print-only-ticket mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="space-y-4 flex-1">
                  <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-sm font-semibold">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {isAr
                        ? 'تم تأكيد الحجز وإغلاق الموعد بنجاح'
                        : 'Appointment Confirmed & Slot Locked'}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isAr ? 'الرقم المرجعي للتذكرة' : 'Booking Reference Code'}
                    </p>
                    <p className="font-mono-tabular mt-1 text-2xl sm:text-3xl font-bold tracking-wider text-slate-900 dark:text-slate-50">
                      {confirmedTicket.referenceCode}
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-5 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {isAr ? 'المريض' : 'Patient'}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                        {confirmedTicket.patientName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {isAr ? 'الطبيب والتخصص' : 'Physician & Specialty'}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                        {isAr ? confirmedTicket.doctorNameAr : confirmedTicket.doctorNameEn} ·{' '}
                        {isAr ? confirmedTicket.specialtyNameAr : confirmedTicket.specialtyNameEn}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {isAr ? 'التاريخ والساعة' : 'Date & Time'}
                      </dt>
                      <dd className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                        {confirmedTicket.date} · {confirmedTicket.timeSlot}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {isAr ? 'الغرفة والكشفية' : 'Room & Consultation Fee'}
                      </dt>
                      <dd className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                        {confirmedTicket.doctorRoom} · {confirmedTicket.fee}{' '}
                        {confirmedTicket.currency}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Scannable QR Ticket Panel */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-6 shrink-0">
                  {qrDataUrl ? (
                    <Image
                      src={qrDataUrl}
                      alt={`QR ticket ${confirmedTicket.referenceCode}`}
                      width={180}
                      height={180}
                      referrerPolicy="no-referrer"
                      className="rounded-lg bg-white p-2 border border-slate-200"
                    />
                  ) : (
                    <div className="h-[180px] w-[180px] rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  )}
                  <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400 text-center">
                    {isAr
                      ? 'أبرز الرمز عند مكتب الاستقبال لتسجيل الدخول السريع'
                      : 'Present QR code at reception for express check-in'}
                  </p>
                </div>
              </div>

              {/* Ticket Actions */}
              <div className="no-print mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'طباعة التذكرة' : 'Print Ticket'}</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'إرسال عبر واتساب' : 'Send via WhatsApp'}</span>
                </a>

                <button
                  type="button"
                  onClick={resetWizard}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'حجز موعد آخر' : 'Book Another Visit'}</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="mt-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8">
              {/* STEP 1: SPECIALTY */}
              {step === 1 && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {isAr ? '1. اختر التخصص الطبي' : '1. Choose Medical Specialty'}
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {specialties.map((spec) => {
                      const active = specialtyId === spec.id;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() => {
                            setSpecialtyId(spec.id);
                            setDoctorId('');
                            setStep(2);
                          }}
                          className={`text-start rounded-xl border p-5 transition-colors cursor-pointer ${
                            active
                              ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                              : 'border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 hover:border-sky-400'
                          }`}
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100/80 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                            <SpecialtyIcon name={spec.iconName} className="h-5 w-5" />
                          </div>
                          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                            {isAr ? spec.nameAr : spec.nameEn}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {isAr ? spec.descriptionAr : spec.descriptionEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: DOCTOR */}
              {step === 2 && (
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {isAr ? '2. اختر الطبيب المختص' : '2. Choose Your Physician'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {isAr ? 'تغيير التخصص' : 'Change Specialty'}
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredDoctors.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setDoctorId(doc.id);
                          setSelectedSlot('');
                          setLoadingSlots(true);
                          setStep(3);
                        }}
                        className={`text-start rounded-xl border p-5 transition-colors cursor-pointer flex items-start gap-4 ${
                          doctorId === doc.id
                            ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                            : 'border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 hover:border-sky-400'
                        }`}
                      >
                        {doc.avatarUrl ? (
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                            <Image
                              src={doc.avatarUrl}
                              alt={isAr ? doc.nameAr : doc.nameEn}
                              fill
                              sizes="56px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold">
                            {getInitials(isAr ? doc.nameAr : doc.nameEn)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {isAr ? doc.nameAr : doc.nameEn}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {isAr ? doc.titleAr : doc.titleEn}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                            <span className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-200 font-semibold">
                              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                              {doc.rating.toFixed(1)}
                            </span>
                            <span>·</span>
                            <span>{doc.slotDurationMin}m</span>
                            <span>·</span>
                            <span className="font-semibold text-sky-700 dark:text-sky-400">
                              {doc.consultationFee} {isAr ? 'ر.س' : 'SAR'}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: DATE & LIVE TIME SLOTS */}
              {step === 3 && activeDoctor && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {isAr ? '3. اختر التاريخ والساعة المتاحة' : '3. Select Date & Open Slot'}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {isAr ? activeDoctor.nameAr : activeDoctor.nameEn} ·{' '}
                        {isAr ? activeDoctor.specialtyNameAr : activeDoctor.specialtyNameEn} ·{' '}
                        {activeDoctor.roomNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {isAr ? 'تغيير الطبيب' : 'Change Doctor'}
                    </button>
                  </div>

                  {/* Quick 7-Day Strip + Custom Date Picker */}
                  <div className="mt-5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {quickDates.map((d) => (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => {
                            setSelectedDate(d.iso);
                            setSelectedSlot('');
                            setLoadingSlots(true);
                          }}
                          className={`h-11 shrink-0 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            selectedDate === d.iso
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isAr ? d.labelAr : d.labelEn}
                        </button>
                      ))}
                    </div>

                    <div className="shrink-0">
                      <label htmlFor="book-date-input" className="sr-only">
                        {isAr ? 'تاريخ مخصص' : 'Custom date'}
                      </label>
                      <input
                        id="book-date-input"
                        type="date"
                        min={getOffsetIso(0)}
                        value={selectedDate}
                        onChange={(e) => {
                          setSelectedDate(e.target.value);
                          setSelectedSlot('');
                          setLoadingSlots(true);
                        }}
                        className="font-mono-tabular h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-semibold text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* Live Slot Grid */}
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {isAr ? 'الساعات المتاحة فعلياً' : 'Live Available Time Slots'}
                      </span>
                      <span>
                        {isAr
                          ? 'الأوقات المقفلة محجوزة مسبقاً ولا يمكن تكرارها'
                          : 'Locked times are already booked and protected from conflicts'}
                      </span>
                    </div>

                    {loadingSlots ? (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <div
                            key={idx}
                            className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"
                          />
                        ))}
                      </div>
                    ) : isOnLeave ? (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-5 text-sm text-amber-900 dark:text-amber-200">
                        {isAr
                          ? 'الطبيب في إجازة مجدولة في هذا التاريخ. يرجى اختيار يوم آخر.'
                          : 'This physician is on scheduled leave on the selected date. Please pick another day.'}
                      </div>
                    ) : slots.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 text-sm text-slate-600 dark:text-slate-400">
                        {isAr
                          ? 'لا توجد ساعات دوام متاحة للطبيب في هذا اليوم (إجازة أسبوعية). اختر يوماً آخر.'
                          : 'No clinic hours scheduled for this physician on the chosen day. Please select another date.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                        {slots.map((slot) => {
                          const isSelected = selectedSlot === slot.time;
                          if (!slot.available) {
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled
                                className="font-mono-tabular h-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-xs font-medium flex items-center justify-center gap-1.5 cursor-not-allowed line-through"
                              >
                                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{slot.time}</span>
                              </button>
                            );
                          }
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              onClick={() => setSelectedSlot(slot.time)}
                              className={`font-mono-tabular h-12 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-emerald-300/80 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 hover:border-emerald-500'
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-7 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="h-11 rounded-xl border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {isAr ? 'السابق' : 'Back'}
                    </button>
                    <button
                      type="button"
                      disabled={!selectedSlot}
                      onClick={() => {
                        setErrorMsg(null);
                        setStep(4);
                      }}
                      className="h-11 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      {isAr ? 'متابعة لتأكيد الحجز' : 'Continue to Confirmation'}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: PATIENT DETAILS & CONFIRM */}
              {step === 4 && activeDoctor && (
                <form onSubmit={handleConfirmBooking}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {isAr ? '4. بيانات المريض وتأكيد التذكرة' : '4. Patient Details & Confirmation'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {isAr ? 'تعديل التوقيت' : 'Change Time Slot'}
                    </button>
                  </div>

                  {/* Selected Visit Summary */}
                  <div className="mt-5 rounded-xl border border-sky-200/80 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/30 p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {isAr ? activeDoctor.nameAr : activeDoctor.nameEn}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isAr ? activeDoctor.specialtyNameAr : activeDoctor.specialtyNameEn} ·{' '}
                        {isAr ? 'غرفة' : 'Room'} {activeDoctor.roomNumber}
                      </p>
                    </div>
                    <div className="font-mono-tabular text-end">
                      <p className="font-semibold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        {selectedDate} · {selectedSlot}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {activeDoctor.consultationFee} {isAr ? 'ر.س' : 'SAR'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="book-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {isAr ? 'اسم المريض الكامل' : 'Patient Full Name'}
                      </label>
                      <input
                        id="book-name"
                        type="text"
                        required
                        minLength={2}
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder={isAr ? 'مثال: عمر العتيبي' : 'e.g. Omar Al-Otaibi'}
                        className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="book-phone"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {isAr ? 'رقم الجوال (للتأكيد)' : 'Mobile Phone'}
                      </label>
                      <input
                        id="book-phone"
                        type="tel"
                        required
                        minLength={7}
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        className="font-mono-tabular h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="book-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                      </label>
                      <input
                        id="book-email"
                        type="email"
                        required
                        value={patientEmail}
                        onChange={(e) => setPatientEmail(e.target.value)}
                        placeholder="patient@medflow.demo"
                        className="h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="book-notes"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {isAr ? 'ملاحظات اختيارية للعيادة' : 'Optional Visit Notes'}
                      </label>
                      <textarea
                        id="book-notes"
                        rows={3}
                        maxLength={400}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          isAr
                            ? 'سبب الزيارة أو أي ملاحظة مختصرة للاستقبال (بيانات تجريبية)...'
                            : 'Brief reason for visit or reception note (demo input)...'
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-7 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="h-11 rounded-xl border border-slate-300 dark:border-slate-700 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {isAr ? 'السابق' : 'Back'}
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {submitting
                        ? isAr
                          ? 'جارٍ إصدار التذكرة...'
                          : 'Issuing QR Ticket...'
                        : isAr
                          ? 'تأكيد الحجز وإصدار تذكرة QR'
                          : 'Confirm & Generate QR Ticket'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
