import mongoose, { Schema, Document } from 'mongoose';
import { IEmployee } from '@/types';

export interface EmployeeDocument extends Omit<IEmployee, '_id'>, Document {}

const EmployeeSchema = new Schema<EmployeeDocument>(
  {
    employeeNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    pin: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['EMPLOYEE', 'ADMIN', 'HR'],
      default: 'EMPLOYEE',
    },
    department: {
      type: String,
      default: 'General',
    },
    position: {
      type: String,
      default: 'Team Member',
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'DISABLED'],
      default: 'ACTIVE',
    },
    phone: {
      type: String,
    },
    avatarUrl: {
      type: String,
    },
    joinedDate: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const EmployeeModel =
  mongoose.models.Employee || mongoose.model<EmployeeDocument>('Employee', EmployeeSchema);
