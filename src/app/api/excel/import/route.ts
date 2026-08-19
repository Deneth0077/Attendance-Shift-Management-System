import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { parseExcelAttendance } from '@/lib/excel';
import { logAudit } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === 'EMPLOYEE') {
      return NextResponse.json({ success: false, error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const action = formData.get('action') || 'preview'; // 'preview' | 'commit'

    if (!file) {
      return NextResponse.json({ success: false, error: 'No Excel file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const parsed = await parseExcelAttendance(buffer);

    if (action === 'preview') {
      return NextResponse.json({
        success: true,
        preview: parsed,
      });
    }

    // Commit valid records
    let importedCount = 0;
    for (const row of parsed.validRows) {
      // Find or check existing employee
      let employee = await db.getEmployeeByNumber(row.employeeNumber);
      if (!employee) {
        // Auto-create employee if not found
        employee = await db.createEmployee({
          employeeNumber: row.employeeNumber,
          name: row.employeeName || `Employee ${row.employeeNumber}`,
          pin: '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1egrKhxV1FNA5A2l6i2Lw/r9/73Nqm', // Default 1234
          role: 'EMPLOYEE',
          department: 'General',
          position: 'Staff',
          status: 'ACTIVE',
        });
      }

      await db.createAttendance({
        employeeId: (employee.id || employee._id || '').toString(),
        employeeNumber: row.employeeNumber,
        employeeName: employee.name,
        attendanceDate: row.calculated.attendanceDate,
        shift: row.calculated.shift,
        checkIn: row.calculated.checkIn,
        checkOut: row.calculated.checkOut,
        elapsedMinutes: row.calculated.elapsedMinutes,
        breakMinutes: row.calculated.breakMinutes,
        workingMinutes: row.calculated.workingMinutes,
        normalWorkingMinutes: row.calculated.normalWorkingMinutes,
        earlyOtMinutes: row.calculated.earlyOtMinutes,
        lateOtMinutes: row.calculated.lateOtMinutes,
        otMinutes: row.calculated.otMinutes,
        status: row.calculated.status,
        attendanceType: 'REGULAR',
        notes: `Imported via Excel by ${user.name}`,
      });
      importedCount++;
    }

    await logAudit(
      'EXCEL_IMPORTED',
      `Imported ${importedCount} attendance records from Excel file "${file.name}"`,
      { fileName: file.name, totalRows: parsed.totalRows, importedCount }
    );

    return NextResponse.json({
      success: true,
      importedCount,
      totalRows: parsed.totalRows,
      message: `Successfully imported ${importedCount} records.`,
    });
  } catch (error) {
    console.error('Excel Import Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process Excel file' }, { status: 500 });
  }
}
