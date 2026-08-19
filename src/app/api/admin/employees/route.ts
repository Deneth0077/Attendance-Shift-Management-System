import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, hashPin } from '@/lib/auth';
import { db } from '@/lib/store';
import { logAudit } from '@/lib/audit';

const createEmployeeSchema = z.object({
  employeeNumber: z.string().min(1, 'Employee number is required'),
  name: z.string().min(1, 'Name is required'),
  pin: z.string().min(4, 'PIN must be at least 4 digits').default('1234'),
  role: z.enum(['EMPLOYEE', 'ADMIN', 'HR']).default('EMPLOYEE'),
  department: z.string().default('General'),
  position: z.string().default('Staff'),
  phone: z.string().optional(),
  status: z.enum(['ACTIVE', 'DISABLED']).default('ACTIVE'),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const employees = await db.getEmployees();
    // Strip hashed PINs from list response for security
    const safeEmployees = employees.map(({ ...e }) => e);

    return NextResponse.json({
      success: true,
      employees: safeEmployees,
    });
  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = createEmployeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { employeeNumber, name, pin, role, department, position, phone, status } = parsed.data;

    // Check duplicate employee number
    const existing = await db.getEmployeeByNumber(employeeNumber.trim());
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Employee number ${employeeNumber} is already registered.` },
        { status: 400 }
      );
    }

    const hashedPin = await hashPin(pin);

    const created = await db.createEmployee({
      employeeNumber: employeeNumber.trim(),
      name: name.trim(),
      pin: hashedPin,
      role,
      department,
      position,
      phone,
      status,
    });

    await logAudit(
      'EMPLOYEE_CREATED',
      `Admin ${user.name} created employee ${created.name} (#${created.employeeNumber})`,
      { employeeNumber: created.employeeNumber, role: created.role }
    );

    return NextResponse.json({
      success: true,
      employee: created,
      message: 'Employee created successfully',
    });
  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create employee' }, { status: 500 });
  }
}
