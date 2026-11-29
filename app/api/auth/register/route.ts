import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { registerUserAccount } from '@/lib/data-service';
import { signSessionToken } from '@/lib/auth';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  nameAr: z.string().min(2).max(120),
  nameEn: z.string().min(2).max(120).optional(),
  phone: z.string().min(7).max(25),
  role: z.enum(['CLINIC_OWNER', 'PATIENT']).default('PATIENT'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await registerUserAccount({
      email: parsed.data.email,
      password: parsed.data.password,
      nameAr: parsed.data.nameAr,
      nameEn: parsed.data.nameEn || parsed.data.nameAr,
      phone: parsed.data.phone,
      role: parsed.data.role,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const token = signSessionToken(result.user);
    return NextResponse.json({ user: result.user, token }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
