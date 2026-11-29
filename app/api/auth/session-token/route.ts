import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  authenticateCredentials,
  findDemoUserByRole,
  getRequestUser,
  signSessionToken,
} from '@/lib/auth';
import type { UserRole } from '@/lib/types';

const loginSchema = z.union([
  z.object({
    mode: z.literal('demo'),
    role: z.enum(['CLINIC_OWNER', 'DOCTOR', 'RECEPTIONIST', 'PATIENT']),
  }),
  z.object({
    mode: z.literal('credentials'),
    email: z.string().email(),
    password: z.string().min(6),
  }),
]);

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    googleOAuthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'INVALID_PAYLOAD', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    let user = null;
    if (parsed.data.mode === 'demo') {
      user = findDemoUserByRole(parsed.data.role as UserRole);
    } else {
      user = authenticateCredentials(parsed.data.email, parsed.data.password);
    }

    if (!user) {
      return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    const token = signSessionToken(user);
    return NextResponse.json({ user, token }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
