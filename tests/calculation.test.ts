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

// 1. Normal Day Shift: 07:00 -> 19:00
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.shift === 'DAY', 'Shift is DAY');
  assert(res.elapsedMinutes === 12 * 60, `Elapsed is 12h (got ${formatMinutesToHoursMins(res.elapsedMinutes)})`);
  assert(res.breakMinutes === 60, 'Break is 60m');
  assert(res.workingMinutes === 11 * 60, `Working hours is 11h (got ${formatMinutesToHoursMins(res.workingMinutes)})`);
  assert(res.otMinutes === 0, `OT is 0h (got ${formatMinutesToHoursMins(res.otMinutes)})`);
}

// 2. Normal Night Shift: 19:00 -> 07:00 next day
{
  const checkIn = createDateFromColomboParts('2026-08-19', '19:00');
  const checkOut = createDateFromColomboParts('2026-08-20', '07:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.shift === 'NIGHT', 'Shift is NIGHT');
  assert(res.attendanceDate === '2026-08-19', 'Attendance Date is 2026-08-19');
  assert(res.elapsedMinutes === 12 * 60, 'Elapsed is 12h');
  assert(res.workingMinutes === 11 * 60, 'Working hours is 11h');
  assert(res.otMinutes === 0, 'OT is 0h');
}

// 3. Early 1 Hour: 06:00 -> 19:00
{
  const checkIn = createDateFromColomboParts('2026-08-19', '06:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.earlyOtMinutes === 60, 'Early OT is 1h (60m)');
  assert(res.lateOtMinutes === 0, 'Late OT is 0');
  assert(res.otMinutes === 60, 'Total OT is 1h');
}

// 4. Early 30 Minutes: 06:30 -> 19:00 (Should NOT round up, 0h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '06:30');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.earlyOtMinutes === 0, 'Early OT for 30 mins is 0h');
  assert(res.otMinutes === 0, 'Total OT is 0h');
}

// 5. Early 1h 30m: 05:30 -> 19:00 (Floor full hours = 1h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '05:30');
  const checkOut = createDateFromColomboParts('2026-08-19', '19:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.earlyOtMinutes === 60, 'Early OT for 1h30m is 1h');
  assert(res.otMinutes === 60, 'Total OT is 1h');
}

// 6. Late 1 Hour: 07:00 -> 20:00
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '20:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.lateOtMinutes === 60, 'Late OT for 1h is 1h');
  assert(res.otMinutes === 60, 'Total OT is 1h');
}

// 7. Late 1h 30m: 07:00 -> 20:30 (Floor full hours = 1h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '20:30');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.lateOtMinutes === 60, 'Late OT for 1h30m is 1h');
  assert(res.otMinutes === 60, 'Total OT is 1h');
}

// 8. Late 2 Hours: 07:00 -> 21:00
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '21:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.lateOtMinutes === 120, 'Late OT for 2h is 2h');
  assert(res.otMinutes === 120, 'Total OT is 2h');
}

// 9. Night Shift OT: 19:00 -> 09:00 next day (2h Late OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '19:00');
  const checkOut = createDateFromColomboParts('2026-08-20', '09:00');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.lateOtMinutes === 120, 'Night shift Late OT for 2h is 2h (120m)');
  assert(res.otMinutes === 120, 'Night shift total OT is 2h');
}

// 10. Early + Late OT: 06:00 -> 21:30 (Early 1h + Late 2h = 3h OT)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '06:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '21:30');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.earlyOtMinutes === 60, 'Early OT is 1h (60m)');
  assert(res.lateOtMinutes === 120, 'Late OT is 2h (120m)');
  assert(res.otMinutes === 180, 'Total OT is 3h (180m)');
  assert(res.elapsedMinutes === 15 * 60 + 30, 'Elapsed is 15h 30m');
  assert(res.workingMinutes === 14 * 60 + 30, 'Net Working is 14h 30m');
}

// 11. Short work (< break): 07:00 -> 07:30 (30m elapsed)
{
  const checkIn = createDateFromColomboParts('2026-08-19', '07:00');
  const checkOut = createDateFromColomboParts('2026-08-19', '07:30');
  const res = calculateAttendanceRecord(checkIn, checkOut);
  assert(res.workingMinutes === 0, 'Net working minutes is clamped to 0 (no negative)');
}

console.log('\n🎉 ALL ATTENDANCE & OVERTIME TESTS PASSED SUCCESSFULLY!\n');
