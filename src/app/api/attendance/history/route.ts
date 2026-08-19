import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { getColomboDateString } from '@/lib/timezone';
import { MonthlyStats } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') || getColomboDateString().substring(0, 7); // e.g. "2026-08"
    const shiftFilter = searchParams.get('shift'); // 'DAY' | 'NIGHT' | 'ALL'

    const records = await db.getAttendances({
      employeeNumber: user.employeeNumber,
      month,
    });

    let filtered = records;
    if (shiftFilter && shiftFilter !== 'ALL') {
      filtered = filtered.filter((r) => r.shift === shiftFilter);
    }

    const completed = filtered.filter((a) => a.status === 'COMPLETED' || a.status === 'MANUALLY_UPDATED');
    const monthlyStats: MonthlyStats = {
      daysWorked: completed.length,
      totalWorkingMinutes: completed.reduce((acc, a) => acc + (a.workingMinutes || 0), 0),
      totalOtMinutes: completed.reduce((acc, a) => acc + (a.otMinutes || 0), 0),
      totalBreakMinutes: completed.reduce((acc, a) => acc + (a.breakMinutes || 60), 0),
      dayShiftsCount: completed.filter((a) => a.shift === 'DAY').length,
      nightShiftsCount: completed.filter((a) => a.shift === 'NIGHT').length,
      missedCheckoutsCount: filtered.filter((a) => a.status === 'MISSED_CHECKOUT').length,
    };

    return NextResponse.json({
      success: true,
      month,
      records: filtered,
      stats: monthlyStats,
    });
  } catch (error) {
    console.error('Attendance history error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch history' }, { status: 500 });
  }
}
