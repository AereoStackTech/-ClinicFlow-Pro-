import React from 'react';
import { LegalPageClient } from '@/components/legal-page-client';

export default function RefundPage() {
  return (
    <LegalPageClient
      titleAr="سياسة الإلغاء والاسترجاع"
      titleEn="Cancellation & Refund Policy"
      updatedAt="2026-11-20"
      sections={[
        {
          headingAr: '1. الاشتراكات التجريبية (لا يوجد تحصيل مالي)',
          headingEn: '1. Portfolio Concept — No Live Billing',
          bodyAr:
            'بما أن MedFlow ClinicOS نموذج عرض تقني مستقل، لا يتم تحصيل أي مبالغ مالية أو بيانات بطاقات بنكية عبر صفحة الباقات أو معالج الحجز.',
          bodyEn:
            'Because MedFlow ClinicOS is an independent portfolio concept, no real payments or bank card charges are processed through the pricing or booking pages.',
        },
        {
          headingAr: '2. سياسة إعادة جدولة مواعيد العيادات النموذجية',
          headingEn: '2. Standard Clinic Rescheduling Policy Model',
          bodyAr:
            'في نموذج التشغيل المصمم للعيادات، يمكن للمريض إعادة جدولة موعده مجاناً من بوابة المريض قبل الموعد بمدة كافية طالما توفر توقيت بديل شاغر لدى نفس الطبيب.',
          bodyEn:
            'In the modeled clinic workflow, patients may reschedule confirmed bookings at no fee through the Patient Portal whenever an open slot is available with their physician.',
        },
        {
          headingAr: '3. باقات SaaS السحابية للعيادات',
          headingEn: '3. Cloud SaaS Subscription Policy Model',
          bodyAr:
            'في النسخة الإنتاجية المستهدفة، تُدار اشتراكات Solo Clinic و Multi-Doctor Center و Hospital Enterprise بفوترة شهرية أو سنوية قابلة للترقية أو الإلغاء قبل دورة التجديد التالية.',
          bodyEn:
            'In the modeled B2B SaaS subscription structure, Solo Clinic, Multi-Doctor Center, and Hospital Enterprise plans support monthly or annual billing cycles with upgrades or cancellations before renewal.',
        },
      ]}
    />
  );
}
