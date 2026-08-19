import mongoose, { Schema, Document } from 'mongoose';
import { ICompanySettings } from '@/types';

export interface CompanySettingsDocument extends Omit<ICompanySettings, '_id'>, Document {}

const CompanySettingsSchema = new Schema<CompanySettingsDocument>(
  {
    dayShiftStart: { type: String, default: '07:00' },
    dayShiftEnd: { type: String, default: '19:00' },
    nightShiftStart: { type: String, default: '19:00' },
    nightShiftEnd: { type: String, default: '07:00' },
    breakDurationMinutes: { type: Number, default: 60 },
    otApprovalRequired: { type: Boolean, default: false },
    otCalculationMethod: { type: String, default: 'COMPLETED_FULL_HOURS' },
    timezone: { type: String, default: 'Asia/Colombo' },
    companyName: { type: String, default: 'Attendance Portal Enterprise' },
  },
  { timestamps: true }
);

export const CompanySettingsModel =
  mongoose.models.CompanySettings ||
  mongoose.model<CompanySettingsDocument>('CompanySettings', CompanySettingsSchema);
