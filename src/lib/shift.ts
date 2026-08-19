import { ShiftType } from '@/types';
import { getColomboTimeParts, getColomboDateString, createDateFromColomboParts } from './timezone';

export interface ShiftInfo {
  shift: ShiftType;
  attendanceDate: string; // YYYY-MM-DD
  shiftStartTime: Date;
  shiftEndTime: Date;
  shiftLabel: string;
  shiftTimingDisplay: string;
}

/**
 * Detects the shift and computes official shift boundary times based on checkIn date/time
 */
export function determineShiftAndBoundaries(checkInDate: Date): ShiftInfo {
  const parts = getColomboTimeParts(checkInDate);
  const timeInMinutes = parts.hours * 60 + parts.minutes;

  // Window for Day Shift: 04:00 AM (240 mins) to 16:59 PM (1019 mins)
  // Check-ins between 04:00 and 07:00 are early arrivals for Day Shift (07:00 -> 19:00)
  // Check-ins between 07:00 and 16:59 are normal/regular Day Shift
  const isDayShift = timeInMinutes >= 240 && timeInMinutes < 1020;

  if (isDayShift) {
    const attendanceDate = getColomboDateString(checkInDate);
    const shiftStartTime = createDateFromColomboParts(attendanceDate, '07:00');
    const shiftEndTime = createDateFromColomboParts(attendanceDate, '19:00');

    return {
      shift: 'DAY',
      attendanceDate,
      shiftStartTime,
      shiftEndTime,
      shiftLabel: 'DAY SHIFT',
      shiftTimingDisplay: '07:00 AM → 07:00 PM',
    };
  } else {
    // Night shift window:
    // 17:00 (1020 mins) to 23:59 -> Night shift of current day (starts at 19:00)
    // 00:00 to 03:59 (239 mins) -> Late check-in for Night shift started previous day
    let attendanceDate: string;
    if (timeInMinutes < 240) {
      // Belongs to previous day's night shift
      const prevDayDate = new Date(checkInDate.getTime() - 24 * 60 * 60 * 1000);
      attendanceDate = getColomboDateString(prevDayDate);
    } else {
      attendanceDate = getColomboDateString(checkInDate);
    }

    const shiftStartTime = createDateFromColomboParts(attendanceDate, '19:00');
    // Shift end is 07:00 on the following day (12 hours later)
    const shiftEndTime = new Date(shiftStartTime.getTime() + 12 * 60 * 60 * 1000);

    return {
      shift: 'NIGHT',
      attendanceDate,
      shiftStartTime,
      shiftEndTime,
      shiftLabel: 'NIGHT SHIFT',
      shiftTimingDisplay: '07:00 PM → 07:00 AM next day',
    };
  }
}

/**
 * Given an existing attendanceDate and shift type, calculates the exact shift boundaries
 */
export function getShiftBoundaries(attendanceDate: string, shift: ShiftType): { shiftStartTime: Date; shiftEndTime: Date } {
  if (shift === 'DAY') {
    return {
      shiftStartTime: createDateFromColomboParts(attendanceDate, '07:00'),
      shiftEndTime: createDateFromColomboParts(attendanceDate, '19:00'),
    };
  } else {
    const shiftStartTime = createDateFromColomboParts(attendanceDate, '19:00');
    const shiftEndTime = new Date(shiftStartTime.getTime() + 12 * 60 * 60 * 1000);
    return {
      shiftStartTime,
      shiftEndTime,
    };
  }
}

/**
 * Returns current expected shift for the current moment
 */
export function getCurrentShift(): ShiftInfo {
  return determineShiftAndBoundaries(new Date());
}
