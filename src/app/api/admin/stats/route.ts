import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { getColomboDateString } from '@/lib/timezone';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const todayDateStr = getColomboDateString();
    const currentMonthPrefix = todayDateStr.substring(0, 7);

    const allEmployees = await db.getEmployees();
    const allAttendances = await db.getAttendances();

    const activeEmployees = allEmployees.filter((e) => e.status === 'ACTIVE');
    const todayRecords = allAttendances.filter((a) => a.attendanceDate === todayDateStr);
    const monthRecords = allAttendances.filter((a) => a.attendanceDate.startsWith(currentMonthPrefix));

    const checkedInCount = todayRecords.length;
    const currentlyWorkingCount = todayRecords.filter((a) => a.status === 'CHECKED_IN').length;
    const completedCount = todayRecords.filter((a) => a.status === 'COMPLETED' || a.status === 'MANUALLY_UPDATED').length;
    const missingCheckoutCount = todayRecords.filter((a) => a.status === 'MISSED_CHECKOUT').length;

    const todayOtMinutes = todayRecords.reduce((acc, a) => acc + (a.otMinutes || 0), 0);
    const monthlyOtMinutes = monthRecords.reduce((acc, a) => acc + (a.otMinutes || 0), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalEmployees: allEmployees.length,
        activeEmployees: activeEmployees.length,
        checkedIn: checkedInCount,
        currentlyWorking: currentlyWorkingCount,
        checkedOut: completedCount,
        missingCheckout: missingCheckoutCount,
        todayOtMinutes,
        monthlyOtMinutes,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch admin statistics' }, { status: 500 });
  }
}
