import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@/types';

export interface AuditLogDocument extends Omit<IAuditLog, '_id'>, Document {}

const AuditLogSchema = new Schema<AuditLogDocument>(
  {
    userId: { type: String, required: true, index: true },
    employeeNumber: { type: String, index: true },
    userName: { type: String },
    action: {
      type: String,
      enum: [
        'LOGIN',
        'LOGOUT',
        'CHECK_IN',
        'CHECK_OUT',
        'ATTENDANCE_UPDATED',
        'EMPLOYEE_CREATED',
        'EMPLOYEE_UPDATED',
        'PIN_RESET',
        'SETTINGS_UPDATED',
        'EXCEL_IMPORTED',
        'EXCEL_EXPORTED',
      ],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const AuditLogModel =
  mongoose.models.AuditLog || mongoose.model<AuditLogDocument>('AuditLog', AuditLogSchema);
