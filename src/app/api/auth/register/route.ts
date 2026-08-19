import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/store';
import { hashPin, setAuthCookie } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  employeeNumber: z.string().min(1, 'Employee number is required').regex(/^\d+$/, 'Employee ID must contain numbers only'),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
  confirmPin: z.string().regex(/^\d{4}$/, 'Confirm PIN must be exactly 4 digits'),
  department: z.string().optional().default('General'),
  position: z.string().optional().default('Team Member'),
}).refine((data) => data.pin === data.confirmPin, {
  message: 'PIN and Confirm PIN do not match',
  path: ['confirmPin'],
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { name, employeeNumber, pin, department, position } = parsed.data;

    // Check if employee number already registered
    const existing = await db.getEmployeeByNumber(employeeNumber.trim());
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Employee ID #${employeeNumber} is already registered. Please login.` },
        { status: 400 }
      );
    }

    const hashedPin = await hashPin(pin);

    const created = await db.createEmployee({
      employeeNumber: employeeNumber.trim(),
      name: name.trim(),
      pin: hashedPin,
      role: 'EMPLOYEE',
      department: department || 'General',
      position: position || 'Team Member',
      status: 'ACTIVE',
      joinedDate: new Date().toISOString().split('T')[0],
    });

    const sessionUser = {
      id: (created.id || created._id || '').toString(),
      employeeNumber: created.employeeNumber,
      name: created.name,
      role: created.role,
      department: created.department,
      position: created.position,
    };

    // Automatically set authentication cookie
    await setAuthCookie(sessionUser);

    await logAudit(
      'EMPLOYEE_CREATED',
      `Employee ${created.name} (#${created.employeeNumber}) self-registered`,
      { employeeNumber: created.employeeNumber },
      sessionUser
    );

    return NextResponse.json({
      success: true,
      user: sessionUser,
      message: 'Registration successful!',
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Registration could not be completed. Please try again.' },
      { status: 500 }
    );
  }
}
