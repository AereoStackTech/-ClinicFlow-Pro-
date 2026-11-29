export type Locale = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';

export type UserRole = 'CLINIC_OWNER' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'WAITING'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED';

export type PlanTier = 'SOLO_CLINIC' | 'MULTI_DOCTOR_CENTER' | 'HOSPITAL_ENTERPRISE';

export interface SessionUser {
  id: string;
  email: string;
  nameAr: string;
  nameEn: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  clinicId?: string;
  doctorProfileId?: string;
}

export interface ClinicWorkspaceRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  currency: string;
  timezone: string;
  workStartTime: string;
  workEndTime: string;
  workingDays: string[];
  defaultSlotMinutes: number;
  defaultFee: number;
  phone: string;
  addressAr: string;
  addressEn: string;
  onboardingCompleted: boolean;
}

export interface SpecialtyRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconName: string;
  doctorCount?: number;
}

export interface ScheduleSlotRecord {
  id: string;
  doctorId: string;
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface DoctorRecord {
  id: string;
  userId: string;
  specialtyId: string;
  specialtyNameAr: string;
  specialtyNameEn: string;
  nameAr: string;
  nameEn: string;
  email: string;
  titleAr: string;
  titleEn: string;
  bioAr: string;
  bioEn: string;
  yearsExperience: number;
  consultationFee: number;
  slotDurationMin: number;
  roomNumber: string;
  rating: number;
  reviewCount: number;
  avatarUrl: string | null;
  isActive: boolean;
  leaveDates: string[];
  scheduleSlots: ScheduleSlotRecord[];
}

export interface AppointmentRecord {
  id: string;
  referenceCode: string;
  clinicId: string;
  specialtyId: string;
  specialtyNameAr: string;
  specialtyNameEn: string;
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  doctorRoom: string;
  patientId: string | null;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  durationMin: number;
  fee: number;
  currency: string;
  status: AppointmentStatus;
  notes: string;
  createdAt: string;
}

export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequencyAr: string;
  frequencyEn: string;
  durationAr: string;
  durationEn: string;
}

export interface MedicalPrescriptionRecord {
  id: string;
  code: string;
  appointmentId: string | null;
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  doctorTitleAr: string;
  doctorTitleEn: string;
  specialtyNameAr: string;
  specialtyNameEn: string;
  patientId: string;
  patientNameAr: string;
  patientNameEn: string;
  diagnosisAr: string;
  diagnosisEn: string;
  medications: PrescriptionMedication[];
  notesAr: string;
  notesEn: string;
  issuedAt: string;
}

export interface DashboardMetrics {
  todayBookings: number;
  patientsWaiting: number;
  inConsultation: number;
  dailyRevenue: number;
  currency: string;
  occupancyRate: number;
  completedToday: number;
  weeklySeries: Array<{
    dayAr: string;
    dayEn: string;
    appointments: number;
    revenue: number;
  }>;
  specialtyBreakdown: Array<{
    nameAr: string;
    nameEn: string;
    bookings: number;
    occupancy: number;
  }>;
  dataMode: 'demo-memory' | 'supabase-postgres';
}

export interface TimeSlotAvailability {
  time: string;
  available: boolean;
  reason?: 'booked' | 'leave' | 'off_hours';
}

export interface BlogPostMeta {
  slug: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  categoryAr: string;
  categoryEn: string;
  categorySlug: string;
  authorAr: string;
  authorEn: string;
  authorRoleAr: string;
  authorRoleEn: string;
  publishedAt: string;
  coverImage: string;
  readingTimeMin: number;
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}
