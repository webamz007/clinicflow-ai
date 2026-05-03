'use client';

import { Calendar, User, Stethoscope, Clock, BadgeCheck, MapPin } from 'lucide-react';
import type { Booking } from '@/lib/types';

function formatStart(iso: string): { day: string; time: string } {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const time = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return { day, time };
}

export default function BookingCard({
  booking,
}: {
  booking: Booking;
}): React.ReactElement {
  const { day, time } = formatStart(booking.startISO);

  return (
    <div className="flex justify-start animate-fade-in">
      <div className="max-w-[88%] w-full rounded-2xl overflow-hidden border border-chatAccent/40 bg-gradient-to-br from-chatBubbleOther to-chatBubbleOther/40 shadow-lg shadow-chatAccent/10">
        <div className="bg-chatAccent/15 border-b border-chatAccent/30 px-4 py-2.5 flex items-center gap-2">
          <BadgeCheck className="w-4 h-4 text-chatAccent" />
          <span className="text-sm font-semibold text-chatAccent uppercase tracking-wider">
            Appointment Confirmed
          </span>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-chatAccent/20 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-4 h-4 text-chatAccent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-chatMuted">
                Date & Time
              </div>
              <div className="text-sm font-semibold text-chatText">
                {day} · {time}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-chatAccent/20 flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-4 h-4 text-chatAccent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-chatMuted">
                Doctor
              </div>
              <div className="text-sm font-semibold text-chatText">
                {booking.doctorName}
              </div>
              <div className="text-[11px] text-chatMuted">{booking.specialty}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-chatAccent/20 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-chatAccent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-chatMuted">
                Patient
              </div>
              <div className="text-sm font-semibold text-chatText">
                {booking.patientName}
              </div>
              {booking.patientPhone && (
                <div className="text-[11px] text-chatMuted">{booking.patientPhone}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-chatBorder/60">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-chatMuted" />
              <div>
                <div className="text-[10px] text-chatMuted">Reference</div>
                <div className="text-xs font-mono text-chatText">{booking.id}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-chatMuted" />
              <div>
                <div className="text-[10px] text-chatMuted">Fee</div>
                <div className="text-xs font-semibold text-chatText">
                  {booking.consultationFee} AED
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-2 bg-chatAccent/5 border-t border-chatBorder/40">
          <div className="text-[10px] text-chatMuted text-center">
            Reminder will be sent 24h before · Reschedule by replying here
          </div>
        </div>
      </div>
    </div>
  );
}
