'use client';

import { useState, useEffect } from 'react';
import { formatToColombo12h } from '@/lib/timezone';

interface LiveWorkingTimerProps {
  checkInTime: string | Date;
}

export function LiveWorkingTimer({ checkInTime }: LiveWorkingTimerProps) {
  const [elapsed, setElapsed] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const startDate = typeof checkInTime === 'string' ? new Date(checkInTime) : checkInTime;

    const updateTimer = () => {
      const now = new Date();
      const diffMs = Math.max(0, now.getTime() - startDate.getTime());
      const totalSeconds = Math.floor(diffMs / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setElapsed({ hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [checkInTime]);

  const formattedHours = String(elapsed.hours).padStart(2, '0');
  const formattedMinutes = String(elapsed.minutes).padStart(2, '0');
  const formattedSeconds = String(elapsed.seconds).padStart(2, '0');

  return (
    <div className="flex flex-col items-center justify-center my-6 text-center">
      {/* Active Working Pill */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/90 text-emerald-800 text-xs font-bold tracking-wide uppercase shadow-sm">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
        </span>
        CURRENTLY WORKING
      </div>

      <span className="text-xs font-medium text-slate-500 mt-4 tracking-wide">
        Working Time
      </span>

      {/* Main Large Timer */}
      <div className="text-4xl sm:text-5xl font-black text-indigo-700 tracking-tight mt-1 flex items-baseline gap-1">
        <span>{formattedHours}h</span>
        <span className="text-indigo-600">{formattedMinutes}m</span>
        <span className="text-xs sm:text-sm font-semibold text-slate-400 ml-1">
          {formattedSeconds}s
        </span>
      </div>

      <p className="text-xs font-medium text-slate-500 mt-2">
        Checked In: <span className="font-bold text-slate-700">{formatToColombo12h(checkInTime)}</span>
      </p>
    </div>
  );
}
