'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import PhoneFrame from '@/components/PhoneFrame';
import Chat from '@/components/Chat';
import ActivityPanel, { type ActivityEvent } from '@/components/ActivityPanel';
import type { Booking } from '@/lib/types';
import {
  Sparkles,
  Wrench,
  CalendarCheck,
  Languages,
  Clock,
} from 'lucide-react';

export default function Page(): React.ReactElement {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [stats, setStats] = useState({
    messages: 847,
    bookings: 124,
    avgLatencyMs: 1850,
    cacheHitRate: 0.87,
  });

  const pushEvent = (e: ActivityEvent): void => {
    setEvents((prev) => [e, ...prev].slice(0, 60));
  };

  const onMessageSent = (): void => {
    setStats((s) => ({ ...s, messages: s.messages + 1 }));
  };

  const onBooking = (_b: Booking): void => {
    setStats((s) => ({ ...s, bookings: s.bookings + 1 }));
  };

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-10">
        <section className="text-center mb-8 md:mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-1.5 text-xs text-muted bg-panel border border-border/60 rounded-full px-3 py-1 mb-4">
            <Sparkles className="w-3 h-3 text-accent" />
            <span>Live AI Demo · Real Claude Opus 4.7 · Real bookings</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
            Patients book appointments
            <br />
            <span className="gradient-text">just by chatting.</span>
          </h2>
          <p className="text-sm md:text-base text-muted max-w-2xl mx-auto leading-relaxed">
            Drop the patient into a chat. The AI understands intent, checks the
            calendar, asks for missing info, and books the appointment — in any language. No menus,
            no forms, no hold music.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 lg:gap-10 items-start">
          <div className="flex flex-col items-center gap-3">
            <PhoneFrame>
              <Chat
                onActivity={pushEvent}
                onBooking={onBooking}
                onMessageSent={onMessageSent}
              />
            </PhoneFrame>
            <p className="text-[11px] text-muted text-center max-w-[360px] leading-relaxed">
              The chat surface is web-based for this demo. Swap in WhatsApp,
              Telegram, SMS, or web-widget — same engine, same brain.
            </p>
          </div>

          <div className="lg:sticky lg:top-24 h-[700px]">
            <ActivityPanel events={events} stats={stats} />
          </div>
        </div>

        <section className="mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Capability
            icon={<Wrench className="w-4 h-4" />}
            title="Structured tool use"
            body="The AI calls real backend functions (check_availability, book_appointment) — not chatty improvisation. Every action is auditable."
            accent="text-accent"
          />
          <Capability
            icon={<Languages className="w-4 h-4" />}
            title="Multilingual native"
            body="Detects language automatically and replies in kind. Arabic and English both first-class. No translation layer needed."
            accent="text-accent2"
          />
          <Capability
            icon={<CalendarCheck className="w-4 h-4" />}
            title="Real bookings"
            body="Each confirmed appointment is a persistent record with a unique reference number — ready to plug into any clinic management system."
            accent="text-chatAccent"
          />
          <Capability
            icon={<Clock className="w-4 h-4" />}
            title="24/7 capacity"
            body="Front desk that never sleeps. Off-hours bookings, weekend inquiries, public holidays — all captured, all confirmed."
            accent="text-success"
          />
        </section>

        <footer className="mt-16 md:mt-20 pt-6 border-t border-border/40 text-center text-xs text-muted">
          <p>
            Built by{' '}
            <a
              href="https://linkedin.com/in/miansaif"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text hover:text-accent transition-colors"
            >
              Saif Ur Rehman
            </a>{' '}
            · Next.js · Claude Opus 4.7 · Tool use · Streaming · Vercel
          </p>
          <p className="mt-2 opacity-60 max-w-2xl mx-auto leading-relaxed">
            Same architecture extends to WhatsApp Business, Telegram, SMS, and voice
            phone calls. Tool layer adapts to any vertical (real estate, hospitality,
            legal, salons, dental).
          </p>
        </footer>
      </div>
    </main>
  );
}

function Capability({
  icon,
  title,
  body,
  accent,
}: {
  icon: React.ReactElement;
  title: string;
  body: string;
  accent: string;
}): React.ReactElement {
  return (
    <div className="glass rounded-xl p-5 animate-fade-in hover:border-accent/40 transition-colors">
      <div
        className={`w-9 h-9 rounded-lg bg-panel border border-border/60 flex items-center justify-center mb-3 ${accent}`}
      >
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-text mb-1.5">{title}</h3>
      <p className="text-xs text-muted leading-relaxed">{body}</p>
    </div>
  );
}
