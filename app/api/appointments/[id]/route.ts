import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { listAppointments, updateAppointment } from '@/lib/data-service';
import { getRequestUser, isStaffRole } from '@/lib/auth';

const patchAppointmentSchema = z.object({
  status: z
    .enum(['PENDING', 'CONFIRMED', 'WAITING', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED'])
    .optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { id } = await context.params;
  const all = await listAppointments();
  const target = all.find((a) => a.id === id);
  if (!target) {
    return NextResponse.json({ error: 'APPOINTMENT_NOT_FOUND' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = patchAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Patients can only reschedule or cancel their own appointments
    if (user.role === 'PATIENT') {
      if (target.patientId !== user.id) {
        return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
      }
      if (
        parsed.data.status &&
        parsed.data.status !== 'CANCELLED' &&
        parsed.data.status !== 'CONFIRMED'
      ) {
        return NextResponse.json({ error: 'FORBIDDEN_STATUS_TRANSITION' }, { status: 403 });
      }
    } else if (!isStaffRole(user.role)) {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }

    const result = await updateAppointment(id, parsed.data);
    if (!result.ok) {
      const code = result.error === 'SLOT_ALREADY_BOOKED' ? 409 : 400;
      return NextResponse.json({ error: result.error }, { status: code });
    }

    return NextResponse.json({ appointment: result.appointment });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
