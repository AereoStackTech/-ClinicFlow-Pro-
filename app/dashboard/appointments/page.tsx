'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Download,
  Search,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard-shell';
import { EmptyState, TableSkeleton } from '@/components/ui-states';
import { useApp } from '@/components/providers';
import { STATUS_LABELS } from '@/lib/i18n';
import type { AppointmentRecord, AppointmentStatus } from '@/lib/types';

const STATUS_TABS: Array<'ALL' | AppointmentStatus> = [
  'ALL',
  'CONFIRMED',
  'WAITING',
  'IN_CONSULTATION',
  'COMPLETED',
  'CANCELLED',
];

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function DashboardAppointmentsPage() {
  const { locale, user, authFetch } = useApp();
  const isAr = locale === 'ar';

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role === 'PATIENT') return;
    let active = true;
    authFetch('/api/appointments?scope=all')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, authFetch]);

  const handleStatusChange = useCallback(
    async (id: string, nextStatus: AppointmentStatus) => {
      setUpdatingId(id);
      try {
        const res = await authFetch(`/api/appointments/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (res.ok) {
          const data = await res.json();
          setAppointments((prev) =>
            prev.map((a) => (a.id === id ? data.appointment : a))
          );
        }
      } finally {
        setUpdatingId(null);
      }
    },
    [authFetch]
  );

  const filteredData = useMemo(() => {
    return appointments.filter((apt) => {
      if (statusFilter !== 'ALL' && apt.status !== statusFilter) return false;
      if (globalFilter.trim()) {
        const q = globalFilter.trim().toLowerCase();
        const haystack = [
          apt.referenceCode,
          apt.patientName,
          apt.patientPhone,
          apt.doctorNameAr,
          apt.doctorNameEn,
          apt.specialtyNameAr,
          apt.specialtyNameEn,
          apt.date,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [appointments, statusFilter, globalFilter]);

  const columns = useMemo<ColumnDef<AppointmentRecord>[]>(
    () => [
      {
        accessorKey: 'referenceCode',
        header: isAr ? 'المرجع' : 'Ref',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200">
            {row.original.referenceCode}
          </span>
        ),
      },
      {
        accessorKey: 'patientName',
        header: isAr ? 'المريض' : 'Patient',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {row.original.patientName}
            </p>
            <p className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              {row.original.patientPhone}
            </p>
          </div>
        ),
      },
      {
        id: 'doctor',
        accessorFn: (row) => (isAr ? row.doctorNameAr : row.doctorNameEn),
        header: isAr ? 'الطبيب والتخصص' : 'Doctor & Specialty',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-900 dark:text-slate-100">
              {isAr ? row.original.doctorNameAr : row.original.doctorNameEn}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr ? row.original.specialtyNameAr : row.original.specialtyNameEn} ·{' '}
              {row.original.doctorRoom}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'date',
        header: isAr ? 'التاريخ والساعة' : 'Date & Time',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
            {row.original.date} · {row.original.timeSlot}
          </span>
        ),
      },
      {
        accessorKey: 'fee',
        header: isAr ? 'الكشفية' : 'Fee',
        cell: ({ row }) => (
          <span className="font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
            {row.original.fee} {row.original.currency}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: isAr ? 'الحالة' : 'Status',
        cell: ({ row }) => {
          const st = STATUS_LABELS[row.original.status];
          return (
            <span
              className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${st.colorClass}`}
            >
              {isAr ? st.ar : st.en}
            </span>
          );
        },
      },
      {
        id: 'quickActions',
        header: isAr ? 'تحديث الحالة بنقرة واحدة' : '1-Click Status Update',
        enableSorting: false,
        cell: ({ row }) => {
          const apt = row.original;
          const busy = updatingId === apt.id;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {apt.status !== 'WAITING' && apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(apt.id, 'WAITING')}
                  className="h-7 rounded-md border border-amber-300 dark:border-amber-700 px-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isAr ? 'قيد الانتظار' : 'Waiting'}
                </button>
              )}
              {apt.status !== 'IN_CONSULTATION' && apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(apt.id, 'IN_CONSULTATION')}
                  className="h-7 rounded-md border border-indigo-300 dark:border-indigo-700 px-2 text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isAr ? 'داخل العيادة' : 'In Room'}
                </button>
              )}
              {apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(apt.id, 'COMPLETED')}
                  className="h-7 rounded-md bg-emerald-600 px-2 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isAr ? 'مكتمل' : 'Complete'}
                </button>
              )}
              {apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(apt.id, 'CANCELLED')}
                  className="h-7 rounded-md border border-rose-200 dark:border-rose-800 px-2 text-[11px] font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [isAr, updatingId, handleStatusChange]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  const handleExportCsv = () => {
    const headers = [
      'Reference',
      'Patient',
      'Phone',
      'Email',
      'Specialty',
      'Doctor',
      'Room',
      'Date',
      'Time',
      'Fee',
      'Currency',
      'Status',
    ];
    const rows = filteredData.map((a) => [
      a.referenceCode,
      a.patientName,
      a.patientPhone,
      a.patientEmail,
      isAr ? a.specialtyNameAr : a.specialtyNameEn,
      isAr ? a.doctorNameAr : a.doctorNameEn,
      a.doctorRoom,
      a.date,
      a.timeSlot,
      a.fee,
      a.currency,
      a.status,
    ]);
    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((line) => line.map(escapeCsvCell).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medflow-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      breadcrumbAr="إدارة المواعيد وطابور الاستقبال"
      breadcrumbEn="Appointments & Reception Queue"
      action={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
        </button>
      }
    >
      <div className="space-y-5">
        {/* Toolbar: Search & Status Segmented Filter */}
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث بالاسم، الرقم المرجعي، الطبيب...'
                  : 'Search patient, reference code, doctor...'
              }
              className="h-10 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 ps-9 pe-3 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab === 'ALL'
                  ? isAr
                    ? 'الكل'
                    : 'All'
                  : isAr
                    ? STATUS_LABELS[tab].ar
                    : STATUS_LABELS[tab].en}
              </button>
            ))}
          </div>
        </div>

        {/* TanStack Table */}
        {loading ? (
          <TableSkeleton rows={7} />
        ) : filteredData.length === 0 ? (
          <EmptyState
            title={isAr ? 'لا توجد مواعيد مطابقة للبحث' : 'No Matching Appointments'}
            description={
              isAr
                ? 'جرّب تغيير حالة الفلترة أو مسح نص البحث لعرض جميع حجوزات العيادة.'
                : 'Try clearing the search query or selecting another status filter to view appointments.'
            }
            action={
              <button
                type="button"
                onClick={() => {
                  setGlobalFilter('');
                  setStatusFilter('ALL');
                }}
                className="h-10 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
              </button>
            }
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-sm">
                <thead>
                  {table.getHeaderGroups().map((hg) => (
                    <tr
                      key={hg.id}
                      className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 text-xs text-slate-600 dark:text-slate-400"
                    >
                      {hg.headers.map((header) => (
                        <th key={header.id} className="px-4 py-3.5 text-start font-semibold">
                          {header.isPlaceholder ? null : header.column.getCanSort() ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              <ArrowUpDown className="h-3 w-3 opacity-60" />
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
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

            {/* Pagination Footer */}
            <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono-tabular">
                {isAr
                  ? `عرض ${table.getRowModel().rows.length} من ${filteredData.length} موعد`
                  : `Showing ${table.getRowModel().rows.length} of ${filteredData.length} appointments`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                  className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 px-3 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  {isAr ? 'السابق' : 'Prev'}
                </button>
                <button
                  type="button"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                  className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 px-3 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  {isAr ? 'التالي' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
