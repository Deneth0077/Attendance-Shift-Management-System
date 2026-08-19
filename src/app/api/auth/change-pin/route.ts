import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, verifyPin, hashPin } from '@/lib/auth';
import { db } from '@/lib/store';
import { logAudit } from '@/lib/audit';

const changePinSchema = z.object({
  currentPin: z.string().min(1, 'Current PIN is required'),
  newPin: z.string().min(4, 'New PIN must be at least 4 digits').max(10, 'New PIN too long'),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = changePinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { currentPin, newPin } = parsed.data;
    const employee = await db.getEmployeeByNumber(user.employeeNumber);
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }

    const isMatch = await verifyPin(currentPin, employee.pin || '');
    if (!isMatch) {
      return NextResponse.json({ success: false, error: 'Current PIN is incorrect' }, { status: 400 });
    }

    const hashedNewPin = await hashPin(newPin);
    await db.updateEmployee(employee.id || employee._id || '', { pin: hashedNewPin });

    await logAudit('PIN_RESET', `Employee ${user.employeeNumber} changed their PIN`);

    return NextResponse.json({ success: true, message: 'PIN updated successfully' });
  } catch (error) {
    console.error('Change PIN error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update PIN' }, { status: 500 });
  }
}
