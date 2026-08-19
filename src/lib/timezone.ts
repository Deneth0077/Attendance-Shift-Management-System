export const TIMEZONE = 'Asia/Colombo';

export interface LocalTimeParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hours: number; // 0-23
  minutes: number; // 0-59
  seconds: number; // 0-59
  dayOfWeek: string;
  monthName: string;
}

/**
 * Extracts date & time parts in Asia/Colombo timezone from any Date or ISO string
 */
export function getColomboTimeParts(dateInput: Date | string | number = new Date()): LocalTimeParts {
  const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
    weekday: 'long',
  });

  const parts = formatter.formatToParts(date);
  const partMap: Record<string, string> = {};
  for (const part of parts) {
    partMap[part.type] = part.value;
  }

  const monthFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    month: 'long',
  });

  const hours = parseInt(partMap.hour, 10) === 24 ? 0 : parseInt(partMap.hour, 10);

  return {
    year: parseInt(partMap.year, 10),
    month: parseInt(partMap.month, 10),
    day: parseInt(partMap.day, 10),
    hours,
    minutes: parseInt(partMap.minute, 10),
    seconds: parseInt(partMap.second, 10),
    dayOfWeek: partMap.weekday || '',
    monthName: monthFormatter.format(date),
  };
}

/**
 * Returns current date string in YYYY-MM-DD in Asia/Colombo
 */
export function getColomboDateString(dateInput: Date | string | number = new Date()): string {
  const parts = getColomboTimeParts(dateInput);
  const yyyy = parts.year;
  const mm = String(parts.month).padStart(2, '0');
  const dd = String(parts.day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns formatted 12-hour time string e.g. "07:04 AM"
 */
export function formatToColombo12h(dateInput?: Date | string | null): string {
  if (!dateInput) return '--:--';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '--:--';

  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Returns formatted 24-hour time string e.g. "07:04" or "19:05"
 */
export function formatToColombo24h(dateInput?: Date | string | null): string {
  if (!dateInput) return '--:--';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '--:--';

  const parts = getColomboTimeParts(date);
  return `${String(parts.hours).padStart(2, '0')}:${String(parts.minutes).padStart(2, '0')}`;
}

/**
 * Returns long formatted date e.g. "Wednesday, 19 August 2026"
 */
export function formatColomboLongDate(dateInput: Date | string | number = new Date()): string {
  const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats date as "19 AUG 2026" or "19-Aug-2026"
 */
export function formatCardDate(dateInput: Date | string): string {
  const parts = getColomboTimeParts(dateInput);
  const monthShort = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, month: 'short' })
    .format(typeof dateInput === 'string' ? new Date(dateInput) : dateInput)
    .toUpperCase();
  return `${parts.day} ${monthShort} ${parts.year}`;
}

/**
 * Creates a UTC Date object representing specific Colombo local date and time (YYYY-MM-DD HH:mm)
 */
export function createDateFromColomboParts(dateStr: string, timeStr: string): Date {
  // dateStr: "2026-08-19", timeStr: "07:04" or "19:05"
  const [year, month, day] = dateStr.split('-').map((v) => parseInt(v, 10));
  const [hours, minutes] = timeStr.split(':').map((v) => parseInt(v, 10));
  
  // Asia/Colombo is UTC+5:30 (330 minutes)
  const utcMillis = Date.UTC(year, month - 1, day, hours, minutes, 0) - 5.5 * 60 * 60 * 1000;
  return new Date(utcMillis);
}

/**
 * Helper to format minutes into "Xh Ym" or "00h 00m"
 */
export function formatMinutesToHoursMins(totalMinutes: number): string {
  const isNegative = totalMinutes < 0;
  const absMinutes = Math.abs(Math.round(totalMinutes));
  const hours = Math.floor(absMinutes / 60);
  const minutes = absMinutes % 60;
  const prefix = isNegative ? '-' : '';
  return `${prefix}${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

/**
 * Helper to format minutes into clean short "Xh" if 0 mins, or "Xh Ym"
 */
export function formatMinutesShort(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (minutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${minutes}m`;
}
