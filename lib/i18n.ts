import type { AppointmentStatus, Locale, UserRole } from './types';

export const STATUS_LABELS: Record<AppointmentStatus, { ar: string; en: string; colorClass: string }> = {
  PENDING: {
    ar: 'بانتظار التأكيد',
    en: 'Pending',
    colorClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60',
  },
  CONFIRMED: {
    ar: 'مؤكد',
    en: 'Confirmed',
    colorClass: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60',
  },
  WAITING: {
    ar: 'في الانتظار',
    en: 'Waiting',
    colorClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60',
  },
  IN_CONSULTATION: {
    ar: 'داخل العيادة',
    en: 'In Consultation',
    colorClass: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800/60',
  },
  COMPLETED: {
    ar: 'مكتمل',
    en: 'Completed',
    colorClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60',
  },
  CANCELLED: {
    ar: 'ملغي',
    en: 'Cancelled',
    colorClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60',
  },
};

export const ROLE_META: Record<
  UserRole,
  {
    labelAr: string;
    labelEn: string;
    descAr: string;
    descEn: string;
    defaultPath: string;
    email: string;
  }
> = {
  CLINIC_OWNER: {
    labelAr: 'مالك العيادة',
    labelEn: 'Clinic Owner',
    descAr: 'صلاحية كاملة للمؤشرات، إعداد العيادة، الأطباء، والمواعيد',
    descEn: 'Full access to KPIs, clinic setup, doctors, and appointments',
    defaultPath: '/dashboard',
    email: 'owner@medflow.demo',
  },
  DOCTOR: {
    labelAr: 'طبيب مختص',
    labelEn: 'Doctor',
    descAr: 'متابعة جدول المواعيد اليومي وتعديل ساعات الدوام والإجازات',
    descEn: 'Daily patient queue, appointment status, and own schedule',
    defaultPath: '/dashboard/appointments',
    email: 'doctor@medflow.demo',
  },
  RECEPTIONIST: {
    labelAr: 'موظف استقبال',
    labelEn: 'Receptionist',
    descAr: 'تنظيم طابور الانتظار، تأكيد الحجوزات، وتصدير تقارير CSV',
    descEn: 'Front-desk check-in, queue status updates, and CSV exports',
    defaultPath: '/dashboard/appointments',
    email: 'reception@medflow.demo',
  },
  PATIENT: {
    labelAr: 'مريض',
    labelEn: 'Patient',
    descAr: 'استعراض المواعيد القادمة، إعادة الجدولة، وتحميل الوصفات PDF',
    descEn: 'View upcoming bookings, reschedule visits, download PDF Rx',
    defaultPath: '/patient',
    email: 'patient@medflow.demo',
  },
};

export const DAY_NAMES: Array<{ ar: string; en: string; code: string }> = [
  { ar: 'الأحد', en: 'Sun', code: 'SUN' },
  { ar: 'الاثنين', en: 'Mon', code: 'MON' },
  { ar: 'الثلاثاء', en: 'Tue', code: 'TUE' },
  { ar: 'الأربعاء', en: 'Wed', code: 'WED' },
  { ar: 'الخميس', en: 'Thu', code: 'THU' },
  { ar: 'الجمعة', en: 'Fri', code: 'FRI' },
  { ar: 'السبت', en: 'Sat', code: 'SAT' },
];

export const DICT = {
  ar: {
    brand: 'MedFlow ClinicOS',
    brandSub: 'ميدفلو كلينيك أو إس',
    nav: {
      specialties: 'التخصصات',
      pricing: 'الباقات',
      blog: 'المدونة الطبية',
      changelog: 'التحديثات',
      dashboard: 'لوحة التحكم',
      patientPortal: 'بوابة المريض',
      login: 'دخول',
      bookNow: 'احجز موعداً',
    },
    hero: {
      kicker: 'نموذج عرض مستقل لنظام SaaS طبي سحابي — محفظة أعمال AereoStack',
      headline: 'إدارة العيادات وحجز المواعيد بدقة طبية هادئة وبلا تضارب.',
      subheadline:
        'منصة سحابية متكاملة تجمع بين بوابة حجز فورية للمرضى بتذاكر QR، ولوحة تشغيل ذكية للعيادات متعددة التخصصات والأطباء والاستقبال.',
      primaryCta: 'ابدأ حجز موعد',
      secondaryCta: 'معاينة لوحة التحكم فوراً',
      searchTitle: 'ابحث عن طبيبك واحجز الموعد المتاح فوراً',
      specialtyLabel: 'التخصص الطبي',
      allSpecialties: 'جميع التخصصات',
      doctorLabel: 'الطبيب',
      allDoctors: 'أي طبيب متاح',
      dateLabel: 'تاريخ الزيارة',
      searchAction: 'عرض المواعيد المتاحة',
    },
    trust: [
      { value: '0%', label: 'تضارب في المواعيد عبر قفل الساعات الآلي' },
      { value: '< 45 ثانية', label: 'متوسط زمن إتمام الحجز وإصدار تذكرة QR' },
      { value: '4 أدوار', label: 'صلاحيات مخصصة للمالك، الطبيب، الاستقبال، والمريض' },
      { value: '100% فوري', label: 'تشغيل تجريبي جاهز ببيانات ذاكرة + دعم Supabase PostgreSQL' },
    ],
    bento: {
      heading: 'أربع طبقات مترابطة تنقل العيادة من الجداول الورقية إلى التشغيل السحابي',
      subheading: 'كل واجهة مصممة لحل احتكاك تشغيلي حقيقي في العيادات اليومية.',
      items: [
        {
          index: '01',
          title: 'محرك حجز يمنع التضارب تلقائياً',
          description:
            'يعرض التقويم الساعات المتاحة فعلياً وفق جدول دوام كل طبيب وإجازاته، ويغلق أي ساعة محجوزة فور تأكيدها مع إصدار تذكرة رقمية برمز QR ومشاركة مباشرة عبر واتساب.',
          metric: 'تغطية فورية لـ 6 تخصصات وفترات 15–60 دقيقة',
        },
        {
          index: '02',
          title: 'لوحة مؤشرات العيادة الحية (KPIs)',
          description:
            'راقب حجوزات اليوم، المرضى في قاعة الانتظار، الإيرادات اليومية، ونسبة إشغال الغرف في شاشة واحدة منظمة.',
          metric: 'تحديث لحظي مع رسوم بيانية أسبوعية وتفصيلية',
        },
        {
          index: '03',
          title: 'جداول استقبال متقدمة وتصدير CSV',
          description:
            'بحث فوري، فلترة حسب الحالة، تحديث حالة المريض من الانتظار إلى داخل العيادة ثم مكتمل بنقرة واحدة، وتصدير تقارير الاستقبال بصيغة CSV.',
          metric: 'مبنية على TanStack Table لسرعة الفرز والتصفية',
        },
        {
          index: '04',
          title: 'بوابة المريض والوصفات الرقمية PDF',
          description:
            'يتابع المريض مواعيده القادمة، يعيد جدولة الموعد وفق الأوقات الشاغرة، ويحمل وصفاته الطبية المنسقة بصيغة PDF بنقرة واحدة.',
          metric: 'استقلالية كاملة للمريض وتقليل اتصالات الاستقبال',
        },
      ],
    },
    directory: {
      heading: 'دليل التخصصات والأطباء',
      subheading: 'استعرض التخصصات الطبية واختر الطبيب المناسب للانتقال مباشرة إلى تقويم المواعيد المتاحة.',
      allFilter: 'الكل',
      yearsExp: 'سنة خبرة',
      room: 'عيادة',
      bookDoctor: 'حجز موعد',
      consultationFee: 'الكشفية',
    },
    testimonials: {
      heading: 'كيف يغيّر النظام إيقاع العمل اليومي في العيادة؟',
      subheading: 'نماذج تقييم افتراضية تجسد أثر الأتمتة على فرق التشغيل وتجربة المريض (بيانات عرض تقني).',
      items: [
        {
          quote:
            'قبل التحول الرقمي كانت مكالمات تعديل المواعيد تستهلك نصف وقت الاستقبال. مع قفل الساعات الآلي وتذكرة QR انخفض التضارب إلى الصفر خلال أول أسبوعين.',
          name: 'أ. خالد المنصور',
          role: 'مدير تشغيل افتراضي — مجمع ميدفلو الطبي (بيانات عرض)',
          outcome: 'انخفاض مكالمات التأكيد بنسبة 64% خلال 30 يوماً',
        },
        {
          quote:
            'واجهة جدول الطبيب تتيح لي تعديل أيام الإجازة ومدة الكشفية مباشرة دون الرجوع للدعم الفني، مما يحافظ على انتظام قائمة المرضى يومياً.',
          name: 'د. طارق السالم',
          role: 'استشاري قلب افتراضي — بيانات عرض تقني',
          outcome: 'رفع نسبة الالتزام بوقت الجلسة إلى 96%',
        },
        {
          quote:
            'تمكنت من حجز موعدي خلال أقل من دقيقة من الهاتف، وحفظت تذكرة QR مباشرة على واتساب، ثم حمّلت الوصفة الطبية بصيغة PDF بعد الزيارة.',
          name: 'عمر العتيبي',
          role: 'مريض تجريبي — بوابة المريض',
          outcome: 'إتمام الحجز وإعادة الجدولة ذاتياً دون انتظار هاتفي',
        },
      ],
    },
    ctaBand: {
      heading: 'جرّب النظام كاملاً الآن بجميع الصلاحيات الأربعة دون إنشاء حساب',
      body: 'انتقل إلى صفحة الدخول واستخدم مبدّل الأدوار الفوري لاستكشاف لوحة مالك العيادة، الطبيب، الاستقبال، وبوابة المريض.',
      primary: 'تجربة الأدوار الأربعة',
      secondary: 'استعراض الباقات والتسعير',
    },
    footer: {
      disclaimerTitle: 'إشعار مشروع محفظة أعمال (Portfolio Concept)',
      disclaimerBody:
        'MedFlow ClinicOS مشروع نموذجي مستقل للعرض التقني ضمن محفظة أعمال AereoStack. لا يمثل موقعاً رسمياً لأي عيادة أو مستشفى قائم، وجميع أسماء الأطباء والمرضى والوصفات والإحصائيات افتراضية بالكامل ولا تشكل استشارة أو ادعاءً طبياً.',
      productCol: 'المنصة',
      resourcesCol: 'المحتوى والتحديثات',
      legalCol: 'القانونية',
      links: {
        book: 'حجز موعد عام',
        pricing: 'الباقات والتسعير',
        onboarding: 'إعداد عيادة جديدة',
        login: 'الدخول التجريبي (4 أدوار)',
        blog: 'المدونة الطبية (MDX)',
        changelog: 'سجل التحديثات',
        dashboard: 'لوحة التحكم',
        patient: 'بوابة المريض',
        privacy: 'سياسة الخصوصية',
        terms: 'شروط الاستخدام',
        refund: 'سياسة الاسترجاع',
      },
      rights: '© 2026 MedFlow ClinicOS — نموذج عرض تقني مستقل من تطوير AereoStack.',
    },
  },
  en: {
    brand: 'MedFlow ClinicOS',
    brandSub: 'Clinic Operations & Booking',
    nav: {
      specialties: 'Specialties',
      pricing: 'Pricing',
      blog: 'Medical Blog',
      changelog: 'Changelog',
      dashboard: 'Dashboard',
      patientPortal: 'Patient Portal',
      login: 'Sign In',
      bookNow: 'Book Visit',
    },
    hero: {
      kicker: 'Independent Medical SaaS Portfolio Concept — AereoStack Showcase',
      headline: 'Calm, conflict-free clinic operations and instant patient booking.',
      subheadline:
        'A full-stack cloud platform unifying instant QR appointment booking for patients with live KPIs, reception queues, and physician scheduling for modern multi-specialty clinics.',
      primaryCta: 'Book Appointment',
      secondaryCta: 'Preview Live Dashboard',
      searchTitle: 'Find a specialist and reserve an open time slot',
      specialtyLabel: 'Medical Specialty',
      allSpecialties: 'All Specialties',
      doctorLabel: 'Physician',
      allDoctors: 'Any Available Doctor',
      dateLabel: 'Preferred Date',
      searchAction: 'View Open Slots',
    },
    trust: [
      { value: '0%', label: 'Double-bookings via real-time slot locking' },
      { value: '< 45s', label: 'Average patient booking time to QR ticket' },
      { value: '4 Roles', label: 'Granular RBAC for Owner, Doctor, Reception & Patient' },
      { value: 'Zero-Config', label: 'Runs immediately in-memory + auto-connects to Supabase PostgreSQL' },
    ],
    bento: {
      heading: 'Four connected layers replacing phone logs and paper schedules',
      subheading: 'Every screen solves a concrete operational bottleneck across reception, physicians, and patients.',
      items: [
        {
          index: '01',
          title: 'Conflict-Free Booking Engine & QR Tickets',
          description:
            'Automatically calculates open hours from each doctor’s weekly roster and leave dates, locks reserved slots instantly, and issues a printable QR ticket with 1-tap WhatsApp sharing.',
          metric: 'Supports 6 specialties & 15–60 min consultation intervals',
        },
        {
          index: '02',
          title: 'Live Clinic KPI Command Center',
          description:
            'Track today’s scheduled visits, waiting room count, daily revenue, and room occupancy rate inside a clean single-elevation interface.',
          metric: 'Interactive weekly revenue & specialty occupancy charts',
        },
        {
          index: '03',
          title: 'Reception Queue Tables & CSV Export',
          description:
            'Powered by TanStack Table with instant search, status filtering, 1-click check-in progression (Waiting → In Consultation → Completed), and instant CSV reporting.',
          metric: 'Built for front-desk speed on desktop and tablet',
        },
        {
          index: '04',
          title: 'Patient Self-Service & PDF Prescriptions',
          description:
            'Patients review upcoming visits, reschedule against live doctor availability, and download structured clinical prescriptions as crisp PDF documents.',
          metric: 'Reduces inbound reception rescheduling calls',
        },
      ],
    },
    directory: {
      heading: 'Specialties & Physician Directory',
      subheading: 'Filter by clinical department and jump straight into live slot selection for any doctor.',
      allFilter: 'All',
      yearsExp: 'yrs exp',
      room: 'Room',
      bookDoctor: 'Book Slot',
      consultationFee: 'Fee',
    },
    testimonials: {
      heading: 'Designed around real clinic reception and patient journeys',
      subheading: 'Synthetic scenario feedback illustrating operational impact (Portfolio demonstration data).',
      items: [
        {
          quote:
            'Phone rescheduling used to consume half our front desk morning. Automatic slot locking and QR tickets eliminated overlapping bookings within the first two weeks.',
          name: 'Khalid Al-Mansour',
          role: 'Sample Clinic Director — MedFlow Specialty Center (Demo)',
          outcome: '64% fewer manual confirmation calls in 30 days',
        },
        {
          quote:
            'Adjusting my consultation duration and upcoming leave dates directly from the doctors panel keeps my daily queue accurate without IT intervention.',
          name: 'Dr. Tariq Al-Salem',
          role: 'Sample Consultant Cardiologist — Demo Profile',
          outcome: '96% on-time consultation adherence across sessions',
        },
        {
          quote:
            'I booked from my phone in under a minute, sent my QR ticket to WhatsApp, and downloaded my PDF prescription from the patient portal right after the visit.',
          name: 'Omar Al-Otaibi',
          role: 'Sample Patient — Patient Portal Demo',
          outcome: 'End-to-end self-service booking & rescheduling',
        },
      ],
    },
    ctaBand: {
      heading: 'Explore all four RBAC roles immediately—no signup required',
      body: 'Open the sign-in screen and switch between Clinic Owner, Doctor, Receptionist, and Patient workspaces in one click.',
      primary: 'Launch 4-Role Demo',
      secondary: 'View Clinic Plans',
    },
    footer: {
      disclaimerTitle: 'Independent Portfolio Concept Disclaimer',
      disclaimerBody:
        'MedFlow ClinicOS is an independent technical showcase built for the AereoStack portfolio. It does not represent any real clinic or hospital. All physician profiles, patients, prescriptions, and statistics are 100% synthetic demonstration data and do not constitute medical advice.',
      productCol: 'Platform',
      resourcesCol: 'Resources',
      legalCol: 'Legal',
      links: {
        book: 'Public Booking Wizard',
        pricing: 'Clinic Pricing',
        onboarding: 'Clinic Onboarding',
        login: '4-Role Demo Sign In',
        blog: 'Medical Blog (MDX)',
        changelog: 'Changelog',
        dashboard: 'Clinic Dashboard',
        patient: 'Patient Portal',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service',
        refund: 'Refund Policy',
      },
      rights: '© 2026 MedFlow ClinicOS — Independent Portfolio Concept by AereoStack.',
    },
  },
} as const;

export function getCopy(locale: Locale) {
  return DICT[locale];
}
