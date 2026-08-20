import { AttendanceCalculationResult, AttendanceStatus, ShiftType } from '@/types';
import { getShiftBoundaries, determineShiftAndBoundaries } from './shift';

export interface CalculationOptions {
  breakDurationMinutes?: number; // default 60 (1 hour meal break)
  normalWorkingMinutes?: number; // default 480 (8 hours normal shift)
  attendanceDate?: string;
  shift?: ShiftType;
}

export interface OvertimeBreakdown {
  earlyMinutes: number; // Raw early arrival minutes
  earlyOtHours: number; // Floor completed full hours
  earlyOtMinutes: number; // earlyOtHours * 60

  lateMinutes: number; // Raw late departure minutes
  lateOtHours: number; // Floor completed full hours
  lateOtMinutes: number; // lateOtHours * 60

  totalOtHours: number;
  totalOtMinutes: number;
}

/**
 * Calculates Early OT and Late OT based strictly on shift boundaries and completed full hours rule
 */
export function calculateOvertime(
  checkIn: Date,
  checkOut: Date,
  shiftStartTime: Date,
  shiftEndTime: Date
): OvertimeBreakdown {
  const inMillis = checkIn.getTime();
  const outMillis = checkOut.getTime();
  const startMillis = shiftStartTime.getTime();
  const endMillis = shiftEndTime.getTime();

  // Early arrival: checkIn occurred before shiftStartTime
  const rawEarlyMinutes = inMillis < startMillis ? Math.floor((startMillis - inMillis) / (1000 * 60)) : 0;
  const earlyOtHours = Math.floor(rawEarlyMinutes / 60);
  const earlyOtMinutes = earlyOtHours * 60;

  // Late departure: checkOut occurred after shiftEndTime
  const rawLateMinutes = outMillis > endMillis ? Math.floor((outMillis - endMillis) / (1000 * 60)) : 0;
  const lateOtHours = Math.floor(rawLateMinutes / 60);
  const lateOtMinutes = lateOtHours * 60;

  const totalOtHours = earlyOtHours + lateOtHours;
  const totalOtMinutes = earlyOtMinutes + lateOtMinutes;

  return {
    earlyMinutes: rawEarlyMinutes,
    earlyOtHours,
    earlyOtMinutes,
    lateMinutes: rawLateMinutes,
    lateOtHours,
    lateOtMinutes,
    totalOtHours,
    totalOtMinutes,
  };
}

/**
 * Complete Attendance calculation engine
 * Standard Shift Rule:
 * - 8 Normal Working Hours (480 minutes)
 * - 1 Hour Meal Break Deduction (60 minutes) when working OT / long shift
 * - Remaining completed hours count as Overtime (OT)
 * Example: 12 Hours total presence = 8 Normal Hours + 1 Hour Meal Break + 3 Hours OT
 */
export function calculateAttendanceRecord(
  checkInInput: Date | string,
  checkOutInput?: Date | string | null,
  options: CalculationOptions = {}
): AttendanceCalculationResult {
  const checkIn = typeof checkInInput === 'string' ? new Date(checkInInput) : checkInInput;
  const checkOut = checkOutInput ? (typeof checkOutInput === 'string' ? new Date(checkOutInput) : checkOutInput) : undefined;
  
  const targetNormalMinutes = options.normalWorkingMinutes !== undefined ? options.normalWorkingMinutes : 480; // 8 hours
  const targetBreakMinutes = options.breakDurationMinutes !== undefined ? options.breakDurationMinutes : 60; // 1 hour meal break

  let shift: ShiftType;
  let attendanceDate: string;
  let shiftStartTime: Date;
  let shiftEndTime: Date;

  if (options.attendanceDate && options.shift) {
    attendanceDate = options.attendanceDate;
    shift = options.shift;
    const boundaries = getShiftBoundaries(attendanceDate, shift);
    shiftStartTime = boundaries.shiftStartTime;
    shiftEndTime = boundaries.shiftEndTime;
  } else {
    const detected = determineShiftAndBoundaries(checkIn);
    shift = detected.shift;
    attendanceDate = detected.attendanceDate;
    shiftStartTime = detected.shiftStartTime;
    shiftEndTime = detected.shiftEndTime;
  }

  // If not checked out yet
  if (!checkOut) {
    return {
      attendanceDate,
      shift,
      checkIn,
      checkOut: undefined,
      elapsedMinutes: 0,
      breakMinutes: 0,
      workingMinutes: 0,
      normalWorkingMinutes: 0,
      earlyOtMinutes: 0,
      lateOtMinutes: 0,
      otMinutes: 0,
      status: 'CHECKED_IN',
    };
  }

  // Elapsed duration in minutes
  const rawElapsedMinutes = Math.max(0, Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60)));

  let normalWorkingMinutes = 0;
  let breakMinutes = 0;
  let rawOtMinutes = 0;

  if (rawElapsedMinutes <= targetNormalMinutes) {
    // Under or equal to 8 hours
    normalWorkingMinutes = rawElapsedMinutes;
    breakMinutes = 0;
    rawOtMinutes = 0;
  } else if (rawElapsedMinutes <= targetNormalMinutes + targetBreakMinutes) {
    // Between 8 hours and 9 hours (e.g. 8.5 hours)
    normalWorkingMinutes = targetNormalMinutes;
    breakMinutes = rawElapsedMinutes - targetNormalMinutes;
    rawOtMinutes = 0;
  } else {
    // Over 9 hours (e.g. 12 hours)
    normalWorkingMinutes = targetNormalMinutes; // 480 mins (8 hours)
    breakMinutes = targetBreakMinutes; // 60 mins (1 hour)
    rawOtMinutes = rawElapsedMinutes - targetNormalMinutes - targetBreakMinutes; // e.g. 720 - 480 - 60 = 180 mins (3 hours)
  }

  // Completed full hours rule for OT
  const completedOtHours = Math.floor(rawOtMinutes / 60);
  const otMinutes = completedOtHours * 60;

  // Early OT vs Late OT breakdown
  const inMillis = checkIn.getTime();
  const startMillis = shiftStartTime.getTime();
  const rawEarlyMinutes = inMillis < startMillis ? Math.floor((startMillis - inMillis) / (1000 * 60)) : 0;
  const earlyOtHours = Math.min(completedOtHours, Math.floor(rawEarlyMinutes / 60));
  const earlyOtMinutes = earlyOtHours * 60;
  const lateOtMinutes = Math.max(0, otMinutes - earlyOtMinutes);

  // Net working minutes = Normal working + OT
  const netWorkingMinutes = normalWorkingMinutes + otMinutes;

  const status: AttendanceStatus = 'COMPLETED';

  return {
    attendanceDate,
    shift,
    checkIn,
    checkOut,
    elapsedMinutes: rawElapsedMinutes,
    breakMinutes,
    workingMinutes: netWorkingMinutes,
    normalWorkingMinutes,
    earlyOtMinutes,
    lateOtMinutes,
    otMinutes,
    status,
  };
}
