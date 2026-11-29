import { NextRequest, NextResponse } from 'next/server';
import { getAvailableTimeSlots, listDoctors } from '@/lib/data-service';
import { isDatabaseConfigured } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const specialtyId = searchParams.get('specialtyId') || undefined;
  const doctorId = searchParams.get('doctorId');
  const date = searchParams.get('date');

  if (doctorId && date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'INVALID_DATE_FORMAT' }, { status: 400 });
    }
    const availability = await getAvailableTimeSlots(doctorId, date);
    return NextResponse.json({
      ...availability,
      dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
    });
  }

  const doctors = await listDoctors(specialtyId);
  return NextResponse.json({
    doctors,
    dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
  });
}
