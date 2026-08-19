import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { calculateAttendanceRecord } from '@/lib/attendance-calculator';
import { createDateFromColomboParts } from '@/lib/timezone';
import { logAudit } from '@/lib/audit';

const updateAttendanceSchema = z.object({
  attendanceDate: z.string().min(1, 'Date is required'),
  shift: z.enum(['DAY', 'NIGHT']),
  inTime: z.string().min(1, 'IN time is required'), // "07:04"
  outTime: z.string().optional().nullable(), // "21:30"
  breakMinutes: z.number().min(0).default(60),
  attendanceType: z.enum(['REGULAR', 'OFF_DAY_WORK', 'HOLIDAY_WORK', 'LEAVE']).default('REGULAR'),
  reason: z.string().min(1, 'Reason for correction is required'),
  notes: z.string().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateAttendanceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid data' },
        { status: 400 }
      );
    }

    const { attendanceDate, shift, inTime, outTime, breakMinutes, attendanceType, reason, notes } =
      parsed.data;

    // Convert Colombo local time strings into Date objects
    const checkInDate = createDateFromColomboParts(attendanceDate, inTime);
    let checkOutDate: Date | undefined;

    if (outTime) {
      if (shift === 'NIGHT') {
        const [inH] = inTime.split(':').map((v) => parseInt(v, 10));
        const [outH] = outTime.split(':').map((v) => parseInt(v, 10));
        if (outH < inH || outH < 12) {
          const nextDay = new Date(checkInDate.getTime() + 24 * 60 * 60 * 1000);
          const nextDateStr = nextDay.toISOString().split('T')[0];
          checkOutDate = createDateFromColomboParts(nextDateStr, outTime);
        } else {
          checkOutDate = createDateFromColomboParts(attendanceDate, outTime);
        }
      } else {
        checkOutDate = createDateFromColomboParts(attendanceDate, outTime);
      }
    }

    const calculated = calculateAttendanceRecord(checkInDate, checkOutDate, {
      attendanceDate,
      shift,
      breakDurationMinutes: breakMinutes,
    });

    const updated = await db.updateAttendance(id, {
      attendanceDate,
      shift,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      elapsedMinutes: calculated.elapsedMinutes,
      breakMinutes: calculated.breakMinutes,
      workingMinutes: calculated.workingMinutes,
      normalWorkingMinutes: calculated.normalWorkingMinutes,
      earlyOtMinutes: calculated.earlyOtMinutes,
      lateOtMinutes: calculated.lateOtMinutes,
      otMinutes: calculated.otMinutes,
      status: checkOutDate ? 'MANUALLY_UPDATED' : 'CHECKED_IN',
      attendanceType,
      notes: notes || `Manual correction: ${reason}`,
      updatedBy: user.name,
      updatedAtReason: reason,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Record not found' }, { status: 404 });
    }

    await logAudit(
      'ATTENDANCE_UPDATED',
      `Admin ${user.name} manually updated attendance for ${updated.employeeName} (${updated.employeeNumber}). Reason: ${reason}`,
      { attendanceId: id, reason, calculated }
    );

    return NextResponse.json({
      success: true,
      attendance: updated,
      message: 'Attendance record successfully updated with recalculated working & OT hours.',
    });
  } catch (error) {
    console.error('Manual correction error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update attendance' }, { status: 500 });
  }
}
