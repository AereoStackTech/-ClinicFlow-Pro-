import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAppointment, listAppointments } from '@/lib/data-service';
import { getRequestUser, isStaffRole } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/prisma';
import type { AppointmentStatus } from '@/lib/types';

const createAppointmentSchema = z.object({
  specialtyId: z.string().min(2),
  doctorId: z.string().min(2),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
  patientName: z.string().min(2).max(120),
  patientPhone: z.string().min(7).max(25),
  patientEmail: z.string().email(),
  notes: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date') || undefined;
  const status = (searchParams.get('status') || undefined) as AppointmentStatus | undefined;

  if (user.role === 'PATIENT') {
    const appointments = await listAppointments({ patientId: user.id, date, status });
    return NextResponse.json({
      appointments,
      dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
    });
  }

  if (user.role === 'DOCTOR' && user.doctorProfileId) {
    const scope = searchParams.get('scope');
    const appointments = await listAppointments({
      doctorId: scope === 'all' ? undefined : user.doctorProfileId,
      date,
      status,
    });
    return NextResponse.json({
      appointments,
      dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
    });
  }

  if (isStaffRole(user.role)) {
    const appointments = await listAppointments({ date, status });
    return NextResponse.json({
      appointments,
      dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
    });
  }

  return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const user = await getRequestUser(req);
    const result = await createAppointment({
      ...parsed.data,
      patientId: user?.role === 'PATIENT' ? user.id : null,
    });

    if (!result.ok) {
      const status = result.error === 'SLOT_ALREADY_BOOKED' ? 409 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(
      {
        appointment: result.appointment,
        dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
