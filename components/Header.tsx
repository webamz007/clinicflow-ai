'use client';

import { Sparkles, Activity } from 'lucide-react';

export default function Header(): React.ReactElement {
  return (
    <header className="border-b border-border/40 backdrop-blur-md sticky top-0 z-30 bg-bg/70">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent2 flex items-center justify-center shadow-lg shadow-accent/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">
              <span className="gradient-text">ClinicFlow AI</span>
            </h1>
            <p className="text-[11px] text-muted -mt-0.5">
              AI receptionist · Claude Opus 4.7 · MCP-style tool use
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-success animate-pulse-soft" />
            <span>Live demo</span>
          </span>
        </div>
      </div>
    </header>
  );
}
