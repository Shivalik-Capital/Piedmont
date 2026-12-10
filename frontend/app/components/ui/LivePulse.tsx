'use client';

import { useState, useEffect } from 'react';
import { getGlobalSessionName } from '../../lib/market-helpers';

export function ActiveDot({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <span className="relative flex h-2 w-2 ml-1.5 items-center justify-center shrink-0">
      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#15803d]" />
    </span>
  );
}

export default function LivePulse() {
  const [session, setSession] = useState<{ label: string; active: boolean }>({
    label: 'Market session',
    active: false,
  });

  useEffect(() => {
    const update = () => setSession(getGlobalSessionName());
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!session.active) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f3f1ec] border border-[#e4e1da]">
        <span className="text-xs text-[#5e5d58] font-medium whitespace-nowrap">
          {session.label}
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe]">
      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#15803d]" />
      <span className="text-xs text-[#1d4ed8] font-medium whitespace-nowrap">
        {session.label}
      </span>
    </div>
  );
}
