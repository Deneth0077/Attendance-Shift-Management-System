import { calculateAttendanceRecord } from '../src/lib/attendance-calculator';
import { createDateFromColomboParts, formatMinutesToHoursMins } from '../src/lib/timezone';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

console.log('🧪 Starting Attendance & Overtime Calculation Test Suite...\n');

// 1. Standard 12-Hour Shift: 07:00 -> 19:00 (8h normal + 1h break + 3h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.shift === 'DAY', 'Shift is DAY');
  assert(res.elapsedMinutes === 12 * 60, `Elapsed is 12h (${formatMinutesToHoursMins(res.elapsedMinutes)})`);
  assert(res.normalWorkingMinutes === 8 * 60, `Normal working is 8h (${formatMinutesToHoursMins(res.normalWorkingMinutes)})`);
  assert(res.breakMinutes === 60, 'Meal break is 60m');
  assert(res.otMinutes === 3 * 60, `OT is 3h (${formatMinutesToHoursMins(res.otMinutes)})`);
  assert(res.workingMinutes === 11 * 60, `Total working hours is 11h (${formatMinutesToHoursMins(res.workingMinutes)})`);
}

// 2. Standard 9-Hour Day: 07:00 -> 16:00 (8h normal + 1h break + 0h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '16:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.normalWorkingMinutes === 8 * 60, 'Normal working is 8h');
  assert(res.breakMinutes === 60, 'Break is 60m');
  assert(res.otMinutes === 0, 'OT is 0h');
}

// 3. Early 1 Hour: 06:00 -> 19:00 (13h total = 8h normal + 1h break + 4h OT [1h early + 3h late])
{
  const checkIn = createDateFromColomboParts('2026-08-19', '06:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.earlyOtMinutes === 60, 'Early OT is 1h (60m)');
  assert(res.lateOtMinutes === 180, 'Late OT is 3h (180m)');
  assert(res.otMinutes === 240, 'Total OT is 4h');
}

// 4. Night Shift 12 Hours: 19:00 -> 07:00 next day (8h normal + 1h break + 3h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '19:00');
  const checkOut = createDateFromColomboParts('2026-08-20', '07:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.shift === 'NIGHT', 'Shift is NIGHT');
  assert(res.attendanceDate === '2026-08-19', 'Attendance Date is 2026-08-19');
  assert(res.elapsedMinutes === 12 * 60, 'Elapsed is 12h');
  assert(res.normalWorkingMinutes === 8 * 60, 'Normal working is 8h');
  assert(res.breakMinutes === 60, 'Meal break is 60m');
  assert(res.otMinutes === 3 * 60, 'OT is 3h');
  assert(res.workingMinutes === 11 * 60, 'Total working hours is 11h');
}

// 5. Short work (8h exact): 07:00 -> 15:00 (8h normal, 0 break, 0 OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '15:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.normalWorkingMinutes === 8 * 60, 'Normal working is 8h');
  assert(res.breakMinutes === 0, 'Break is 0');
  assert(res.otMinutes === 0, 'OT is 0');
}

console.log('\n🎉 ALL ATTENDANCE & OVERTIME TESTS PASSED SUCCESSFULLY!\n');

console.log('\n🎉 ALL ATTENDANCE & OVERTIME TESTS PASSED SUCCESSFULLY!\n');
