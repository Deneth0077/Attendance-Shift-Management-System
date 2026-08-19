import { ShiftType } from '@/types';
import { Sun, Moon } from 'lucide-react';

interface ShiftBadgeProps {
  shift: ShiftType;
  timing?: string;
  variant?: 'card' | 'pill';
  badgeOnly?: boolean;
}

export function ShiftBadge({ shift, timing, variant = 'card', badgeOnly = false }: ShiftBadgeProps) {
  const isDay = shift === 'DAY';

  if (badgeOnly) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          isDay
            ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
            : 'bg-indigo-50 text-indigo-700 border border-indigo-200/60'
        }`}
      >
        {isDay ? <Sun className="w-3 h-3 text-amber-500" /> : <Moon className="w-3 h-3 text-indigo-500" />}
        {isDay ? 'Day Shift' : 'Night Shift'}
      </span>
    );
  }

  if (variant === 'pill') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
          isDay
            ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
            : 'bg-indigo-50 text-indigo-800 border border-indigo-200/80'
        }`}
      >
        {isDay ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
        <span>{isDay ? 'DAY SHIFT' : 'NIGHT SHIFT'}</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-4 border transition-all ${
        isDay
          ? 'bg-white border-slate-200/90 shadow-sm'
          : 'bg-white border-slate-200/90 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            TODAY&apos;S SHIFT
          </span>
          <div className="flex items-center gap-2 mt-1">
            {isDay ? (
              <Sun className="w-5 h-5 text-amber-500" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-500" />
            )}
            <span className="text-base font-bold text-slate-800">
              {isDay ? '☀ DAY SHIFT' : '🌙 NIGHT SHIFT'}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {timing || (isDay ? '07:00 AM → 07:00 PM' : '07:00 PM → 07:00 AM next day')}
          </p>
        </div>

        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          On-site
        </span>
      </div>
    </div>
  );
}
