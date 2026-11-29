import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClinicWorkspace, updateClinicOnboarding } from '@/lib/data-service';
import { getRequestUser } from '@/lib/auth';

const onboardingSchema = z.object({
  nameAr: z.string().min(2).max(120),
  nameEn: z.string().min(2).max(120),
  currency: z.enum(['SAR', 'AED', 'USD', 'EUR', 'EGP', 'KWD']),
  workStartTime: z.string().regex(/^\d{2}:\d{2}$/),
  workEndTime: z.string().regex(/^\d{2}:\d{2}$/),
  workingDays: z.array(z.enum(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'])).min(1),
  defaultSlotMinutes: z.number().int().min(15).max(60),
  defaultFee: z.number().min(0).max(5000),
});

export async function GET() {
  const clinic = await getClinicWorkspace();
  return NextResponse.json({ clinic });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  if (user.role !== 'CLINIC_OWNER') {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const clinic = await updateClinicOnboarding(parsed.data);
    return NextResponse.json({ clinic });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
