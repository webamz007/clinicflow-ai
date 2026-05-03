'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Wrench,
  CheckCircle2,
  Languages,
  Brain,
  AlertCircle,
  CalendarCheck,
} from 'lucide-react';

export interface ActivityEvent {
  id: string;
  ts: number;
  kind: 'tool_start' | 'tool_result' | 'thinking' | 'language' | 'booking' | 'error';
  title: string;
  detail?: string;
  payload?: Record<string, unknown>;
}

const KIND_STYLES: Record<
  ActivityEvent['kind'],
  { icon: React.ReactElement; ring: string }
> = {
  tool_start: {
    icon: <Wrench className="w-3 h-3" />,
    ring: 'text-accent border-accent/30 bg-accent/10',
  },
  tool_result: {
    icon: <CheckCircle2 className="w-3 h-3" />,
    ring: 'text-success border-success/30 bg-success/10',
  },
  thinking: {
    icon: <Brain className="w-3 h-3" />,
    ring: 'text-accent2 border-accent2/30 bg-accent2/10',
  },
  language: {
    icon: <Languages className="w-3 h-3" />,
    ring: 'text-muted border-border/40 bg-panel',
  },
  booking: {
    icon: <CalendarCheck className="w-3 h-3" />,
    ring: 'text-chatAccent border-chatAccent/30 bg-chatAccent/10',
  },
  error: {
    icon: <AlertCircle className="w-3 h-3" />,
    ring: 'text-danger border-danger/30 bg-danger/10',
  },
};

function ago(ts: number, now: number): string {
  const sec = Math.max(0, Math.floor((now - ts) / 1000));
  if (sec < 5) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  return `${Math.floor(min / 60)}h ago`;
}

export interface ActivityPanelProps {
  events: ActivityEvent[];
  stats: {
    messages: number;
    bookings: number;
    avgLatencyMs: number;
    cacheHitRate: number;
  };
}

export default function ActivityPanel({
  events,
  stats,
}: ActivityPanelProps): React.ReactElement {
  const [now, setNow] = useState(() => Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [events.length]);

  return (
    <div className="glass rounded-2xl flex flex-col h-full overflow-hidden">
      <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-success/20 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5 text-success animate-pulse-soft" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-text">Live AI Activity</h2>
            <p className="text-[10px] text-muted -mt-0.5">
              Every tool call, every decision — visible
            </p>
          </div>
        </div>
        <span className="text-[10px] text-success bg-success/10 border border-success/30 px-2 py-0.5 rounded-full font-mono">
          LIVE
        </span>
      </div>

      <div className="px-5 py-4 grid grid-cols-2 gap-3 border-b border-border/40">
        <Stat label="Messages today" value={stats.messages.toString()} accent="text-accent" />
        <Stat label="Bookings made" value={stats.bookings.toString()} accent="text-chatAccent" />
        <Stat
          label="Avg AI latency"
          value={`${(stats.avgLatencyMs / 1000).toFixed(1)}s`}
          accent="text-accent2"
        />
        <Stat
          label="Prompt cache"
          value={`${Math.round(stats.cacheHitRate * 100)}%`}
          accent="text-success"
        />
      </div>

      <div className="px-5 py-3 text-[10px] uppercase tracking-wider text-muted">
        Event stream
      </div>

      <div
        ref={containerRef}
        className="flex-1 px-5 pb-5 overflow-y-auto scrollbar-thin space-y-2 min-h-0"
      >
        {events.length === 0 ? (
          <div className="text-xs text-muted py-6 text-center italic">
            Send a message in the chat — events will appear here as the AI works.
          </div>
        ) : (
          events.map((e) => {
            const s = KIND_STYLES[e.kind];
            return (
              <div
                key={e.id}
                className="flex gap-2.5 items-start text-xs p-2.5 rounded-lg bg-panel/40 border border-border/40 animate-fade-in"
              >
                <div
                  className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center ${s.ring}`}
                >
                  {s.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-text leading-snug break-words font-medium">
                    {e.title}
                  </div>
                  {e.detail && (
                    <div className="text-muted text-[11px] mt-0.5 leading-relaxed break-words">
                      {e.detail}
                    </div>
                  )}
                  <div className="text-[10px] text-muted/70 mt-1">{ago(e.ts, now)}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}): React.ReactElement {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`text-base font-semibold font-mono ${accent}`}>{value}</div>
    </div>
  );
}
