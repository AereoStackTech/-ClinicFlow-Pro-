'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  CalendarCheck,
  Clock,
  Wallet,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard-shell';
import { CardGridSkeleton } from '@/components/ui-states';
import { useApp } from '@/components/providers';
import { STATUS_LABELS } from '@/lib/i18n';
import type { AppointmentRecord, DashboardMetrics } from '@/lib/types';

export default function DashboardOverviewPage() {
  const { locale, user, authFetch } = useApp();
  const isAr = locale === 'ar';

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role === 'PATIENT') return;
    let active = true;

    Promise.all([
      authFetch('/api/dashboard/metrics').then((r) => (r.ok ? r.json() : null)),
      authFetch('/api/appointments').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([mData, aData]) => {
        if (!active) return;
        if (mData) setMetrics(mData);
        if (aData?.appointments) {
          setRecentAppointments(aData.appointments.slice(0, 6));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authFetch]);

  return (
    <DashboardShell
      breadcrumbAr="لوحة مؤشرات العيادة"
      breadcrumbEn="Clinic KPI Command Center"
      action={
        <Link
          href="/book"
          prefetch={true}
          className="hidden sm:inline-flex h-9 items-center rounded-lg bg-sky-600 px-3.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
        >
          {isAr ? '+ حجز جديد' : '+ New Booking'}
        </Link>
      }
    >
      {loading || !metrics ? (
        <div className="space-y-6">
          <CardGridSkeleton count={4} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
            <div className="h-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 Live KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{isAr ? 'حجوزات اليوم' : "Today's Bookings"}</span>
                <CalendarCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              </div>
              <p className="font-mono-tabular mt-3 text-3xl font-bold text-slate-900 dark:text-slate-50">
                {metrics.todayBookings}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                {metrics.completedToday} {isAr ? 'جلسات مكتملة اليوم' : 'completed today'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{isAr ? 'المرضى في الانتظار' : 'Patients Waiting'}</span>
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="font-mono-tabular mt-3 text-3xl font-bold text-slate-900 dark:text-slate-50">
                {metrics.patientsWaiting}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                {metrics.inConsultation} {isAr ? 'داخل غرف الكشف حالياً' : 'currently in consultation'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{isAr ? 'الإيرادات اليومية' : 'Daily Revenue'}</span>
                <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <p className="font-mono-tabular mt-3 text-3xl font-bold text-slate-900 dark:text-slate-50">
                {metrics.dailyRevenue.toLocaleString()}{' '}
                <span className="text-sm font-semibold text-slate-500">{metrics.currency}</span>
              </p>
              <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                {isAr ? 'محتسبة من حجوزات اليوم المؤكدة' : 'Calculated from active daily bookings'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{isAr ? 'نسبة إشغال العيادات' : 'Clinic Occupancy Rate'}</span>
                <Activity className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              </div>
              <p className="font-mono-tabular mt-3 text-3xl font-bold text-slate-900 dark:text-slate-50">
                {metrics.occupancyRate}%
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {metrics.dataMode === 'supabase-postgres'
                  ? 'Supabase PostgreSQL'
                  : isAr
                    ? 'وضع البيانات التجريبية في الذاكرة'
                    : 'Zero-Config In-Memory Mode'}
              </p>
            </div>
          </div>

          {/* Interactive Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? 'الإيرادات والمواعيد الأسبوعية' : 'Weekly Appointments & Revenue'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'إجمالي الإيرادات اليومية بالعملة الافتراضية خلال أيام الدوام'
                    : 'Daily revenue trend across clinic operating days'}
                </p>
              </div>
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={metrics.weeklySeries.map((d) => ({
                      label: isAr ? d.dayAr : d.dayEn,
                      revenue: d.revenue,
                      appointments: d.appointments,
                    }))}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="medflowRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '10px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name={isAr ? `الإيرادات (${metrics.currency})` : `Revenue (${metrics.currency})`}
                      stroke="#0284C7"
                      strokeWidth={2.5}
                      fill="url(#medflowRevGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? 'نسبة الإشغال حسب التخصص' : 'Occupancy by Specialty'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? 'مقارنة توزيع الإشغال عبر الأقسام الستة' : 'Utilization rate across clinical departments'}
                </p>
              </div>
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metrics.specialtyBreakdown.map((s) => ({
                      label: (isAr ? s.nameAr : s.nameEn).slice(0, 12),
                      occupancy: s.occupancy,
                    }))}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '10px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="occupancy"
                      name={isAr ? 'الإشغال %' : 'Occupancy %'}
                      fill="#10B981"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Live Upcoming Queue Preview */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isAr ? 'أحدث المواعيد المسجلة' : 'Latest Scheduled Appointments'}
              </h2>
              <Link
                href="/dashboard/appointments"
                prefetch={true}
                className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
              >
                {isAr ? 'إدارة الجدول الكامل ←' : 'Manage Full Queue →'}
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs text-slate-500 dark:text-slate-400">
                    <th className="px-5 py-3 text-start font-semibold">{isAr ? 'المرجع' : 'Ref'}</th>
                    <th className="px-5 py-3 text-start font-semibold">{isAr ? 'المريض' : 'Patient'}</th>
                    <th className="px-5 py-3 text-start font-semibold">{isAr ? 'الطبيب' : 'Physician'}</th>
                    <th className="px-5 py-3 text-start font-semibold">{isAr ? 'التوقيت' : 'Schedule'}</th>
                    <th className="px-5 py-3 text-start font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentAppointments.map((apt) => {
                    const st = STATUS_LABELS[apt.status];
                    return (
                      <tr key={apt.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="px-5 py-3 font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {apt.referenceCode}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {apt.patientName}
                        </td>
                        <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                          {isAr ? apt.doctorNameAr : apt.doctorNameEn}
                        </td>
                        <td className="px-5 py-3 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                          {apt.date} · {apt.timeSlot}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${st.colorClass}`}>
                            {isAr ? st.ar : st.en}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
