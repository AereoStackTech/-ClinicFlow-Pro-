import React from 'react';
import { LegalPageClient } from '@/components/legal-page-client';

export default function TermsPage() {
  return (
    <LegalPageClient
      titleAr="شروط الاستخدام"
      titleEn="Terms of Service"
      updatedAt="2026-11-20"
      sections={[
        {
          headingAr: '1. نطاق الاستخدام المصرح به',
          headingEn: '1. Authorized Evaluation Use',
          bodyAr:
            'يُتاح استخدام واجهات MedFlow ClinicOS لتقييم تجربة نظام إدارة العيادات السحابي وحجز المواعيد الرقمي. جميع الجداول والوصفات الطبية والأرقام المعروضة هي بيانات افتراضية بالكامل.',
          bodyEn:
            'MedFlow ClinicOS is provided for evaluating cloud clinic management and patient booking workflows. All physician listings, appointments, and sample prescriptions are entirely synthetic.',
        },
        {
          headingAr: '2. عدم تقديم استشارات طبية',
          headingEn: '2. No Clinical or Medical Advice',
          bodyAr:
            'لا يقدّم الموقع أي تشخيص أو علاج أو استشارة طبية حقيقية، كما أن تذاكر QR والوصفات PDF المنتجة داخل التطبيق مخصصة للاختبار التقني فقط.',
          bodyEn:
            'Nothing on this platform constitutes medical diagnosis, treatment, or clinical advice. Generated QR tickets and PDF prescriptions are solely for technical demonstration.',
        },
        {
          headingAr: '3. الربط المستقبلي بقاعدة بيانات Supabase',
          headingEn: '3. Self-Hosted Supabase PostgreSQL Deployment',
          bodyAr:
            'عند نشر الكود مع قاعدة بيانات Supabase PostgreSQL خاصة بالعيادة، يقع على عاتق المشغّل ضبط متغيرات البيئة الآمنة وسياسات الامتثال المحلية للقطاع الصحي.',
          bodyEn:
            'When self-hosted with a dedicated Supabase PostgreSQL database, the deploying organization is responsible for managing environment secrets and regional healthcare compliance.',
        },
      ]}
    />
  );
}
