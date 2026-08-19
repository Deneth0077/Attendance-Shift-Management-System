export type UserRole = 'EMPLOYEE' | 'ADMIN' | 'HR';

export type ShiftType = 'DAY' | 'NIGHT';

export type AttendanceStatus =
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'MISSED_CHECKOUT'
  | 'MANUALLY_UPDATED'
  | 'ABSENT'
  | 'OFF_DAY'
  | 'LEAVE';

export type AttendanceType =
  | 'REGULAR'
  | 'OFF_DAY_WORK'
  | 'HOLIDAY_WORK'
  | 'LEAVE';

export interface IEmployee {
  _id?: string;
  id?: string;
  employeeNumber: string; // e.g. "828"
  name: string;
  pin?: string; // hashed
  role: UserRole;
  department: string;
  position: string;
  status: 'ACTIVE' | 'DISABLED';
  phone?: string;
  avatarUrl?: string;
  joinedDate?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface IAttendanceSession {
  checkIn: Date | string;
  checkOut?: Date | string;
  elapsedMinutes?: number;
}

export interface IAttendance {
  _id?: string;
  id?: string;
  employeeId: string;
  employeeNumber: string;
  employeeName: string;
  attendanceDate: string; // "YYYY-MM-DD" e.g. "2026-08-19"
  shift: ShiftType; // 'DAY' | 'NIGHT'
  checkIn: Date | string;
  checkOut?: Date | string;
  elapsedMinutes: number;
  breakMinutes: number;
  workingMinutes: number; // Net working time in minutes
  normalWorkingMinutes: number; // Regular working hours capped to normal shift
  earlyOtMinutes: number; // Early arrival OT (completed full hours)
  lateOtMinutes: number; // Late departure OT (completed full hours)
  otMinutes: number; // Total completed OT hours in minutes
  status: AttendanceStatus;
  attendanceType: AttendanceType;
  sessions?: IAttendanceSession[];
  notes?: string;
  updatedBy?: string;
  updatedAtReason?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface ICompanySettings {
  dayShiftStart: string; // "07:00"
  dayShiftEnd: string; // "19:00"
  nightShiftStart: string; // "19:00"
  nightShiftEnd: string; // "07:00"
  breakDurationMinutes: number; // 60
  otApprovalRequired: boolean; // false
  otCalculationMethod: 'COMPLETED_FULL_HOURS' | 'ROUND_NEAREST';
  timezone: string; // "Asia/Colombo"
  companyName: string;
}

export interface IAuditLog {
  _id?: string;
  id?: string;
  userId: string;
  employeeNumber?: string;
  userName?: string;
  action:
    | 'LOGIN'
    | 'LOGOUT'
    | 'CHECK_IN'
    | 'CHECK_OUT'
    | 'ATTENDANCE_UPDATED'
    | 'EMPLOYEE_CREATED'
    | 'EMPLOYEE_UPDATED'
    | 'PIN_RESET'
    | 'SETTINGS_UPDATED'
    | 'EXCEL_IMPORTED'
    | 'EXCEL_EXPORTED';
  description: string;
  metadata?: Record<string, unknown>;
  timestamp: Date | string;
}

export interface AttendanceCalculationResult {
  attendanceDate: string;
  shift: ShiftType;
  checkIn: Date;
  checkOut?: Date;
  elapsedMinutes: number;
  breakMinutes: number;
  workingMinutes: number;
  normalWorkingMinutes: number;
  earlyOtMinutes: number;
  lateOtMinutes: number;
  otMinutes: number;
  status: AttendanceStatus;
}

export interface MonthlyStats {
  daysWorked: number;
  totalWorkingMinutes: number;
  totalOtMinutes: number;
  totalBreakMinutes: number;
  dayShiftsCount: number;
  nightShiftsCount: number;
  missedCheckoutsCount: number;
}
