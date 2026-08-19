import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const employeeNumber = searchParams.get('employeeNumber') || undefined;
    const date = searchParams.get('date') || undefined;
    const month = searchParams.get('month') || undefined;
    const status = searchParams.get('status') || undefined;

    const attendances = await db.getAttendances({
      employeeNumber,
      attendanceDate: date,
      month,
      status,
    });

    return NextResponse.json({
      success: true,
      attendances,
    });
  } catch (error) {
    console.error('Admin get attendances error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch attendances' }, { status: 500 });
  }
}
