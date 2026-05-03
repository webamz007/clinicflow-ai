import Anthropic from '@anthropic-ai/sdk';
import { CLINIC, DOCTORS, generateSlots, createBooking } from './clinic';

export const TOOLS: Anthropic.Tool[] = [
  {
    name: 'list_doctors_and_services',
    description:
      'Return the list of doctors at the clinic with their specialty, working days, and consultation fees. Use this when the patient asks about who works at the clinic, what specialties are available, or what services cost.',
    input_schema: { type: 'object' as const, properties: {} },
  },
  {
    name: 'check_availability',
    description:
      'Find available appointment slots. Use this once you understand the patient is asking to book and you have at least one of: a preferred doctor, a specialty, or a date range. Returns up to 6 slots.',
    input_schema: {
      type: 'object' as const,
      properties: {
        specialty: {
          type: 'string',
          description:
            'Specialty filter (e.g. "general", "dental", "pediatrics", "cardiology"). Optional.',
        },
        doctor_id: {
          type: 'string',
          description:
            'Specific doctor id (e.g. "dr-layla", "dr-karim", "dr-aisha", "dr-omar"). Optional.',
        },
        from_date: {
          type: 'string',
          description:
            'ISO date (YYYY-MM-DD) — earliest date to check from. Defaults to today.',
        },
        days_ahead: {
          type: 'integer',
          description: 'How many days ahead to search. Default 7, max 14.',
        },
        time_of_day: {
          type: 'string',
          enum: ['morning', 'afternoon', 'evening', 'any'],
          description: 'Patient time preference. Default "any".',
        },
      },
    },
  },
  {
    name: 'book_appointment',
    description:
      'Create an actual booking. Use ONLY after the patient has chosen a specific slot from check_availability and confirmed they want it. You MUST have the patient name. Returns the confirmed booking with a unique ID.',
    input_schema: {
      type: 'object' as const,
      required: ['patient_name', 'doctor_id', 'slot_iso'],
      properties: {
        patient_name: { type: 'string', description: "Patient's full name." },
        patient_phone: {
          type: 'string',
          description: 'Patient phone number in international format. Optional.',
        },
        doctor_id: { type: 'string', description: 'Doctor id (e.g. "dr-layla").' },
        slot_iso: {
          type: 'string',
          description:
            'Exact slot start time in ISO 8601 format (e.g. "2026-05-07T10:30:00.000Z"), as returned by check_availability.',
        },
        service: {
          type: 'string',
          description: 'Reason for visit (e.g. "Annual check-up"). Optional.',
        },
      },
    },
  },
];

export interface ToolExecutionResult {
  output: unknown;
  isError: boolean;
  bookingCreated?: import('./types').Booking;
}

export async function executeTool(
  name: string,
  input: Record<string, unknown>,
): Promise<ToolExecutionResult> {
  if (name === 'list_doctors_and_services') {
    return {
      output: {
        clinic: CLINIC,
        doctors: DOCTORS.map((d) => ({
          id: d.id,
          name: d.name,
          specialty: d.specialty,
          consultationFee: d.consultationFee,
          currency: CLINIC.currency,
          bio: d.bio,
        })),
      },
      isError: false,
    };
  }

  if (name === 'check_availability') {
    const slots = generateSlots({
      doctorId: input.doctor_id as string | undefined,
      specialty: input.specialty as string | undefined,
      fromISO: input.from_date
        ? new Date(`${String(input.from_date)}T00:00:00`).toISOString()
        : undefined,
      daysAhead: Math.min((input.days_ahead as number) ?? 7, 14),
      preferredTimeOfDay: (input.time_of_day as 'morning' | 'afternoon' | 'evening' | 'any') ?? 'any',
      limit: 6,
    });
    return {
      output: {
        slotsFound: slots.length,
        slots: slots.map((s) => ({
          doctorId: s.doctorId,
          doctorName: s.doctorName,
          specialty: s.specialty,
          startISO: s.startISO,
          endISO: s.endISO,
          consultationFee: s.consultationFee,
          currency: CLINIC.currency,
        })),
      },
      isError: false,
    };
  }

  if (name === 'book_appointment') {
    const result = createBooking({
      patientName: input.patient_name as string,
      patientPhone: input.patient_phone as string | undefined,
      doctorId: input.doctor_id as string,
      startISO: input.slot_iso as string,
      service: input.service as string | undefined,
    });
    if ('error' in result) {
      return { output: { error: result.error }, isError: true };
    }
    return {
      output: {
        success: true,
        booking: {
          id: result.id,
          patientName: result.patientName,
          doctorName: result.doctorName,
          specialty: result.specialty,
          startISO: result.startISO,
          consultationFee: result.consultationFee,
          currency: CLINIC.currency,
        },
        message:
          "Booking confirmed. The patient should receive a confirmation, and we'll send a reminder 24 hours before.",
      },
      isError: false,
      bookingCreated: result,
    };
  }

  return { output: { error: `Unknown tool: ${name}` }, isError: true };
}
