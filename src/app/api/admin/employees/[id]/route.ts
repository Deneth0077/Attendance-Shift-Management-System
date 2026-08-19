import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, hashPin } from '@/lib/auth';
import { db } from '@/lib/store';
import { logAudit } from '@/lib/audit';

const updateEmployeeSchema = z.object({
  name: z.string().optional(),
  role: z.enum(['EMPLOYEE', 'ADMIN', 'HR']).optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  phone: z.string().optional(),
  status: z.enum(['ACTIVE', 'DISABLED']).optional(),
  resetPin: z.string().optional(),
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
    const parsed = updateEmployeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { ...parsed.data };
    delete updates.resetPin;

    if (parsed.data.resetPin) {
      updates.pin = await hashPin(parsed.data.resetPin);
      await logAudit('PIN_RESET', `Admin ${user.name} reset PIN for employee ID ${id}`);
    }

    const updated = await db.updateEmployee(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }

    await logAudit(
      'EMPLOYEE_UPDATED',
      `Admin ${user.name} updated employee details for ${updated.name} (${updated.employeeNumber})`,
      { updates }
    );

    return NextResponse.json({
      success: true,
      employee: updated,
      message: 'Employee updated successfully',
    });
  } catch (error) {
    console.error('Update employee error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update employee' }, { status: 500 });
  }
}
