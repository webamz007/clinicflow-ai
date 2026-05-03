'use client';

import { useEffect, useRef, useState } from 'react';
import { Phone, Video, MoreVertical, ArrowLeft, Check } from 'lucide-react';
import MessageBubble from './MessageBubble';
import BookingCard from './BookingCard';
import TypingIndicator from './TypingIndicator';
import ChatInput, { type AttachedImage } from './ChatInput';
import type { Booking, StreamEvent } from '@/lib/types';
import type { ActivityEvent } from './ActivityPanel';

function uid(): string {
  return Math.random().toString(36).slice(2, 11);
}

function nowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

interface UIMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  streaming?: boolean;
  booking?: Booking;
  imageDataUrl?: string;
  imageMediaType?: string;
  toolBlocks?: import('@anthropic-ai/sdk').default.ContentBlockParam[];
}

const QUICK_PROMPTS = [
  "Hi, I'd like to book a check-up next Tuesday morning",
  'Do you have a dentist available this Saturday?',
  'مرحبا، أريد حجز موعد مع طبيب أطفال',
  'My son has a fever, when can he see Dr. Aisha?',
];

const SEED_GREETING: UIMessage = {
  id: uid(),
  role: 'assistant',
  text: "Hi 👋 I'm Amira, your AI receptionist at Al Noor Polyclinic. I can help you book an appointment, check availability, or answer questions about our doctors. How can I help today?",
  time: nowTime(),
};

export interface ChatProps {
  onActivity: (event: ActivityEvent) => void;
  onBooking: (booking: Booking) => void;
  onMessageSent: () => void;
}

export default function Chat({
  onActivity,
  onBooking,
  onMessageSent,
}: ChatProps): React.ReactElement {
  const [messages, setMessages] = useState<UIMessage[]>([SEED_GREETING]);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  const handleSend = async (text: string, image?: AttachedImage): Promise<void> => {
    const userMsg: UIMessage = {
      id: uid(),
      role: 'user',
      text,
      time: nowTime(),
      imageDataUrl: image?.dataUrl,
      imageMediaType: image?.mediaType,
    };

    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);
    setThinking(true);
    onMessageSent();

    const inboundDetail = image
      ? `[image] ${text || image.name}`
      : text.length > 80
        ? text.slice(0, 80) + '…'
        : text;

    onActivity({
      id: uid(),
      ts: Date.now(),
      kind: 'thinking',
      title: image ? 'Inbound message + image' : 'Inbound message received',
      detail: inboundDetail,
    });

    const historyForApi = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
      toolBlocks: m.toolBlocks,
      imageDataUrl: m.imageDataUrl,
      imageMediaType: m.imageMediaType,
    }));

    let assistantId = uid();
    let assistantText = '';
    let started = false;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyForApi }),
      });
      if (!res.ok || !res.body) {
        throw new Error('Network error talking to AI');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          let evt: StreamEvent;
          try {
            evt = JSON.parse(trimmed) as StreamEvent;
          } catch {
            continue;
          }

          if (evt.type === 'text') {
            if (!started) {
              started = true;
              setThinking(false);
              setMessages((prev) => [
                ...prev,
                {
                  id: assistantId,
                  role: 'assistant',
                  text: '',
                  time: nowTime(),
                  streaming: true,
                },
              ]);
            }
            assistantText += evt.text;
            const currentText = assistantText;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: currentText } : m,
              ),
            );
          } else if (evt.type === 'tool_start') {
            setThinking(true);
            const isInputEmpty =
              !evt.input || Object.keys(evt.input).length === 0;
            const detail = isInputEmpty
              ? undefined
              : Object.entries(evt.input)
                  .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
                  .join(' · ');
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'tool_start',
              title: `Tool call · ${evt.name}`,
              detail,
              payload: evt.input,
            });
          } else if (evt.type === 'tool_result') {
            setThinking(true);
            const result = evt.result as Record<string, unknown> | null;
            let detail: string | undefined;
            if (result && 'slotsFound' in result) {
              detail = `Found ${result.slotsFound} available slots`;
            } else if (result && 'success' in result && result.success) {
              detail = 'Booking persisted';
            } else if (result && 'error' in result) {
              detail = `Error: ${String(result.error)}`;
            }
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'tool_result',
              title: `Tool result · ${evt.name}`,
              detail,
              payload: result ?? {},
            });
          } else if (evt.type === 'booking') {
            const booking = evt.booking;
            assistantId = uid();
            assistantText = '';
            started = false;
            setMessages((prev) => [
              ...prev,
              {
                id: uid(),
                role: 'assistant',
                text: '',
                time: nowTime(),
                booking,
              },
            ]);
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'booking',
              title: `Booking confirmed · ${booking.id}`,
              detail: `${booking.patientName} → ${booking.doctorName}`,
            });
            onBooking(booking);
          } else if (evt.type === 'meta') {
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'language',
              title: `${evt.key}: ${evt.value}`,
            });
          } else if (evt.type === 'done') {
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'thinking',
              title: 'Response complete',
              detail: `tokens · in ${evt.usage.input} · out ${evt.usage.output} · cache-read ${evt.usage.cacheRead}`,
            });
          } else if (evt.type === 'error') {
            onActivity({
              id: uid(),
              ts: Date.now(),
              kind: 'error',
              title: 'AI error',
              detail: evt.message,
            });
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, streaming: false } : m,
        ),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      onActivity({
        id: uid(),
        ts: Date.now(),
        kind: 'error',
        title: 'Network error',
        detail: message,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: 'assistant',
          text: 'Sorry — I had trouble connecting. Please try again.',
          time: nowTime(),
        },
      ]);
    } finally {
      setBusy(false);
      setThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-chatBg overflow-hidden">
      <div className="bg-chatHeader px-3 py-2.5 flex items-center justify-between border-b border-chatBorder/60 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            className="p-1 text-chatMuted hover:text-chatText transition-colors md:hidden"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-chatAccent to-accent2 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            A
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-chatText truncate">
              Al Noor Polyclinic
            </div>
            <div className="text-[11px] text-chatMuted flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-chatAccent animate-pulse-soft" />
              Online · AI Receptionist
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            className="p-2 text-chatMuted hover:text-chatText hover:bg-white/5 rounded-full transition-colors"
            title="Voice call"
          >
            <Video className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="p-2 text-chatMuted hover:text-chatText hover:bg-white/5 rounded-full transition-colors"
            title="Voice call"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="p-2 text-chatMuted hover:text-chatText hover:bg-white/5 rounded-full transition-colors"
            title="More"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto chat-pattern px-3 py-4 space-y-1.5 scrollbar-thin"
      >
        <div className="flex justify-center">
          <div className="text-[10px] text-chatMuted bg-chatBubbleOther px-2.5 py-1 rounded-md inline-flex items-center gap-1">
            <Check className="w-2.5 h-2.5" />
            End-to-end AI · Powered by Claude Opus 4.7
          </div>
        </div>

        {messages.map((m) =>
          m.booking ? (
            <BookingCard key={m.id} booking={m.booking} />
          ) : (
            <MessageBubble
              key={m.id}
              role={m.role}
              text={m.text}
              time={m.time}
              streaming={m.streaming}
              imageDataUrl={m.imageDataUrl}
            />
          ),
        )}

        {thinking && <TypingIndicator />}

        {messages.length <= 1 && (
          <div className="pt-4 space-y-1.5">
            <div className="text-[10px] text-chatMuted text-center mb-1.5">
              Try one of these
            </div>
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSend(p)}
                disabled={busy}
                className="block w-full text-left text-[12px] bg-chatBubbleOther/60 border border-chatBorder/60 hover:border-chatAccent/40 text-chatText px-3 py-2 rounded-lg transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} disabled={busy} />
    </div>
  );
}
