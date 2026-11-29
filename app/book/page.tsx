import React, { Suspense } from 'react';
import { listDoctors, listSpecialties } from '@/lib/data-service';
import { BookingWizardClient } from '@/components/booking-wizard-client';

export const dynamic = 'force-dynamic';

export default async function BookPage() {
  const [specialties, doctors] = await Promise.all([
    listSpecialties(),
    listDoctors(),
  ]);

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]" />}>
      <BookingWizardClient specialties={specialties} doctors={doctors} />
    </Suspense>
  );
}
