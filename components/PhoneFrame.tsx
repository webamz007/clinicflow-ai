'use client';

import { useEffect, useState } from 'react';
import { Wifi, BatteryFull, Signal } from 'lucide-react';

export default function PhoneFrame({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const tick = (): void => {
      setTime(
        new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: false,
        }),
      );
    };
    tick();
    const interval = setInterval(tick, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="phone-shadow rounded-[2.5rem] bg-black p-1.5 w-full max-w-[400px] mx-auto">
      <div className="rounded-[2.2rem] overflow-hidden bg-chatBg flex flex-col h-[700px] relative">
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-7 pt-2 pb-1 bg-chatHeader text-white text-[11px] font-medium">
          <span className="font-mono">{time}</span>
          <div className="absolute left-1/2 -translate-x-1/2 top-1.5 w-20 h-5 bg-black rounded-b-2xl" />
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <BatteryFull className="w-4 h-4" />
          </div>
        </div>

        <div className="pt-7 flex-1 flex flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
