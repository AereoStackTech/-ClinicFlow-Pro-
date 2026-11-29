import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDoctorById, updateDoctorSchedule } from '@/lib/data-service';
import { getRequestUser } from '@/lib/auth';

const updateDoctorSchema = z.object({
  slotDurationMin: z.number().int().min(15).max(90).optional(),
  consultationFee: z.number().min(0).max(10000).optional(),
  isActive: z.boolean().optional(),
  leaveDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  scheduleSlots: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        isAvailable: z.boolean(),
      })
    )
    .optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const doctor = await getDoctorById(id);
  if (!doctor) {
    return NextResponse.json({ error: 'DOCTOR_NOT_FOUND' }, { status: 404 });
  }
  return NextResponse.json({ doctor });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { id } = await context.params;
  const canEdit =
    user.role === 'CLINIC_OWNER' ||
    (user.role === 'DOCTOR' && user.doctorProfileId === id);

  if (!canEdit) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateDoctorSchedule(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'DOCTOR_NOT_FOUND' }, { status: 404 });
    }

    return NextResponse.json({ doctor: updated });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
