import mongoose, { Schema, Document } from 'mongoose';
import { IAttendance } from '@/types';

export interface AttendanceDocument extends Omit<IAttendance, '_id'>, Document {}

const AttendanceSchema = new Schema<AttendanceDocument>(
  {
    employeeId: {
      type: String,
      required: true,
      index: true,
    },
    employeeNumber: {
      type: String,
      required: true,
      index: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    attendanceDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    shift: {
      type: String,
      enum: ['DAY', 'NIGHT'],
      required: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
    },
    elapsedMinutes: {
      type: Number,
      default: 0,
    },
    breakMinutes: {
      type: Number,
      default: 60,
    },
    workingMinutes: {
      type: Number,
      default: 0,
    },
    normalWorkingMinutes: {
      type: Number,
      default: 0,
    },
    earlyOtMinutes: {
      type: Number,
      default: 0,
    },
    lateOtMinutes: {
      type: Number,
      default: 0,
    },
    otMinutes: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: [
        'CHECKED_IN',
        'COMPLETED',
        'MISSED_CHECKOUT',
        'MANUALLY_UPDATED',
        'ABSENT',
        'OFF_DAY',
        'LEAVE',
      ],
      default: 'CHECKED_IN',
      index: true,
    },
    attendanceType: {
      type: String,
      enum: ['REGULAR', 'OFF_DAY_WORK', 'HOLIDAY_WORK', 'LEAVE'],
      default: 'REGULAR',
    },
    sessions: [
      {
        checkIn: Date,
        checkOut: Date,
        elapsedMinutes: Number,
      },
    ],
    notes: {
      type: String,
    },
    updatedBy: {
      type: String,
    },
    updatedAtReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to guarantee duplicate protection per shift date
AttendanceSchema.index({ employeeNumber: 1, attendanceDate: 1, shift: 1 });

export const AttendanceModel =
  mongoose.models.Attendance || mongoose.model<AttendanceDocument>('Attendance', AttendanceSchema);
