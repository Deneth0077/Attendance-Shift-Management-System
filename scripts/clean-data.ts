import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { EmployeeModel } from '../src/models/Employee';
import { AttendanceModel } from '../src/models/Attendance';
import { CompanySettingsModel } from '../src/models/CompanySettings';
import { AuditLogModel } from '../src/models/AuditLog';

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://chathurangakhd_db_user:nBQlyRr9rSlnAVy5@cluster0.mv7ovh7.mongodb.net/attendance_db?retryWrites=true&w=majority&appName=Cluster0';

async function cleanData() {
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB Atlas.');

  // 1. Clear all previous sample attendance records
  await AttendanceModel.deleteMany({});
  console.log('🧹 Cleaned all sample attendance records.');

  // 2. Clear all previous sample employees
  await EmployeeModel.deleteMany({});
  console.log('🧹 Cleaned all sample employees.');

  // 3. Create only the default Admin account
  const hashedAdminPin = await bcrypt.hash('admin123', 10);
  await EmployeeModel.create({
    employeeNumber: '101',
    name: 'HR Admin Manager',
    pin: hashedAdminPin,
    role: 'ADMIN',
    department: 'Human Resources',
    position: 'HR Director',
    status: 'ACTIVE',
    phone: '+94 71 987 6543',
    joinedDate: '2026-01-01',
  });
  console.log('✅ Default Admin account created (ID: 101, PIN: admin123).');

  // 4. Ensure Company Settings exist
  await CompanySettingsModel.deleteMany({});
  await CompanySettingsModel.create({
    companyName: 'Attendance Portal Enterprise',
    dayShiftStart: '07:00',
    dayShiftEnd: '19:00',
    nightShiftStart: '19:00',
    nightShiftEnd: '07:00',
    breakDurationMinutes: 60,
    otApprovalRequired: false,
    otCalculationMethod: 'COMPLETED_FULL_HOURS',
    timezone: 'Asia/Colombo',
  });
  console.log('✅ Company settings configured.');

  // 5. Reset Audit Log
  await AuditLogModel.deleteMany({});
  await AuditLogModel.create({
    userId: 'admin-101',
    employeeNumber: '101',
    userName: 'HR Admin Manager',
    action: 'SETTINGS_UPDATED',
    description: 'System reset to clean state with Admin credentials active.',
    timestamp: new Date(),
  });
  console.log('✅ Clean audit log initialized.');

  await mongoose.disconnect();
  console.log('🎉 Sample data removed successfully! Database is clean and ready.');
}

cleanData().catch((err) => {
  console.error('❌ Clean data failed:', err);
  process.exit(1);
});
