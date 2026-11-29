import React from 'react';
import { LegalPageClient } from '@/components/legal-page-client';

export default function PrivacyPage() {
  return (
    <LegalPageClient
      titleAr="سياسة الخصوصية وحماية البيانات"
      titleEn="Privacy & Data Protection Policy"
      updatedAt="2026-11-20"
      sections={[
        {
          headingAr: '1. طبيعة المنصة التجريبية (Portfolio Demo)',
          headingEn: '1. Portfolio Demonstration Scope',
          bodyAr:
            'تُعد MedFlow ClinicOS منصة عرض تقنية مستقلة ضمن محفظة أعمال AereoStack. في وضع العرض الافتراضي بدون قاعدة بيانات (Zero-Config Mode)، تُخزن بيانات الحجز التجريبية مؤقتاً في ذاكرة الخادم فقط ولا تُشارك مع أي طرف ثالث.',
          bodyEn:
            'MedFlow ClinicOS is an independent portfolio showcase by AereoStack. In Zero-Config Demo mode, bookings and edits are held strictly in ephemeral server memory for demonstration and are never shared with third parties.',
        },
        {
          headingAr: '2. عزل الصلاحيات وحماية الجلسات',
          headingEn: '2. Role Isolation & Session Security',
          bodyAr:
            'تخضع جميع المسارات الداخلية للتحقق الخادمي من هوية المستخدم ودوره (CLINIC_OWNER, DOCTOR, RECEPTIONIST, PATIENT)، كما تُشفّر كلمات المرور خادمياً باستخدام scrypt مع ملح عشوائي مستقل لكل حساب.',
          bodyEn:
            'All internal clinic and patient routes enforce server-side role verification (CLINIC_OWNER, DOCTOR, RECEPTIONIST, PATIENT). Account passwords are salted and hashed server-side using scrypt.',
        },
        {
          headingAr: '3. عدم إدخال بيانات طبية حقيقية',
          headingEn: '3. Do Not Submit Real Protected Health Information',
          bodyAr:
            'يرجى استخدام أسماء وأرقام هواتف افتراضية عند تجربة معالج الحجز أو بوابة المريض، إذ أن هذا النظام مخصص للعرض التقني وليس لتقديم رعاية طبية حقيقية.',
          bodyEn:
            'Please use synthetic names and phone numbers when evaluating the booking wizard or patient portal. This platform is a technical demonstration and not a live clinical service.',
        },
      ]}
    />
  );
}
