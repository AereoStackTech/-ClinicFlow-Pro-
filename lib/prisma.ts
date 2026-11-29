export interface PrismaClinicRow {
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
  phone: string | null;
  addressAr: string | null;
  addressEn: string | null;
  onboardingCompleted: boolean;
}

export interface PrismaSpecialtyRow {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconName: string;
  _count: { doctors: number };
}

export interface PrismaScheduleSlotRow {
  id: string;
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface PrismaDoctorRow {
  id: string;
  userId: string;
  specialtyId: string;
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
  user: { nameAr: string; nameEn: string; email: string };
  specialty: { nameAr: string; nameEn: string };
  scheduleSlots: PrismaScheduleSlotRow[];
}

export interface PrismaAppointmentRow {
  id: string;
  referenceCode: string;
  clinicId: string;
  specialtyId: string;
  doctorId: string;
  patientId: string | null;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  date: string;
  timeSlot: string;
  durationMin: number;
  fee: number;
  status: string;
  notes: string | null;
  createdAt: Date;
  specialty: { nameAr: string; nameEn: string };
  doctor: { roomNumber: string; user: { nameAr: string; nameEn: string } };
}

export interface PrismaPrescriptionRow {
  id: string;
  code: string;
  appointmentId: string | null;
  doctorId: string;
  patientId: string;
  diagnosisAr: string;
  diagnosisEn: string;
  medications: unknown;
  notesAr: string | null;
  notesEn: string | null;
  issuedAt: Date;
  doctor: {
    titleAr: string;
    titleEn: string;
    user: { nameAr: string; nameEn: string };
    specialty: { nameAr: string; nameEn: string };
  };
  patient: { nameAr: string; nameEn: string };
}

export interface MedFlowPrismaClient {
  clinicWorkspace: {
    findFirst: () => Promise<PrismaClinicRow | null>;
    update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<PrismaClinicRow>;
  };
  specialty: {
    findMany: (args: Record<string, unknown>) => Promise<PrismaSpecialtyRow[]>;
  };
  doctorProfile: {
    findMany: (args: Record<string, unknown>) => Promise<PrismaDoctorRow[]>;
    update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<unknown>;
  };
  scheduleSlot: {
    upsert: (args: Record<string, unknown>) => Promise<unknown>;
  };
  appointment: {
    findMany: (args: Record<string, unknown>) => Promise<PrismaAppointmentRow[]>;
    create: (args: { data: Record<string, unknown> }) => Promise<Omit<PrismaAppointmentRow, 'specialty' | 'doctor'>>;
    update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<unknown>;
  };
  medicalPrescription: {
    findMany: (args: Record<string, unknown>) => Promise<PrismaPrescriptionRow[]>;
  };
}

declare global {
  var __medflowPrisma: MedFlowPrismaClient | undefined;
}

/**
 * Checks whether a real Supabase/PostgreSQL connection string is configured.
 * If absent or empty, MedFlow ClinicOS transparently uses the Zero-Config In-Memory Fallback.
 */
export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0 && !url.includes('MY_DATABASE_URL'));
}

/**
 * Lazily instantiates PrismaClient ONLY when process.env.DATABASE_URL is configured.
 * Never attempts to connect or initialize Prisma in Zero-Config Demo mode.
 */
export async function getPrismaClient(): Promise<MedFlowPrismaClient | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  if (globalThis.__medflowPrisma) {
    return globalThis.__medflowPrisma;
  }

  try {
    const prismaModule = (await import('@prisma/client')) as unknown as {
      PrismaClient?: new (opts?: Record<string, unknown>) => MedFlowPrismaClient;
    };
    if (!prismaModule.PrismaClient) return null;
    const client = new prismaModule.PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
    if (process.env.NODE_ENV !== 'production') {
      globalThis.__medflowPrisma = client;
    }
    return client;
  } catch (err) {
    console.warn('[MedFlow] Prisma client unavailable, falling back to in-memory demo store:', err);
    return null;
  }
}
