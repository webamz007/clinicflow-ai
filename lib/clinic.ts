import type { Doctor, Slot, Booking } from './types';

export const CLINIC = {
  name: 'Al Noor Polyclinic',
  city: 'Dubai',
  address: 'Sheikh Zayed Road, Dubai, UAE',
  phone: '+971 4 555 0100',
  email: 'reception@alnoor-polyclinic.ae',
  hours: 'Sat–Thu 8:00–20:00 · Friday closed',
  currency: 'AED',
} as const;

// Sun=0, Mon=1, ..., Sat=6
export const DOCTORS: Doctor[] = [
  {
    id: 'dr-layla',
    name: 'Dr. Layla Hassan',
    specialty: 'General Practice',
    bio: 'GP with 12 years of experience, special interest in family medicine and chronic care.',
    consultationFee: 250,
    workingDays: [0, 1, 2, 3, 4],
    startHour: 9,
    endHour: 17,
  },
  {
    id: 'dr-karim',
    name: 'Dr. Karim Saeed',
    specialty: 'Dentistry',
    bio: 'Cosmetic and general dentistry. Painless cleaning and Invisalign certified.',
    consultationFee: 350,
    workingDays: [6, 0, 1, 2, 3],
    startHour: 10,
    endHour: 18,
  },
  {
    id: 'dr-aisha',
    name: 'Dr. Aisha Khan',
    specialty: 'Pediatrics',
    bio: 'Pediatrician — newborn to 16 years. Friendly approach, kid-first clinic room.',
    consultationFee: 300,
    workingDays: [0, 1, 2, 3, 4],
    startHour: 9,
    endHour: 15,
  },
  {
    id: 'dr-omar',
    name: 'Dr. Omar Bashir',
    specialty: 'Cardiology',
    bio: 'Consultant cardiologist. ECG, echocardiogram, and stress test on-site.',
    consultationFee: 450,
    workingDays: [1, 2, 3],
    startHour: 11,
    endHour: 16,
  },
];

export function findDoctor(query: {
  doctorId?: string;
  specialty?: string;
  doctorName?: string;
}): Doctor | null {
  if (query.doctorId) {
    return DOCTORS.find((d) => d.id === query.doctorId) ?? null;
  }
  if (query.doctorName) {
    const q = query.doctorName.toLowerCase();
    return (
      DOCTORS.find(
        (d) => d.name.toLowerCase().includes(q) || d.id.toLowerCase().includes(q),
      ) ?? null
    );
  }
  if (query.specialty) {
    const q = query.specialty.toLowerCase();
    return (
      DOCTORS.find((d) =>
        d.specialty.toLowerCase().includes(q) ||
        q.includes(d.specialty.toLowerCase()),
      ) ?? null
    );
  }
  return null;
}

const bookings: Booking[] = [];

export function listBookings(): Booking[] {
  return [...bookings].sort((a, b) => a.startISO.localeCompare(b.startISO));
}

export function isSlotTaken(doctorId: string, startISO: string): boolean {
  return bookings.some((b) => b.doctorId === doctorId && b.startISO === startISO);
}

export function generateSlots(opts: {
  doctorId?: string;
  specialty?: string;
  fromISO?: string;
  daysAhead?: number;
  preferredTimeOfDay?: 'morning' | 'afternoon' | 'evening' | 'any';
  limit?: number;
}): Slot[] {
  const {
    doctorId,
    specialty,
    fromISO,
    daysAhead = 7,
    preferredTimeOfDay = 'any',
    limit = 6,
  } = opts;

  const candidates = DOCTORS.filter((d) => {
    if (doctorId && d.id !== doctorId) return false;
    if (specialty && !d.specialty.toLowerCase().includes(specialty.toLowerCase())) {
      return false;
    }
    return true;
  });
  if (candidates.length === 0) return [];

  const start = fromISO ? new Date(fromISO) : new Date();
  if (start < new Date()) start.setTime(Date.now());

  const slots: Slot[] = [];
  for (let dayOffset = 0; dayOffset < daysAhead && slots.length < limit; dayOffset++) {
    const day = new Date(start);
    day.setDate(day.getDate() + dayOffset);
    const dow = day.getDay();

    for (const doctor of candidates) {
      if (!doctor.workingDays.includes(dow)) continue;

      let hourFrom = doctor.startHour;
      let hourTo = doctor.endHour;
      if (preferredTimeOfDay === 'morning') {
        hourTo = Math.min(hourTo, 12);
      } else if (preferredTimeOfDay === 'afternoon') {
        hourFrom = Math.max(hourFrom, 12);
        hourTo = Math.min(hourTo, 17);
      } else if (preferredTimeOfDay === 'evening') {
        hourFrom = Math.max(hourFrom, 17);
      }

      for (let hour = hourFrom; hour < hourTo; hour++) {
        for (const minute of [0, 30]) {
          if (slots.length >= limit) break;
          const slotStart = new Date(day);
          slotStart.setHours(hour, minute, 0, 0);
          if (slotStart.getTime() <= Date.now() + 30 * 60 * 1000) continue;
          const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000);
          const startISO = slotStart.toISOString();
          if (isSlotTaken(doctor.id, startISO)) continue;
          slots.push({
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialty: doctor.specialty,
            startISO,
            endISO: slotEnd.toISOString(),
            consultationFee: doctor.consultationFee,
          });
        }
        if (slots.length >= limit) break;
      }
      if (slots.length >= limit) break;
    }
  }

  return slots;
}

export function createBooking(input: {
  patientName: string;
  patientPhone?: string;
  doctorId: string;
  startISO: string;
  service?: string;
}): Booking | { error: string } {
  const doctor = DOCTORS.find((d) => d.id === input.doctorId);
  if (!doctor) return { error: `Doctor ${input.doctorId} not found` };

  if (isSlotTaken(input.doctorId, input.startISO)) {
    return { error: 'That slot was just taken — please pick another.' };
  }

  const start = new Date(input.startISO);
  if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
    return { error: 'Invalid or past slot time.' };
  }

  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const booking: Booking = {
    id: `APP-${Date.now().toString(36).toUpperCase()}`,
    patientName: input.patientName,
    patientPhone: input.patientPhone,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    startISO: start.toISOString(),
    endISO: end.toISOString(),
    service: input.service ?? `${doctor.specialty} consultation`,
    consultationFee: doctor.consultationFee,
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  return booking;
}
