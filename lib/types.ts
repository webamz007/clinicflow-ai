export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  consultationFee: number;
  workingDays: number[];
  startHour: number;
  endHour: number;
}

export interface Slot {
  doctorId: string;
  doctorName: string;
  specialty: string;
  startISO: string;
  endISO: string;
  consultationFee: number;
}

export interface Booking {
  id: string;
  patientName: string;
  patientPhone?: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  startISO: string;
  endISO: string;
  service: string;
  consultationFee: number;
  createdAt: string;
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text?: string;
  booking?: Booking;
  createdAt: string;
}

export type StreamEvent =
  | { type: 'text'; text: string }
  | { type: 'tool_start'; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; name: string; result: unknown }
  | { type: 'booking'; booking: Booking }
  | { type: 'meta'; key: string; value: string }
  | { type: 'done'; usage: { input: number; output: number; cacheRead: number } }
  | { type: 'error'; message: string };
