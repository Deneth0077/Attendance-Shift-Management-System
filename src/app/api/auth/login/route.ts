import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/store';
import { verifyPin, setAuthCookie } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

const loginSchema = z.object({
  employeeNumber: z.string().min(1, 'Employee number is required'),
  pin: z.string().min(1, 'PIN is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { employeeNumber, pin } = parsed.data;
    const searchNumber = employeeNumber.trim().toLowerCase() === 'admin' ? '101' : employeeNumber.trim();
    const employee = await db.getEmployeeByNumber(searchNumber);

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Invalid employee credentials.' },
        { status: 401 }
      );
    }

    if (employee.status === 'DISABLED') {
      return NextResponse.json(
        { success: false, error: 'Your account is disabled. Please contact HR/Admin.' },
        { status: 403 }
      );
    }

    const isMatch = await verifyPin(pin, employee.pin || '');
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Invalid employee credentials.' },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: (employee.id || employee._id || '').toString(),
      employeeNumber: employee.employeeNumber,
      name: employee.name,
      role: employee.role,
      department: employee.department,
      position: employee.position,
    };

    await setAuthCookie(sessionUser);

    await logAudit('LOGIN', `Employee ${employee.employeeNumber} logged in`, {}, {
      id: sessionUser.id,
      employeeNumber: sessionUser.employeeNumber,
      name: sessionUser.name,
    });

    return NextResponse.json({
      success: true,
      user: sessionUser,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication could not be processed. Please try again.' },
      { status: 500 }
    );
  }
}
