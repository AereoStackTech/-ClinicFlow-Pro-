import { NextRequest, NextResponse } from 'next/server';
import { listPrescriptions } from '@/lib/data-service';
import { getRequestUser, isStaffRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  if (user.role === 'PATIENT') {
    const prescriptions = await listPrescriptions(user.id);
    return NextResponse.json({ prescriptions });
  }

  if (isStaffRole(user.role)) {
    const prescriptions = await listPrescriptions();
    return NextResponse.json({ prescriptions });
  }

  return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
}
