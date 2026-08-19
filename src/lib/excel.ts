import ExcelJS from 'exceljs';
import { IAttendance, IEmployee, ICompanySettings } from '@/types';
import {
  formatToColombo12h,
  formatCardDate,
  formatMinutesToHoursMins,
  formatMinutesShort,
  createDateFromColomboParts,
} from './timezone';
import { calculateAttendanceRecord } from './attendance-calculator';

export type ExcelExportFormat = 'COMPANY_FORMAT' | 'ENHANCED_OT_FORMAT';

export interface ExcelExportOptions {
  attendances: IAttendance[];
  employee?: IEmployee | null;
  settings: ICompanySettings;
  dateRangeLabel?: string;
  formatType: ExcelExportFormat;
}

export async function generateAttendanceExcel(options: ExcelExportOptions): Promise<Buffer> {
  const { attendances, employee, settings, dateRangeLabel = 'Attendance Report', formatType } = options;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Attendance Management System';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Attendance Report', {
    views: [{ showGridLines: true }],
  });

  const primaryColor = '3F51B5'; // Indigo/Deep Blue
  const headerBgColor = '1E293B'; // Slate 800
  const summaryBgColor = 'F1F5F9'; // Slate 100

  // 1. Header Information Block
  worksheet.mergeCells('A1:F1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = settings.companyName || 'ATTENDANCE MANAGEMENT SYSTEM';
  titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 36;

  worksheet.mergeCells('A2:F2');
  const subTitleCell = worksheet.getCell('A2');
  subTitleCell.value = `${formatType === 'ENHANCED_OT_FORMAT' ? 'ENHANCED ATTENDANCE & OVERTIME REPORT' : 'OFFICIAL ATTENDANCE REPORT'} - ${dateRangeLabel}`;
  subTitleCell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF334155' } };
  subTitleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(2).height = 24;

  if (employee) {
    worksheet.mergeCells('A3:F3');
    const empCell = worksheet.getCell('A3');
    empCell.value = `Employee: ${employee.name} (No. ${employee.employeeNumber}) | Dept: ${employee.department} | Position: ${employee.position}`;
    empCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF475569' } };
    empCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(3).height = 20;
  }

  worksheet.addRow([]); // Blank Row 4

  // Table Headers
  const startRow = 5;

  if (formatType === 'COMPANY_FORMAT') {
    // 6 Columns: Date, Shift, Employee, In time, Out time, Working Hrs
    const headerRow = worksheet.getRow(startRow);
    headerRow.values = ['Date', 'Shift', 'Employee', 'In time', 'Out time', 'Working Hrs'];
    headerRow.height = 28;

    worksheet.columns = [
      { key: 'date', width: 16 },
      { key: 'shift', width: 14 },
      { key: 'employee', width: 28 },
      { key: 'inTime', width: 16 },
      { key: 'outTime', width: 16 },
      { key: 'workingHrs', width: 18 },
    ];

    headerRow.eachCell((cell) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerBgColor } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    // Add Data Rows
    attendances.forEach((att) => {
      const row = worksheet.addRow({
        date: formatCardDate(att.attendanceDate),
        shift: att.shift === 'DAY' ? 'Day' : 'Night',
        employee: `${att.employeeName} (${att.employeeNumber})`,
        inTime: formatToColombo12h(att.checkIn),
        outTime: att.checkOut ? formatToColombo12h(att.checkOut) : 'MISSING',
        workingHrs: formatMinutesToHoursMins(att.workingMinutes),
      });

      row.height = 22;
      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Arial', size: 10 };
        cell.alignment = { vertical: 'middle', horizontal: colNumber === 3 ? 'left' : 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });
    });

    // Summary Calculations
    const totalWorkingMinutes = attendances.reduce((acc, a) => acc + (a.workingMinutes || 0), 0);
    const dayShifts = attendances.filter((a) => a.shift === 'DAY').length;
    const nightShifts = attendances.filter((a) => a.shift === 'NIGHT').length;

    worksheet.addRow([]); // Blank Row
    const summaryHeaderRow = worksheet.addRow(['SUMMARY METRICS', '', '', '', '', '']);
    worksheet.mergeCells(`A${summaryHeaderRow.number}:F${summaryHeaderRow.number}`);
    summaryHeaderRow.getCell(1).font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF1E293B' } };
    summaryHeaderRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: summaryBgColor } };

    const r1 = worksheet.addRow(['Days Worked', attendances.length, '', 'Day Shifts', dayShifts, '']);
    const r2 = worksheet.addRow(['Total Working Hours', formatMinutesToHoursMins(totalWorkingMinutes), '', 'Night Shifts', nightShifts, '']);

    [r1, r2].forEach((r) => {
      r.height = 20;
      r.getCell(1).font = { bold: true };
      r.getCell(4).font = { bold: true };
    });
  } else {
    // ENHANCED_OT_FORMAT (11 Columns)
    const headerRow = worksheet.getRow(startRow);
    headerRow.values = [
      'Date',
      'Shift',
      'Employee',
      'In Time',
      'Out Time',
      'Elapsed Time',
      'Break',
      'Normal Hrs',
      'OT Hours',
      'Net Working Hrs',
      'Status',
    ];
    headerRow.height = 28;

    worksheet.columns = [
      { key: 'date', width: 14 },
      { key: 'shift', width: 12 },
      { key: 'employee', width: 26 },
      { key: 'inTime', width: 14 },
      { key: 'outTime', width: 14 },
      { key: 'elapsed', width: 14 },
      { key: 'break', width: 12 },
      { key: 'normalHrs', width: 14 },
      { key: 'otHrs', width: 14 },
      { key: 'netWorking', width: 16 },
      { key: 'status', width: 16 },
    ];

    headerRow.eachCell((cell) => {
      cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerBgColor } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    attendances.forEach((att) => {
      const row = worksheet.addRow({
        date: formatCardDate(att.attendanceDate),
        shift: att.shift === 'DAY' ? 'Day' : 'Night',
        employee: `${att.employeeName} (${att.employeeNumber})`,
        inTime: formatToColombo12h(att.checkIn),
        outTime: att.checkOut ? formatToColombo12h(att.checkOut) : 'MISSING',
        elapsed: formatMinutesToHoursMins(att.elapsedMinutes || 0),
        break: formatMinutesToHoursMins(att.breakMinutes || 60),
        normalHrs: formatMinutesToHoursMins(att.normalWorkingMinutes || 0),
        otHrs: formatMinutesShort(att.otMinutes || 0),
        netWorking: formatMinutesToHoursMins(att.workingMinutes || 0),
        status: att.status.replace(/_/g, ' '),
      });

      row.height = 22;
      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Arial', size: 9 };
        cell.alignment = { vertical: 'middle', horizontal: colNumber === 3 ? 'left' : 'center' };
        if (colNumber === 9 && (att.otMinutes || 0) > 0) {
          cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FFD97706' } }; // Amber for OT
        }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });
    });

    // Summary Calculations
    const totalWorkingMinutes = attendances.reduce((acc, a) => acc + (a.workingMinutes || 0), 0);
    const totalOtMinutes = attendances.reduce((acc, a) => acc + (a.otMinutes || 0), 0);
    const totalBreakMinutes = attendances.reduce((acc, a) => acc + (a.breakMinutes || 60), 0);
    const dayShifts = attendances.filter((a) => a.shift === 'DAY').length;
    const nightShifts = attendances.filter((a) => a.shift === 'NIGHT').length;

    worksheet.addRow([]);
    const summaryHeaderRow = worksheet.addRow(['COMPREHENSIVE SUMMARY', '', '', '', '', '', '', '', '', '', '']);
    worksheet.mergeCells(`A${summaryHeaderRow.number}:K${summaryHeaderRow.number}`);
    summaryHeaderRow.getCell(1).font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF1E293B' } };
    summaryHeaderRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: summaryBgColor } };

    const r1 = worksheet.addRow(['Days Worked', attendances.length, '', 'Total Working Hours', formatMinutesToHoursMins(totalWorkingMinutes), '', 'Day Shifts', dayShifts, '', '', '']);
    const r2 = worksheet.addRow(['Total OT Hours', formatMinutesShort(totalOtMinutes), '', 'Total Break Time', formatMinutesToHoursMins(totalBreakMinutes), '', 'Night Shifts', nightShifts, '', '', '']);

    [r1, r2].forEach((r) => {
      r.height = 20;
      r.getCell(1).font = { bold: true };
      r.getCell(4).font = { bold: true };
      r.getCell(7).font = { bold: true };
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export interface ParsedImportRow {
  rowNumber: number;
  dateStr: string; // YYYY-MM-DD
  shift: 'DAY' | 'NIGHT';
  employeeNumber: string;
  employeeName: string;
  inTimeStr: string; // HH:mm
  outTimeStr: string; // HH:mm
  calculated: ReturnType<typeof calculateAttendanceRecord>;
  isValid: boolean;
  error?: string;
}

export interface ImportPreviewResult {
  totalRows: number;
  validRows: ParsedImportRow[];
  invalidRows: ParsedImportRow[];
}

/**
 * Parses uploaded Excel files (Company Format) with night shift & validation support
 */
export async function parseExcelAttendance(fileBuffer: Buffer | ArrayBuffer): Promise<ImportPreviewResult> {
  const workbook = new ExcelJS.Workbook();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await workbook.xlsx.load(fileBuffer as any);
  const worksheet = workbook.worksheets[0];

  const validRows: ParsedImportRow[] = [];
  const invalidRows: ParsedImportRow[] = [];

  // Look for header row to identify column indexes
  let headerRowIndex = -1;
  let dateCol = 1;
  let shiftCol = 2;
  let empCol = 3;
  let inCol = 4;
  let outCol = 5;

  worksheet.eachRow((row, rowNumber) => {
    if (headerRowIndex !== -1) return;
    const values = row.values as (string | undefined)[];
    if (!values || !Array.isArray(values)) return;

    for (let c = 1; c < values.length; c++) {
      const val = String(values[c] || '').toLowerCase().trim();
      if (val.includes('date')) {
        headerRowIndex = rowNumber;
        dateCol = c;
      }
      if (val.includes('shift')) shiftCol = c;
      if (val.includes('employee')) empCol = c;
      if (val.includes('in')) inCol = c;
      if (val.includes('out')) outCol = c;
    }
  });

  if (headerRowIndex === -1) {
    headerRowIndex = 5; // Default assumption if no text header found
  }

  for (let r = headerRowIndex + 1; r <= worksheet.rowCount; r++) {
    const row = worksheet.getRow(r);
    const dateRaw = row.getCell(dateCol).value;
    const shiftRaw = row.getCell(shiftCol).value;
    const empRaw = row.getCell(empCol).value;
    const inRaw = row.getCell(inCol).value;
    const outRaw = row.getCell(outCol).value;

    if (!dateRaw && !empRaw && !inRaw) {
      continue; // Skip blank rows
    }

    // Parse Date
    let dateStr = '';
    if (dateRaw instanceof Date) {
      dateStr = dateRaw.toISOString().split('T')[0];
    } else if (typeof dateRaw === 'string') {
      const parsed = new Date(dateRaw);
      if (!isNaN(parsed.getTime())) {
        dateStr = parsed.toISOString().split('T')[0];
      }
    }

    // Parse Employee No & Name
    let employeeNumber = '';
    let employeeName = '';
    const empText = String(empRaw || '').trim();
    const match = empText.match(/(.+?)\s*\((.+?)\)/) || empText.match(/(.+?)\s*#?(\d+)/);
    if (match) {
      employeeName = match[1].trim();
      employeeNumber = match[2].trim();
    } else {
      employeeNumber = empText.replace(/\D/g, '') || empText;
      employeeName = empText;
    }

    // Parse Shift
    const shiftText = String(shiftRaw || '').toUpperCase().trim();
    const shift: 'DAY' | 'NIGHT' = shiftText.includes('NIGHT') ? 'NIGHT' : 'DAY';

    // Parse IN & OUT Times (e.g. "07:04 AM", "19:05", "7:00")
    const normalizeTime = (val: unknown): string => {
      if (!val) return '';
      if (val instanceof Date) {
        return `${String(val.getHours()).padStart(2, '0')}:${String(val.getMinutes()).padStart(2, '0')}`;
      }
      const str = String(val).trim();
      const match12 = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (match12) {
        let hrs = parseInt(match12[1], 10);
        const mins = match12[2];
        const ampm = match12[3]?.toUpperCase();
        if (ampm === 'PM' && hrs < 12) hrs += 12;
        if (ampm === 'AM' && hrs === 12) hrs = 0;
        return `${String(hrs).padStart(2, '0')}:${mins}`;
      }
      return str;
    };

    const inTimeStr = normalizeTime(inRaw);
    const outTimeStr = normalizeTime(outRaw);

    if (!dateStr || !employeeNumber || !inTimeStr) {
      invalidRows.push({
        rowNumber: r,
        dateStr,
        shift,
        employeeNumber,
        employeeName,
        inTimeStr,
        outTimeStr,
        calculated: null as unknown as ReturnType<typeof calculateAttendanceRecord>,
        isValid: false,
        error: 'Missing mandatory Date, Employee Number, or IN time',
      });
      continue;
    }

    // Compute checkIn and checkOut dates
    const checkInDate = createDateFromColomboParts(dateStr, inTimeStr);
    let checkOutDate: Date | undefined;

    if (outTimeStr) {
      if (shift === 'NIGHT') {
        const [inH] = inTimeStr.split(':').map((v) => parseInt(v, 10));
        const [outH] = outTimeStr.split(':').map((v) => parseInt(v, 10));
        // If out time is AM / morning (or less than in time), it belongs to the next calendar day
        if (outH < inH || outH < 12) {
          const nextDay = new Date(checkInDate.getTime() + 24 * 60 * 60 * 1000);
          const nextDateStr = nextDay.toISOString().split('T')[0];
          checkOutDate = createDateFromColomboParts(nextDateStr, outTimeStr);
        } else {
          checkOutDate = createDateFromColomboParts(dateStr, outTimeStr);
        }
      } else {
        checkOutDate = createDateFromColomboParts(dateStr, outTimeStr);
      }
    }

    const calculated = calculateAttendanceRecord(checkInDate, checkOutDate, {
      attendanceDate: dateStr,
      shift,
    });

    validRows.push({
      rowNumber: r,
      dateStr,
      shift,
      employeeNumber,
      employeeName,
      inTimeStr,
      outTimeStr,
      calculated,
      isValid: true,
    });
  }

  return {
    totalRows: validRows.length + invalidRows.length,
    validRows,
    invalidRows,
  };
}
