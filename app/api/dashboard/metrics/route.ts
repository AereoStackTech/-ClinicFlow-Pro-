import { NextRequest, NextResponse } from 'next/server';
import { getDashboardMetrics } from '@/lib/data-service';
import { getRequestUser, isStaffRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  const metrics = await getDashboardMetrics();
  return NextResponse.json(metrics);
}
