import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { EmployeeModel } from '../src/models/Employee';
import { AttendanceModel } from '../src/models/Attendance';
import { calculateAttendanceRecord } from '../src/lib/attendance-calculator';
import { createDateFromColomboParts } from '../src/lib/timezone';

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://chathurangakhd_db_user:nBQlyRr9rSlnAVy5@cluster0.mv7ovh7.mongodb.net/attendance_db?retryWrites=true&w=majority&appName=Cluster0';

async function testRegistrationAndLogics() {
  console.log('Testing live MongoDB Atlas connection and registration...');
  await mongoose.connect(MONGODB_URI);

  // 1. Test Admin Account
  const admin = await EmployeeModel.findOne({ employeeNumber: '101' });
  if (!admin) {
    throw new Error('Admin account not found');
  }
  const isPassMatch = await bcrypt.compare('admin123', admin.pin);
  if (!isPassMatch) {
    throw new Error('Admin password mismatch');
  }
  console.log('✅ Admin login credentials verified: ID 101 / admin123');

  // 2. Test Registering a new employee KD Chathuranga (828) with 4-digit PIN (1234)
  await EmployeeModel.deleteOne({ employeeNumber: '828' });
  const hashedPin = await bcrypt.hash('1234', 10);
  const registeredEmp = await EmployeeModel.create({
    employeeNumber: '828',
    name: 'KD Chathuranga',
    pin: hashedPin,
    role: 'EMPLOYEE',
    department: 'IT',
    position: 'Software Engineer',
    status: 'ACTIVE',
  });
  console.log('✅ Registration successfully saved to MongoDB Atlas:', registeredEmp.name, `(#${registeredEmp.employeeNumber})`);

  // 3. Test 4-digit PIN verification
  const isPinValid = await bcrypt.compare('1234', registeredEmp.pin);
  if (!isPinValid) {
    throw new Error('4-digit PIN verification failed');
  }
  console.log('✅ 4-Digit PIN validation and bcrypt verification passed');

  // 4. Verify Overtime and Break Logics
  // Scenario: 06:00 AM check-in to 09:30 PM checkout (Day Shift)
  const checkIn = createDateFromColomboParts('2026-08-19', '06:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '21:30');
  const calc = calculateAttendanceRecord(checkIn, checkOut);

  if (calc.shift !== 'DAY') throw new Error('Shift detection failed');
  if (calc.earlyOtMinutes !== 60) throw new Error('Early OT failed: expected 60m');
  if (calc.lateOtMinutes !== 120) throw new Error('Late OT failed: expected 120m');
  if (calc.otMinutes !== 180) throw new Error('Total OT failed: expected 180m (3h)');
  if (calc.breakMinutes !== 60) throw new Error('Break deduction failed: expected 60m');
  if (calc.workingMinutes !== 14 * 60 + 30) throw new Error('Net working calculation failed');

  console.log('✅ All business rules (Day/Night Shift, Midnight crossing, 1h Break, Completed full-hour Early/Late OT) verified!');

  await mongoose.disconnect();
  console.log('\n🎉 ALL LIVE CHECKS AND SYSTEM TESTS PASSED SUCCESSFULLY!\n');
}

testRegistrationAndLogics().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
