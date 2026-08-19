import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/store';
import { generateAttendanceExcel, ExcelExportFormat } from '@/lib/excel';
import { logAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = (searchParams.get('format') || 'COMPANY_FORMAT') as ExcelExportFormat;
    const month = searchParams.get('month'); // e.g. "2026-08"
    let targetEmpNumber = searchParams.get('employeeNumber') || user.employeeNumber;

    // Non-admin can only export their own records
    if (user.role === 'EMPLOYEE') {
      targetEmpNumber = user.employeeNumber;
    }

    const settings = await db.getSettings();
    let employee = null;
    if (targetEmpNumber && targetEmpNumber !== 'ALL') {
      employee = await db.getEmployeeByNumber(targetEmpNumber);
    }

    const filter: Record<string, string> = {};
    if (targetEmpNumber && targetEmpNumber !== 'ALL') {
      filter.employeeNumber = targetEmpNumber;
    }
    if (month) {
      filter.month = month;
    }

    const attendances = await db.getAttendances(filter);

    const dateRangeLabel = month ? `Month: ${month}` : 'All Time Records';
    const excelBuffer = await generateAttendanceExcel({
      attendances,
      employee,
      settings,
      dateRangeLabel,
      formatType: format,
    });

    await logAudit(
      'EXCEL_EXPORTED',
      `Exported ${format} for ${targetEmpNumber} (${attendances.length} records)`,
      { format, count: attendances.length, month }
    );

    const filename = `Attendance_${targetEmpNumber || 'All'}_${month || 'Report'}_${format === 'ENHANCED_OT_FORMAT' ? 'Detailed' : 'Standard'}.xlsx`;

    return new NextResponse(excelBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Excel Export Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate Excel file' }, { status: 500 });
  }
}
