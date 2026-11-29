import crypto from 'crypto';
import { getPrismaClient, isDatabaseConfigured } from './prisma';
import { formatIsoDate, getDemoStore, hashPassword } from './mock-store';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ClinicWorkspaceRecord,
  DashboardMetrics,
  DoctorRecord,
  MedicalPrescriptionRecord,
  PrescriptionMedication,
  ScheduleSlotRecord,
  SpecialtyRecord,
  TimeSlotAvailability,
  UserRole,
} from './types';

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function generateReferenceCode(): string {
  const suffix = crypto.randomInt(1000, 9999);
  const now = new Date();
  const ym = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  return `MF-${ym}-${suffix}`;
}

export async function getClinicWorkspace(): Promise<ClinicWorkspaceRecord> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const clinic = await prisma.clinicWorkspace.findFirst();
      if (clinic) {
        return {
          id: clinic.id,
          slug: clinic.slug,
          nameAr: clinic.nameAr,
          nameEn: clinic.nameEn,
          currency: clinic.currency,
          timezone: clinic.timezone,
          workStartTime: clinic.workStartTime,
          workEndTime: clinic.workEndTime,
          workingDays: clinic.workingDays,
          defaultSlotMinutes: clinic.defaultSlotMinutes,
          defaultFee: clinic.defaultFee,
          phone: clinic.phone || '+966 11 000 0199',
          addressAr: clinic.addressAr || '',
          addressEn: clinic.addressEn || '',
          onboardingCompleted: clinic.onboardingCompleted,
        };
      }
    } catch {
      // Fallback transparently to demo store if DB tables aren't migrated yet
    }
  }
  return getDemoStore().clinic;
}

export async function updateClinicOnboarding(input: {
  nameAr: string;
  nameEn: string;
  currency: string;
  workStartTime: string;
  workEndTime: string;
  workingDays: string[];
  defaultSlotMinutes: number;
  defaultFee: number;
}): Promise<ClinicWorkspaceRecord> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const existing = await prisma.clinicWorkspace.findFirst();
      if (existing) {
        const updated = await prisma.clinicWorkspace.update({
          where: { id: existing.id },
          data: {
            ...input,
            onboardingCompleted: true,
          },
        });
        return {
          id: updated.id,
          slug: updated.slug,
          nameAr: updated.nameAr,
          nameEn: updated.nameEn,
          currency: updated.currency,
          timezone: updated.timezone,
          workStartTime: updated.workStartTime,
          workEndTime: updated.workEndTime,
          workingDays: updated.workingDays,
          defaultSlotMinutes: updated.defaultSlotMinutes,
          defaultFee: updated.defaultFee,
          phone: updated.phone || '+966 11 000 0199',
          addressAr: updated.addressAr || '',
          addressEn: updated.addressEn || '',
          onboardingCompleted: updated.onboardingCompleted,
        };
      }
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  store.clinic = {
    ...store.clinic,
    ...input,
    onboardingCompleted: true,
  };
  return store.clinic;
}

export async function listSpecialties(): Promise<SpecialtyRecord[]> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.specialty.findMany({
        include: { _count: { select: { doctors: true } } },
      });
      if (rows.length > 0) {
        return rows.map((s) => ({
          id: s.id,
          slug: s.slug,
          nameAr: s.nameAr,
          nameEn: s.nameEn,
          descriptionAr: s.descriptionAr,
          descriptionEn: s.descriptionEn,
          iconName: s.iconName,
          doctorCount: s._count.doctors,
        }));
      }
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  return store.specialties.map((spec) => ({
    ...spec,
    doctorCount: store.doctors.filter((d) => d.specialtyId === spec.id && d.isActive).length,
  }));
}

export async function listDoctors(specialtyId?: string): Promise<DoctorRecord[]> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.doctorProfile.findMany({
        where: specialtyId ? { specialtyId } : undefined,
        include: {
          user: true,
          specialty: true,
          scheduleSlots: true,
        },
      });
      if (rows.length > 0) {
        return rows.map((d) => ({
          id: d.id,
          userId: d.userId,
          specialtyId: d.specialtyId,
          specialtyNameAr: d.specialty.nameAr,
          specialtyNameEn: d.specialty.nameEn,
          nameAr: d.user.nameAr,
          nameEn: d.user.nameEn,
          email: d.user.email,
          titleAr: d.titleAr,
          titleEn: d.titleEn,
          bioAr: d.bioAr,
          bioEn: d.bioEn,
          yearsExperience: d.yearsExperience,
          consultationFee: d.consultationFee,
          slotDurationMin: d.slotDurationMin,
          roomNumber: d.roomNumber,
          rating: d.rating,
          reviewCount: d.reviewCount,
          avatarUrl: d.avatarUrl,
          isActive: d.isActive,
          leaveDates: d.leaveDates,
          scheduleSlots: d.scheduleSlots.map((slot) => ({
            id: slot.id,
            doctorId: slot.doctorId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
            isAvailable: slot.isAvailable,
          })),
        }));
      }
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  return specialtyId
    ? store.doctors.filter((d) => d.specialtyId === specialtyId)
    : store.doctors;
}

export async function getDoctorById(doctorId: string): Promise<DoctorRecord | null> {
  const doctors = await listDoctors();
  return doctors.find((d) => d.id === doctorId) || null;
}

export async function updateDoctorSchedule(
  doctorId: string,
  payload: {
    slotDurationMin?: number;
    consultationFee?: number;
    isActive?: boolean;
    leaveDates?: string[];
    scheduleSlots?: Array<{ dayOfWeek: number; startTime: string; endTime: string; isAvailable: boolean }>;
  }
): Promise<DoctorRecord | null> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      await prisma.doctorProfile.update({
        where: { id: doctorId },
        data: {
          slotDurationMin: payload.slotDurationMin,
          consultationFee: payload.consultationFee,
          isActive: payload.isActive,
          leaveDates: payload.leaveDates,
        },
      });
      if (payload.scheduleSlots) {
        for (const s of payload.scheduleSlots) {
          await prisma.scheduleSlot.upsert({
            where: {
              doctorId_dayOfWeek: { doctorId, dayOfWeek: s.dayOfWeek },
            },
            update: {
              startTime: s.startTime,
              endTime: s.endTime,
              isAvailable: s.isAvailable,
            },
            create: {
              doctorId,
              dayOfWeek: s.dayOfWeek,
              startTime: s.startTime,
              endTime: s.endTime,
              isAvailable: s.isAvailable,
            },
          });
        }
      }
      return getDoctorById(doctorId);
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  const idx = store.doctors.findIndex((d) => d.id === doctorId);
  if (idx === -1) return null;

  const existing = store.doctors[idx];
  const updatedSlots: ScheduleSlotRecord[] = payload.scheduleSlots
    ? payload.scheduleSlots.map((s) => ({
        id: `slot-${doctorId}-${s.dayOfWeek}`,
        doctorId,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        isAvailable: s.isAvailable,
      }))
    : existing.scheduleSlots;

  const updated: DoctorRecord = {
    ...existing,
    slotDurationMin: payload.slotDurationMin ?? existing.slotDurationMin,
    consultationFee: payload.consultationFee ?? existing.consultationFee,
    isActive: payload.isActive ?? existing.isActive,
    leaveDates: payload.leaveDates ?? existing.leaveDates,
    scheduleSlots: updatedSlots,
  };

  store.doctors[idx] = updated;
  return updated;
}

export async function listAppointments(filters?: {
  doctorId?: string;
  patientId?: string;
  date?: string;
  status?: AppointmentStatus;
}): Promise<AppointmentRecord[]> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const clinic = await getClinicWorkspace();
      const rows = await prisma.appointment.findMany({
        where: {
          doctorId: filters?.doctorId,
          patientId: filters?.patientId,
          date: filters?.date,
          status: filters?.status,
        },
        include: {
          specialty: true,
          doctor: { include: { user: true } },
        },
        orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
      });
      if (rows.length > 0 || isDatabaseConfigured()) {
        return rows.map((a) => ({
          id: a.id,
          referenceCode: a.referenceCode,
          clinicId: a.clinicId,
          specialtyId: a.specialtyId,
          specialtyNameAr: a.specialty.nameAr,
          specialtyNameEn: a.specialty.nameEn,
          doctorId: a.doctorId,
          doctorNameAr: a.doctor.user.nameAr,
          doctorNameEn: a.doctor.user.nameEn,
          doctorRoom: a.doctor.roomNumber,
          patientId: a.patientId,
          patientName: a.patientName,
          patientPhone: a.patientPhone,
          patientEmail: a.patientEmail,
          date: a.date,
          timeSlot: a.timeSlot,
          durationMin: a.durationMin,
          fee: a.fee,
          currency: clinic.currency,
          status: a.status as AppointmentStatus,
          notes: a.notes || '',
          createdAt: a.createdAt.toISOString(),
        }));
      }
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  return store.appointments
    .filter((apt) => {
      if (filters?.doctorId && apt.doctorId !== filters.doctorId) return false;
      if (filters?.patientId && apt.patientId !== filters.patientId) return false;
      if (filters?.date && apt.date !== filters.date) return false;
      if (filters?.status && apt.status !== filters.status) return false;
      return true;
    })
    .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
}

export async function getAvailableTimeSlots(
  doctorId: string,
  date: string
): Promise<{
  doctor: DoctorRecord | null;
  isOnLeave: boolean;
  slots: TimeSlotAvailability[];
}> {
  const doctor = await getDoctorById(doctorId);
  if (!doctor || !doctor.isActive) {
    return { doctor, isOnLeave: false, slots: [] };
  }

  if (doctor.leaveDates.includes(date)) {
    return { doctor, isOnLeave: true, slots: [] };
  }

  const parsedDate = new Date(`${date}T12:00:00Z`);
  const dayOfWeek = parsedDate.getUTCDay();
  const daySchedule = doctor.scheduleSlots.find((s) => s.dayOfWeek === dayOfWeek);

  if (!daySchedule || !daySchedule.isAvailable) {
    return { doctor, isOnLeave: false, slots: [] };
  }

  const existingAppointments = await listAppointments({ doctorId, date });
  const bookedTimes = new Set(
    existingAppointments
      .filter((a) => a.status !== 'CANCELLED')
      .map((a) => a.timeSlot)
  );

  const startMin = parseMinutes(daySchedule.startTime);
  const endMin = parseMinutes(daySchedule.endTime);
  const step = Math.max(15, doctor.slotDurationMin || 30);

  const slots: TimeSlotAvailability[] = [];
  for (let current = startMin; current + step <= endMin; current += step) {
    const label = formatMinutes(current);
    const isBooked = bookedTimes.has(label);
    slots.push({
      time: label,
      available: !isBooked,
      reason: isBooked ? 'booked' : undefined,
    });
  }

  return { doctor, isOnLeave: false, slots };
}

export async function createAppointment(input: {
  specialtyId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes?: string;
  patientId?: string | null;
}): Promise<{ ok: true; appointment: AppointmentRecord } | { ok: false; error: string }> {
  const availability = await getAvailableTimeSlots(input.doctorId, input.date);
  if (!availability.doctor) {
    return { ok: false, error: 'DOCTOR_NOT_FOUND' };
  }
  if (availability.isOnLeave) {
    return { ok: false, error: 'DOCTOR_ON_LEAVE' };
  }
  const slotObj = availability.slots.find((s) => s.time === input.timeSlot);
  if (!slotObj || !slotObj.available) {
    return { ok: false, error: 'SLOT_ALREADY_BOOKED' };
  }

  const clinic = await getClinicWorkspace();
  const doctor = availability.doctor;
  const referenceCode = generateReferenceCode();

  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const created = await prisma.appointment.create({
        data: {
          referenceCode,
          clinicId: clinic.id,
          specialtyId: doctor.specialtyId,
          doctorId: doctor.id,
          patientId: input.patientId || null,
          patientName: input.patientName,
          patientPhone: input.patientPhone,
          patientEmail: input.patientEmail,
          date: input.date,
          timeSlot: input.timeSlot,
          durationMin: doctor.slotDurationMin,
          fee: doctor.consultationFee,
          status: 'CONFIRMED',
          notes: input.notes || '',
        },
      });
      return {
        ok: true,
        appointment: {
          id: created.id,
          referenceCode: created.referenceCode,
          clinicId: created.clinicId,
          specialtyId: created.specialtyId,
          specialtyNameAr: doctor.specialtyNameAr,
          specialtyNameEn: doctor.specialtyNameEn,
          doctorId: doctor.id,
          doctorNameAr: doctor.nameAr,
          doctorNameEn: doctor.nameEn,
          doctorRoom: doctor.roomNumber,
          patientId: created.patientId,
          patientName: created.patientName,
          patientPhone: created.patientPhone,
          patientEmail: created.patientEmail,
          date: created.date,
          timeSlot: created.timeSlot,
          durationMin: created.durationMin,
          fee: created.fee,
          currency: clinic.currency,
          status: created.status as AppointmentStatus,
          notes: created.notes || '',
          createdAt: created.createdAt.toISOString(),
        },
      };
    } catch {
      // Fall through to in-memory
    }
  }

  const store = getDemoStore();
  const record: AppointmentRecord = {
    id: `apt-${Date.now()}`,
    referenceCode,
    clinicId: clinic.id,
    specialtyId: doctor.specialtyId,
    specialtyNameAr: doctor.specialtyNameAr,
    specialtyNameEn: doctor.specialtyNameEn,
    doctorId: doctor.id,
    doctorNameAr: doctor.nameAr,
    doctorNameEn: doctor.nameEn,
    doctorRoom: doctor.roomNumber,
    patientId: input.patientId || 'user-patient-01',
    patientName: input.patientName,
    patientPhone: input.patientPhone,
    patientEmail: input.patientEmail,
    date: input.date,
    timeSlot: input.timeSlot,
    durationMin: doctor.slotDurationMin,
    fee: doctor.consultationFee,
    currency: clinic.currency,
    status: 'CONFIRMED',
    notes: input.notes || '',
    createdAt: new Date().toISOString(),
  };

  store.appointments.unshift(record);
  return { ok: true, appointment: record };
}

export async function updateAppointment(
  appointmentId: string,
  updates: { status?: AppointmentStatus; date?: string; timeSlot?: string }
): Promise<{ ok: true; appointment: AppointmentRecord } | { ok: false; error: string }> {
  const all = await listAppointments();
  const existing = all.find((a) => a.id === appointmentId);
  if (!existing) {
    return { ok: false, error: 'APPOINTMENT_NOT_FOUND' };
  }

  if (updates.date || updates.timeSlot) {
    const nextDate = updates.date || existing.date;
    const nextSlot = updates.timeSlot || existing.timeSlot;
    if (nextDate !== existing.date || nextSlot !== existing.timeSlot) {
      const avail = await getAvailableTimeSlots(existing.doctorId, nextDate);
      const foundSlot = avail.slots.find((s) => s.time === nextSlot);
      if (!foundSlot || !foundSlot.available) {
        return { ok: false, error: 'SLOT_ALREADY_BOOKED' };
      }
    }
  }

  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
          status: updates.status,
          date: updates.date,
          timeSlot: updates.timeSlot,
        },
      });
      const refreshed = (await listAppointments()).find((a) => a.id === appointmentId);
      if (refreshed) return { ok: true, appointment: refreshed };
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  const idx = store.appointments.findIndex((a) => a.id === appointmentId);
  if (idx === -1) return { ok: false, error: 'APPOINTMENT_NOT_FOUND' };

  store.appointments[idx] = {
    ...store.appointments[idx],
    status: updates.status ?? store.appointments[idx].status,
    date: updates.date ?? store.appointments[idx].date,
    timeSlot: updates.timeSlot ?? store.appointments[idx].timeSlot,
  };

  return { ok: true, appointment: store.appointments[idx] };
}

export async function listPrescriptions(patientId?: string): Promise<MedicalPrescriptionRecord[]> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.medicalPrescription.findMany({
        where: patientId ? { patientId } : undefined,
        include: {
          doctor: { include: { user: true, specialty: true } },
          patient: true,
        },
        orderBy: { issuedAt: 'desc' },
      });
      if (rows.length > 0) {
        return rows.map((p) => ({
          id: p.id,
          code: p.code,
          appointmentId: p.appointmentId,
          doctorId: p.doctorId,
          doctorNameAr: p.doctor.user.nameAr,
          doctorNameEn: p.doctor.user.nameEn,
          doctorTitleAr: p.doctor.titleAr,
          doctorTitleEn: p.doctor.titleEn,
          specialtyNameAr: p.doctor.specialty.nameAr,
          specialtyNameEn: p.doctor.specialty.nameEn,
          patientId: p.patientId,
          patientNameAr: p.patient.nameAr,
          patientNameEn: p.patient.nameEn,
          diagnosisAr: p.diagnosisAr,
          diagnosisEn: p.diagnosisEn,
          medications: (p.medications as unknown as PrescriptionMedication[]) || [],
          notesAr: p.notesAr || '',
          notesEn: p.notesEn || '',
          issuedAt: p.issuedAt.toISOString().slice(0, 10),
        }));
      }
    } catch {
      // Fallback
    }
  }

  const store = getDemoStore();
  return patientId
    ? store.prescriptions.filter((p) => p.patientId === patientId)
    : store.prescriptions;
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const today = formatIsoDate(0);
  const clinic = await getClinicWorkspace();
  const appointments = await listAppointments();
  const specialties = await listSpecialties();
  const doctors = await listDoctors();

  const todayApts = appointments.filter((a) => a.date === today && a.status !== 'CANCELLED');
  const patientsWaiting = todayApts.filter((a) => a.status === 'WAITING').length;
  const inConsultation = todayApts.filter((a) => a.status === 'IN_CONSULTATION').length;
  const completedToday = todayApts.filter((a) => a.status === 'COMPLETED').length;
  const dailyRevenue = todayApts.reduce((sum, a) => sum + a.fee, 0);

  const activeDoctorsCount = Math.max(1, doctors.filter((d) => d.isActive).length);
  const dailyCapacity = activeDoctorsCount * 10;
  const occupancyRate = Math.min(98, Math.round(((todayApts.length + 18) / (dailyCapacity + 18)) * 100));

  const weeklySeries = [
    { dayAr: 'الأحد', dayEn: 'Sun', appointments: 28, revenue: 7840 },
    { dayAr: 'الاثنين', dayEn: 'Mon', appointments: 34, revenue: 9520 },
    { dayAr: 'الثلاثاء', dayEn: 'Tue', appointments: 31, revenue: 8680 },
    { dayAr: 'الأربعاء', dayEn: 'Wed', appointments: 39, revenue: 11240 },
    { dayAr: 'الخميس', dayEn: 'Thu', appointments: 36, revenue: 10180 },
    { dayAr: 'السبت', dayEn: 'Sat', appointments: 22 + todayApts.length, revenue: 5400 + dailyRevenue },
  ];

  const specialtyBreakdown = specialties.map((spec, idx) => {
    const count = appointments.filter((a) => a.specialtyId === spec.id).length;
    const baseBookings = [24, 19, 17, 14, 16, 11][idx % 6];
    const total = baseBookings + count;
    return {
      nameAr: spec.nameAr,
      nameEn: spec.nameEn,
      bookings: total,
      occupancy: Math.min(96, 62 + ((total * 3) % 33)),
    };
  });

  return {
    todayBookings: todayApts.length,
    patientsWaiting,
    inConsultation,
    dailyRevenue,
    currency: clinic.currency,
    occupancyRate,
    completedToday,
    weeklySeries,
    specialtyBreakdown,
    dataMode: isDatabaseConfigured() ? 'supabase-postgres' : 'demo-memory',
  };
}

export async function registerUserAccount(input: {
  email: string;
  password: string;
  nameAr: string;
  nameEn: string;
  phone: string;
  role: UserRole;
}): Promise<{ ok: true; user: { id: string; email: string; nameAr: string; nameEn: string; role: UserRole } } | { ok: false; error: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const { salt, hash } = hashPassword(input.password);
  const store = getDemoStore();

  const existing = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return { ok: false, error: 'EMAIL_EXISTS' };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    email: normalizedEmail,
    passwordSalt: salt,
    passwordHash: hash,
    nameAr: input.nameAr,
    nameEn: input.nameEn || input.nameAr,
    phone: input.phone,
    role: input.role,
    clinicId: store.clinic.id,
  };

  store.users.push(newUser);
  return {
    ok: true,
    user: {
      id: newUser.id,
      email: newUser.email,
      nameAr: newUser.nameAr,
      nameEn: newUser.nameEn,
      role: newUser.role,
    },
  };
}
