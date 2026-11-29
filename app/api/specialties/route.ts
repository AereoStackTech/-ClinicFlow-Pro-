import { NextResponse } from 'next/server';
import { listSpecialties } from '@/lib/data-service';
import { isDatabaseConfigured } from '@/lib/prisma';

export async function GET() {
  const specialties = await listSpecialties();
  return NextResponse.json({
    specialties,
    dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
  });
}
