'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { CalendarOff, Plus, Settings2, Trash2, X } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard-shell';
import { TableSkeleton } from '@/components/ui-states';
import { useApp } from '@/components/providers';
import { DAY_NAMES } from '@/lib/i18n';
import type { DoctorRecord, ScheduleSlotRecord } from '@/lib/types';

export default function DashboardDoctorsPage() {
  const { locale, user, authFetch } = useApp();
  const isAr = locale === 'ar';

  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDoctor, setEditingDoctor] = useState<DoctorRecord | null>(null);
  const [draftFee, setDraftFee] = useState(250);
  const [draftDuration, setDraftDuration] = useState(30);
  const [draftLeaves, setDraftLeaves] = useState<string[]>([]);
  const [newLeaveDate, setNewLeaveDate] = useState('');
  const [draftSlots, setDraftSlots] = useState<ScheduleSlotRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/doctors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setDoctors(Array.isArray(data.doctors) ? data.doctors : []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openEditor = useCallback((doc: DoctorRecord) => {
    setEditingDoctor(doc);
    setDraftFee(doc.consultationFee);
    setDraftDuration(doc.slotDurationMin);
    setDraftLeaves([...doc.leaveDates]);
    setDraftSlots(doc.scheduleSlots.map((s) => ({ ...s })));
    setNewLeaveDate('');
    setFeedback(null);
  }, []);

  const canEditDoctor = useCallback(
    (doc: DoctorRecord) => {
      if (!user) return false;
      if (user.role === 'CLINIC_OWNER') return true;
      if (user.role === 'DOCTOR' && user.doctorProfileId === doc.id) return true;
      return false;
    },
    [user]
  );

  const handleSaveSchedule = async () => {
    if (!editingDoctor) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/doctors/${editingDoctor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consultationFee: Number(draftFee),
          slotDurationMin: Number(draftDuration),
          leaveDates: draftLeaves,
          scheduleSlots: draftSlots.map((s) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
            isAvailable: s.isAvailable,
          })),
        }),
      });
      if (!res.ok) {
        setFeedback(
          isAr
            ? 'لا تملك صلاحية تعديل هذا الجدول. بدّل الدور إلى مالك العيادة أو الطبيب المعني.'
            : 'Insufficient permissions. Switch role to Clinic Owner or the assigned Doctor.'
        );
        return;
      }
      const data = await res.json();
      setDoctors((prev) =>
        prev.map((d) => (d.id === editingDoctor.id ? data.doctor : d))
      );
      setEditingDoctor(null);
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo<ColumnDef<DoctorRecord>[]>(
    () => [
      {
        id: 'name',
        header: isAr ? 'الطبيب' : 'Physician',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? row.original.nameAr : row.original.nameEn}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr ? row.original.specialtyNameAr : row.original.specialtyNameEn} ·{' '}
              {row.original.roomNumber}
            </p>
          </div>
        ),
      },
      {
        id: 'schedule',
        header: isAr ? 'أيام الدوام' : 'Working Days',
        cell: ({ row }) => {
          const activeDays = row.original.scheduleSlots
            .filter((s) => s.isAvailable)
            .map((s) => (isAr ? DAY_NAMES[s.dayOfWeek].ar : DAY_NAMES[s.dayOfWeek].en));
          return (
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {activeDays.join(' · ')}
            </span>
          );
        },
      },
      {
        accessorKey: 'slotDurationMin',
        header: isAr ? 'مدة الكشفية' : 'Slot',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200">
            {row.original.slotDurationMin}m
          </span>
        ),
      },
      {
        accessorKey: 'consultationFee',
        header: isAr ? 'الكشفية' : 'Fee',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200">
            {row.original.consultationFee} SAR
          </span>
        ),
      },
      {
        id: 'leaves',
        header: isAr ? 'أيام الإجازات القادمة' : 'Scheduled Leaves',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs text-slate-600 dark:text-slate-400">
            {row.original.leaveDates.length > 0
              ? row.original.leaveDates.join(', ')
              : isAr
                ? 'لا توجد إجازات'
                : 'None'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: isAr ? 'إدارة الجدول' : 'Manage Roster',
        cell: ({ row }) => {
          const editable = canEditDoctor(row.original);
          return (
            <button
              type="button"
              onClick={() => openEditor(row.original)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                editable
                  ? 'bg-sky-600 text-white hover:bg-sky-700'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editable ? (isAr ? 'تعديل الدوام والإجازة' : 'Edit Schedule') : (isAr ? 'معاينة الجدول' : 'View Roster')}</span>
            </button>
          );
        },
      },
    ],
    [isAr, canEditDoctor, openEditor]
  );

  const table = useReactTable({
    data: doctors,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <DashboardShell
      breadcrumbAr="إدارة الأطباء وجداول الدوام والإجازات"
      breadcrumbEn="Doctors, Rosters & Leave Dates"
    >
      <div className="space-y-5">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {isAr
            ? 'أي تعديل على ساعات الدوام أو أيام الإجازات ينعكس فوراً على تقويم الحجز العام في /book لمنع حجز مواعيد خارج الدوام.'
            : 'Any update to weekly rosters or leave dates syncs immediately with /book slot availability.'}
        </p>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  {table.getHeaderGroups().map((hg) => (
                    <tr
                      key={hg.id}
                      className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 text-xs text-slate-600 dark:text-slate-400"
                    >
                      {hg.headers.map((header) => (
                        <th key={header.id} className="px-4 py-3.5 text-start font-semibold">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3.5 align-middle">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Schedule & Leave Editor Modal */}
      {editingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? editingDoctor.nameAr : editingDoctor.nameEn}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? editingDoctor.specialtyNameAr : editingDoctor.specialtyNameEn} ·{' '}
                  {editingDoctor.roomNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDoctor(null)}
                className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'مدة الجلسة (دقيقة)' : 'Slot Duration (min)'}
                  </label>
                  <select
                    value={draftDuration}
                    onChange={(e) => setDraftDuration(Number(e.target.value))}
                    className="font-mono-tabular h-10 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                  >
                    {[15, 20, 30, 45, 60].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'رسوم الكشفية (SAR)' : 'Consultation Fee (SAR)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    value={draftFee}
                    onChange={(e) => setDraftFee(Number(e.target.value))}
                    className="font-mono-tabular h-10 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
                  />
                </div>
              </div>

              {/* Weekly Roster Editor */}
              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                  {isAr ? 'ساعات الدوام الأسبوعية' : 'Weekly Working Hours'}
                </h3>
                <div className="space-y-2">
                  {draftSlots.map((slot, idx) => (
                    <div
                      key={slot.dayOfWeek}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                    >
                      <label className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 min-w-[90px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={slot.isAvailable}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraftSlots((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, isAvailable: checked } : item
                              )
                            );
                          }}
                          className="h-4 w-4 rounded accent-sky-600"
                        />
                        <span>
                          {isAr ? DAY_NAMES[slot.dayOfWeek].ar : DAY_NAMES[slot.dayOfWeek].en}
                        </span>
                      </label>

                      <div className="flex items-center gap-2 font-mono-tabular">
                        <input
                          type="time"
                          disabled={!slot.isAvailable}
                          value={slot.startTime}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftSlots((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, startTime: val } : item
                              )
                            );
                          }}
                          className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 disabled:opacity-40"
                        />
                        <span>—</span>
                        <input
                          type="time"
                          disabled={!slot.isAvailable}
                          value={slot.endTime}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftSlots((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, endTime: val } : item
                              )
                            );
                          }}
                          className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 disabled:opacity-40"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leave Dates Editor */}
              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                  <CalendarOff className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>{isAr ? 'أيام الإجازات المجدولة' : 'Scheduled Leave Dates'}</span>
                </h3>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={newLeaveDate}
                    onChange={(e) => setNewLeaveDate(e.target.value)}
                    className="font-mono-tabular h-10 flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newLeaveDate && !draftLeaves.includes(newLeaveDate)) {
                        setDraftLeaves((prev) => [...prev, newLeaveDate].sort());
                        setNewLeaveDate('');
                      }
                    }}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{isAr ? 'إضافة إجازة' : 'Add Leave'}</span>
                  </button>
                </div>
                {draftLeaves.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {draftLeaves.map((dt) => (
                      <li
                        key={dt}
                        className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 font-mono-tabular text-xs"
                      >
                        <span>{dt}</span>
                        <button
                          type="button"
                          onClick={() => setDraftLeaves((prev) => prev.filter((x) => x !== dt))}
                          className="text-rose-600 hover:text-rose-700 cursor-pointer"
                          aria-label={`Remove leave ${dt}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {feedback && (
                <p
                  role="alert"
                  className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200"
                >
                  {feedback}
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setEditingDoctor(null)}
                className="h-10 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
              {canEditDoctor(editingDoctor) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSchedule}
                  className="h-10 rounded-xl bg-sky-600 px-5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer disabled:opacity-60"
                >
                  {saving ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : (isAr ? 'حفظ التغييرات' : 'Save Changes')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
