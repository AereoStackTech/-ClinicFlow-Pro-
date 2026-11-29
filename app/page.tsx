import React from 'react';
import { listDoctors, listSpecialties } from '@/lib/data-service';
import { HomePageClient } from '@/components/home-page-client';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [specialties, doctors] = await Promise.all([
    listSpecialties(),
    listDoctors(),
  ]);

  return <HomePageClient specialties={specialties} doctors={doctors} />;
}
