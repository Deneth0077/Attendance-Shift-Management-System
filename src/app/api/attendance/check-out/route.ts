import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { calculateAttendanceRecord } from '@/lib/attendance-calculator';
import { logAudit } from '@/lib/audit';

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    // 1. Locate active check-in record
    const active = await db.getActiveAttendance(user.employeeNumber);
    if (!active) {
      return NextResponse.json(
        { success: false, error: 'No active check-in found to check out from.' },
        { status: 400 }
      );
    }

    // 2. Authoritative Server Timestamp
    const serverNow = new Date();
    const settings = await db.getSettings();

    // 3. Calculate all attendance fields
    const calculated = calculateAttendanceRecord(active.checkIn, serverNow, {
      breakDurationMinutes: settings.breakDurationMinutes || 60,
      attendanceDate: active.attendanceDate,
      shift: active.shift,
    });

    const recordId = (active.id || active._id || '').toString();

    // 4. Update the record
    const updated = await db.updateAttendance(recordId, {
      checkOut: serverNow,
      elapsedMinutes: calculated.elapsedMinutes,
      breakMinutes: calculated.breakMinutes,
      workingMinutes: calculated.workingMinutes,
      normalWorkingMinutes: calculated.normalWorkingMinutes,
      earlyOtMinutes: calculated.earlyOtMinutes,
      lateOtMinutes: calculated.lateOtMinutes,
      otMinutes: calculated.otMinutes,
      status: 'COMPLETED',
    });

    await logAudit(
      'CHECK_OUT',
      `Employee ${user.employeeNumber} checked out. Working: ${calculated.workingMinutes}m, OT: ${calculated.otMinutes}m`,
      { attendanceId: recordId, checkOut: serverNow, workingMinutes: calculated.workingMinutes, otMinutes: calculated.otMinutes }
    );

    return NextResponse.json({
      success: true,
      attendance: updated,
      calculated,
      message: 'Attendance completed successfully',
    });
  } catch (error) {
    console.error('Check-out error:', error);
    return NextResponse.json(
      { success: false, error: 'Attendance checkout failed. Please contact HR/Admin.' },
      { status: 500 }
    );
  }
}
