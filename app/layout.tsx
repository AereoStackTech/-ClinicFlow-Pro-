import type { Metadata } from 'next';
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans_Arabic,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers';

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MedFlow ClinicOS — نظام إدارة العيادات وحجز المواعيد السحابي',
  description:
    'Independent Full-Stack Medical SaaS & Clinic Booking Concept by AereoStack — Cloud clinic operations, conflict-free appointment booking with QR tickets, 4-role RBAC dashboard, and bilingual AR/EN patient portal.',
  openGraph: {
    title: 'MedFlow ClinicOS — Cloud Clinic Operations & Booking',
    description:
      'Independent Full-Stack Medical SaaS & Clinic Booking Concept by AereoStack with 4-role RBAC, conflict-free QR booking, and bilingual AR/EN interface.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MedFlow ClinicOS — Cloud Clinic Operations & Booking',
    description:
      'Independent Full-Stack Medical SaaS & Clinic Booking Concept by AereoStack.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${ibmPlexArabic.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 antialiased selection:bg-sky-200 dark:selection:bg-sky-800"
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
