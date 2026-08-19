import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { determineShiftAndBoundaries } from '@/lib/shift';
import { getColomboDateString, getColomboTimeParts, formatToColombo12h, formatToColombo24h } from '@/lib/timezone';
import { MonthlyStats } from '@/types';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const serverNow = new Date();
    const currentShiftInfo = determineShiftAndBoundaries(serverNow);
    const todayDateStr = getColomboDateString(serverNow);
    const currentMonthPrefix = todayDateStr.substring(0, 7); // e.g. "2026-08"

    // 1. Check for active (in-progress) check-in
    const activeAttendance = await db.getActiveAttendance(user.employeeNumber);

    // 2. Fetch all attendances for the current month for stats
    const monthAttendances = await db.getAttendances({
      employeeNumber: user.employeeNumber,
      month: currentMonthPrefix,
    });

    // 3. Find today's attendance record (if completed today)
    const todayRecord = monthAttendances.find((a) => a.attendanceDate === currentShiftInfo.attendanceDate);

    // 4. Calculate monthly totals
    const completedMonthRecords = monthAttendances.filter((a) => a.status === 'COMPLETED' || a.status === 'MANUALLY_UPDATED');
    
    const monthlyStats: MonthlyStats = {
      daysWorked: completedMonthRecords.length,
      totalWorkingMinutes: completedMonthRecords.reduce((acc, a) => acc + (a.workingMinutes || 0), 0),
      totalOtMinutes: completedMonthRecords.reduce((acc, a) => acc + (a.otMinutes || 0), 0),
      totalBreakMinutes: completedMonthRecords.reduce((acc, a) => acc + (a.breakMinutes || 60), 0),
      dayShiftsCount: completedMonthRecords.filter((a) => a.shift === 'DAY').length,
      nightShiftsCount: completedMonthRecords.filter((a) => a.shift === 'NIGHT').length,
      missedCheckoutsCount: monthAttendances.filter((a) => a.status === 'MISSED_CHECKOUT').length,
    };

    const timeParts = getColomboTimeParts(serverNow);

    return NextResponse.json({
      success: true,
      serverTime: {
        iso: serverNow.toISOString(),
        colomboDate: todayDateStr,
        formatted12h: formatToColombo12h(serverNow),
        formatted24h: formatToColombo24h(serverNow),
        dayOfWeek: timeParts.dayOfWeek,
        day: timeParts.day,
        monthName: timeParts.monthName,
        year: timeParts.year,
      },
      currentShift: currentShiftInfo,
      activeAttendance,
      todayRecord,
      monthlyStats,
      user,
    });
  } catch (error) {
    console.error('Attendance status error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch status' }, { status: 500 });
  }
}
