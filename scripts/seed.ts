import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { EmployeeModel } from '../src/models/Employee';
import { AttendanceModel } from '../src/models/Attendance';
import { CompanySettingsModel } from '../src/models/CompanySettings';
import { AuditLogModel } from '../src/models/AuditLog';

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://chathurangakhd_db_user:nBQlyRr9rSlnAVy5@cluster0.mv7ovh7.mongodb.net/attendance_db?retryWrites=true&w=majority&appName=Cluster0';

async function seedDatabase() {
  console.log('Connecting to MongoDB Atlas at:', MONGODB_URI.replace(/:([^:@]+)@/, ':****@'));
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected successfully to MongoDB Atlas!');

  // 1. Company Settings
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
  console.log('✅ Company settings seeded.');

  // 2. Employees
  await EmployeeModel.deleteMany({});
  const hashedEmpPin = await bcrypt.hash('1234', 10);
  const hashedAdminPin = await bcrypt.hash('admin123', 10);

  const emp828 = await EmployeeModel.create({
    employeeNumber: '828',
    name: 'KD Chathuranga',
    pin: hashedEmpPin,
    role: 'EMPLOYEE',
    department: 'IT',
    position: 'Software Engineer',
    status: 'ACTIVE',
    phone: '+94 77 123 4567',
    joinedDate: '2023-01-15',
  });

  const emp101 = await EmployeeModel.create({
    employeeNumber: '101',
    name: 'HR Admin Manager',
    pin: hashedAdminPin,
    role: 'ADMIN',
    department: 'Human Resources',
    position: 'HR Director',
    status: 'ACTIVE',
    phone: '+94 71 987 6543',
    joinedDate: '2021-06-01',
  });

  const emp412 = await EmployeeModel.create({
    employeeNumber: '412',
    name: 'Sarah Jenkins',
    pin: hashedEmpPin,
    role: 'EMPLOYEE',
    department: 'Operations',
    position: 'Shift Supervisor',
    status: 'ACTIVE',
    phone: '+94 76 555 1234',
    joinedDate: '2022-03-10',
  });

  const emp550 = await EmployeeModel.create({
    employeeNumber: '550',
    name: 'Nuwan Perera',
    pin: hashedEmpPin,
    role: 'EMPLOYEE',
    department: 'Logistics',
    position: 'Fleet Specialist',
    status: 'ACTIVE',
    phone: '+94 75 444 8899',
    joinedDate: '2023-08-01',
  });

  const emp604 = await EmployeeModel.create({
    employeeNumber: '604',
    name: 'Anoma Silva',
    pin: hashedEmpPin,
    role: 'EMPLOYEE',
    department: 'Quality Assurance',
    position: 'QA Engineer',
    status: 'ACTIVE',
    phone: '+94 70 333 2211',
    joinedDate: '2024-02-15',
  });

  console.log('✅ Employees seeded.');

  // 3. Attendances
  await AttendanceModel.deleteMany({});
  await AttendanceModel.insertMany([
    {
      employeeId: emp828._id.toString(),
      employeeNumber: '828',
      employeeName: 'KD Chathuranga',
      attendanceDate: '2026-08-19',
      shift: 'DAY',
      checkIn: new Date('2026-08-19T01:34:00.000Z'), // 07:04 AM Colombo
      checkOut: new Date('2026-08-19T16:00:00.000Z'), // 09:30 PM Colombo
      elapsedMinutes: 866,
      breakMinutes: 60,
      workingMinutes: 806, // 13h 26m
      normalWorkingMinutes: 686,
      earlyOtMinutes: 0,
      lateOtMinutes: 120, // 2h OT
      otMinutes: 120,
      status: 'COMPLETED',
      attendanceType: 'REGULAR',
    },
    {
      employeeId: emp828._id.toString(),
      employeeNumber: '828',
      employeeName: 'KD Chathuranga',
      attendanceDate: '2026-08-18',
      shift: 'NIGHT',
      checkIn: new Date('2026-08-18T13:32:00.000Z'), // 07:02 PM Colombo
      checkOut: new Date('2026-08-19T01:31:00.000Z'), // 07:01 AM Colombo
      elapsedMinutes: 719,
      breakMinutes: 60,
      workingMinutes: 659,
      normalWorkingMinutes: 659,
      earlyOtMinutes: 0,
      lateOtMinutes: 0,
      otMinutes: 0,
      status: 'COMPLETED',
      attendanceType: 'REGULAR',
    },
    {
      employeeId: emp828._id.toString(),
      employeeNumber: '828',
      employeeName: 'KD Chathuranga',
      attendanceDate: '2026-08-17',
      shift: 'DAY',
      checkIn: new Date('2026-08-17T00:30:00.000Z'), // 06:00 AM Colombo
      checkOut: new Date('2026-08-17T14:00:00.000Z'), // 07:30 PM Colombo
      elapsedMinutes: 810,
      breakMinutes: 60,
      workingMinutes: 750,
      normalWorkingMinutes: 690,
      earlyOtMinutes: 60, // 1h early OT
      lateOtMinutes: 0,
      otMinutes: 60,
      status: 'COMPLETED',
      attendanceType: 'REGULAR',
    },
    {
      employeeId: emp412._id.toString(),
      employeeNumber: '412',
      employeeName: 'Sarah Jenkins',
      attendanceDate: '2026-08-19',
      shift: 'DAY',
      checkIn: new Date('2026-08-19T01:30:00.000Z'), // 07:00 AM Colombo
      elapsedMinutes: 0,
      breakMinutes: 60,
      workingMinutes: 0,
      normalWorkingMinutes: 0,
      earlyOtMinutes: 0,
      lateOtMinutes: 0,
      otMinutes: 0,
      status: 'CHECKED_IN',
      attendanceType: 'REGULAR',
    },
  ]);
  console.log('✅ Attendances seeded.');

  // 4. Audit Logs
  await AuditLogModel.deleteMany({});
  await AuditLogModel.create({
    userId: emp101._id.toString(),
    employeeNumber: '101',
    userName: 'HR Admin Manager',
    action: 'SETTINGS_UPDATED',
    description: 'MongoDB Atlas initial setup and synchronization complete.',
    timestamp: new Date(),
  });
  console.log('✅ Audit logs seeded.');

  await mongoose.disconnect();
  console.log('🎉 MongoDB Atlas Database successfully initialized and seeded!');
}

seedDatabase().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
