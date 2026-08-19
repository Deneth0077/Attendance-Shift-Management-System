import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    const fullEmployee = await db.getEmployeeByNumber(user.employeeNumber);

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        phone: fullEmployee?.phone || '',
        joinedDate: fullEmployee?.joinedDate || '',
      },
    });
  } catch (error) {
    console.error('Session verify error:', error);
    return NextResponse.json({ success: false, user: null }, { status: 500 });
  }
}
