import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { determineShiftAndBoundaries } from '@/lib/shift';
import { logAudit } from '@/lib/audit';

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    // 1. Check if user already has an active CHECKED_IN session
    const active = await db.getActiveAttendance(user.employeeNumber);
    if (active) {
      return NextResponse.json(
        { success: false, error: 'You are already checked in.' },
        { status: 400 }
      );
    }

    // 2. Authoritative Server Timestamp (never trust client time)
    const serverNow = new Date();
    const shiftInfo = determineShiftAndBoundaries(serverNow);
    const settings = await db.getSettings();

    // 3. Check duplicate protection for the same shift and attendanceDate
    const existing = await db.getAttendances({
      employeeNumber: user.employeeNumber,
      attendanceDate: shiftInfo.attendanceDate,
    });

    const sameShiftRecord = existing.find((a) => a.shift === shiftInfo.shift);
    if (sameShiftRecord && sameShiftRecord.status === 'COMPLETED') {
      return NextResponse.json(
        {
          success: false,
          error: "Today's attendance for this shift is already completed.",
        },
        { status: 400 }
      );
    }

    // 4. Create new attendance record
    const newRecord = await db.createAttendance({
      employeeId: user.id,
      employeeNumber: user.employeeNumber,
      employeeName: user.name,
      attendanceDate: shiftInfo.attendanceDate,
      shift: shiftInfo.shift,
      checkIn: serverNow,
      breakMinutes: settings.breakDurationMinutes || 60,
      status: 'CHECKED_IN',
      attendanceType: 'REGULAR',
    });

    await logAudit(
      'CHECK_IN',
      `Employee ${user.employeeNumber} checked in for ${shiftInfo.shift} shift`,
      { attendanceId: newRecord.id || newRecord._id, shift: shiftInfo.shift, checkIn: serverNow }
    );

    return NextResponse.json({
      success: true,
      attendance: newRecord,
      shiftInfo,
      message: 'Checked in successfully',
    });
  } catch (error) {
    console.error('Check-in error:', error);
    return NextResponse.json(
      { success: false, error: 'Attendance could not be recorded. Please contact HR/Admin.' },
      { status: 500 }
    );
  }
}
