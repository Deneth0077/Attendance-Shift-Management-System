import { AttendanceCalculationResult, AttendanceStatus, ShiftType } from '@/types';
import { getShiftBoundaries, determineShiftAndBoundaries } from './shift';

export interface CalculationOptions {
  breakDurationMinutes?: number; // default 60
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
 */
export function calculateAttendanceRecord(
  checkInInput: Date | string,
  checkOutInput?: Date | string | null,
  options: CalculationOptions = {}
): AttendanceCalculationResult {
  const checkIn = typeof checkInInput === 'string' ? new Date(checkInInput) : checkInInput;
  const checkOut = checkOutInput ? (typeof checkOutInput === 'string' ? new Date(checkOutInput) : checkOutInput) : undefined;
  
  const breakMinutes = options.breakDurationMinutes !== undefined ? options.breakDurationMinutes : 60;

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

  // Net working time = max(0, elapsed - break)
  const netWorkingMinutes = Math.max(0, rawElapsedMinutes - breakMinutes);

  // OT calculation
  const ot = calculateOvertime(checkIn, checkOut, shiftStartTime, shiftEndTime);

  // Normal Working Minutes (Net working minutes minus Overtime, or up to the 11h standard shift length)
  const normalWorkingMinutes = Math.max(0, netWorkingMinutes - ot.totalOtMinutes);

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
    earlyOtMinutes: ot.earlyOtMinutes,
    lateOtMinutes: ot.lateOtMinutes,
    otMinutes: ot.totalOtMinutes,
    status,
  };
}
