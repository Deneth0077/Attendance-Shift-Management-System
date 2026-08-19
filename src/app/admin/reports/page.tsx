'use client';

import React, { useState, useEffect } from 'react';
import { ExcelImportModal } from '@/components/admin/ExcelImportModal';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { IEmployee } from '@/types';
import {
  FileSpreadsheet,
  UploadCloud,
  Download,
  CheckCircle2,
  Table,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function AdminReportsPage() {
  const [employees, setEmployees] = useState<IEmployee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState('ALL');
  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    fetch('/api/admin/employees')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setEmployees(data.employees);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Excel Reporting & Import Center
        </h1>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">
          Generate official Excel attendance workbooks or bulk import historical attendance records
        </p>
      </div>

      {/* Grid: Export Center & Import Center */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Download className="w-6 h-6" />
            </div>

            <h2 className="text-lg font-bold text-slate-900">Export Attendance Workbook</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Export comprehensive attendance sheets with automatic working hours calculation, break deduction,
              and overtime summaries.
            </p>

            <div className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Employee Scope
                </label>
                <select
                  value={selectedEmp}
                  onChange={(e) => setSelectedEmp(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="ALL">All Employees (Company-wide)</option>
                  {employees.map((e) => (
                    <option key={e.employeeNumber} value={e.employeeNumber}>
                      {e.name} (#{e.employeeNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Month Period
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="2026-08">August 2026 (Current)</option>
                  <option value="2026-07">July 2026</option>
                  <option value="2026-06">June 2026</option>
                  <option value="">All Time Records</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={() => setShowExportModal(true)}
              className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold active-press transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>CONFIGURE & DOWNLOAD EXCEL</span>
            </button>
          </div>
        </div>

        {/* Import Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <UploadCloud className="w-6 h-6" />
            </div>

            <h2 className="text-lg font-bold text-slate-900">Import Historical Attendance</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Upload existing company attendance Excel sheets (.xlsx / .xls). The system automatically detects night
              shifts crossing midnight, validates every record, and shows an interactive preview before saving.
            </p>

            <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Automatic next-day midnight crossing resolution</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Duplicate shift check protection</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Instant full-hour OT calculation</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={() => setShowImportModal(true)}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold active-press transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
            >
              <UploadCloud className="w-4 h-4" />
              <span>UPLOAD & IMPORT EXCEL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Format Comparison Information */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
          Excel Export Formats Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <Table className="w-4 h-4 text-indigo-600" />
              <h4 className="font-bold text-sm text-slate-900">1. Original Company Format</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              Directly mirrors your company&apos;s existing Excel sheets with exact column order and styling:
            </p>
            <div className="text-[11px] font-mono bg-white p-2 rounded-xl border border-slate-200 text-slate-700 space-y-0.5">
              <div>• Date</div>
              <div>• Shift (Day / Night)</div>
              <div>• Employee</div>
              <div>• In time</div>
              <div>• Out time</div>
              <div>• Working Hrs</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-indigo-700" />
              <h4 className="font-bold text-sm text-indigo-950">2. Enhanced Attendance + OT Format</h4>
            </div>
            <p className="text-xs text-indigo-900 leading-relaxed mb-3">
              Includes comprehensive payroll breakdowns for full auditing and analysis:
            </p>
            <div className="text-[11px] font-mono bg-white p-2 rounded-xl border border-indigo-100 text-indigo-950 space-y-0.5">
              <div>• Date, Shift, Employee, In Time, Out Time</div>
              <div>• Elapsed Time & Break (60m)</div>
              <div>• Normal Working Hours</div>
              <div>• <strong>OT Hours (Completed Full Hours)</strong></div>
              <div>• Net Working Hours & Status</div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ExcelImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={() => alert('Excel Import Completed!')}
      />

      <DownloadExcelModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        employeeNumber={selectedEmp === 'ALL' ? undefined : selectedEmp}
        defaultMonth={selectedMonth}
      />
    </div>
  );
}
