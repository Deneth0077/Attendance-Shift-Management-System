'use client';

import { useState } from 'react';
import { X, FileSpreadsheet, Download, Check } from 'lucide-react';
import { ExcelExportFormat } from '@/lib/excel';

interface DownloadExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeNumber?: string;
  defaultMonth?: string; // "YYYY-MM"
}

export function DownloadExcelModal({
  isOpen,
  onClose,
  employeeNumber,
  defaultMonth = '2026-08',
}: DownloadExcelModalProps) {
  const [dateRange, setDateRange] = useState<'THIS_MONTH' | 'LAST_MONTH' | 'ALL'>('THIS_MONTH');
  const [format, setFormat] = useState<ExcelExportFormat>('COMPANY_FORMAT');
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      let monthQuery = defaultMonth;
      if (dateRange === 'LAST_MONTH') {
        const [year, m] = defaultMonth.split('-').map(Number);
        const prevMonth = m === 1 ? 12 : m - 1;
        const prevYear = m === 1 ? year - 1 : year;
        monthQuery = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
      } else if (dateRange === 'ALL') {
        monthQuery = '';
      }

      const params = new URLSearchParams();
      params.set('format', format);
      if (monthQuery) params.set('month', monthQuery);
      if (employeeNumber) params.set('employeeNumber', employeeNumber);

      const url = `/api/excel/export?${params.toString()}`;
      
      // Trigger download via anchor element
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to download Excel report');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `Attendance_${employeeNumber || 'Report'}_${dateRange}_${format === 'ENHANCED_OT_FORMAT' ? 'Detailed_OT' : 'Company'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      onClose();
    } catch (err) {
      console.error(err);
      alert('Could not download Excel file. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden p-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">Download Attendance</h2>
              <p className="text-xs text-slate-500">Generate official Excel reports</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Date Range Selection */}
        <div className="mt-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Date Range
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDateRange('THIS_MONTH')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                dateRange === 'THIS_MONTH'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              This Month
            </button>
            <button
              type="button"
              onClick={() => setDateRange('LAST_MONTH')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                dateRange === 'LAST_MONTH'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Last Month
            </button>
            <button
              type="button"
              onClick={() => setDateRange('ALL')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                dateRange === 'ALL'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Records
            </button>
          </div>
        </div>

        {/* Format Options */}
        <div className="mt-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Report Format
          </label>
          <div className="space-y-2.5">
            {/* Format 1: Company Format */}
            <div
              onClick={() => setFormat('COMPANY_FORMAT')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                format === 'COMPANY_FORMAT'
                  ? 'bg-indigo-50/60 border-indigo-500 ring-1 ring-indigo-500'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-800">Company Format</span>
                  <span className="text-[10px] uppercase font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">
                    Standard
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Date, Shift, Employee, In time, Out time, Working Hours & summary. Matches existing
                  company Excel layout.
                </p>
              </div>
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 ${
                  format === 'COMPANY_FORMAT'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300'
                }`}
              >
                {format === 'COMPANY_FORMAT' && <Check className="w-3.5 h-3.5" />}
              </div>
            </div>

            {/* Format 2: Enhanced OT Format */}
            <div
              onClick={() => setFormat('ENHANCED_OT_FORMAT')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                format === 'ENHANCED_OT_FORMAT'
                  ? 'bg-indigo-50/60 border-indigo-500 ring-1 ring-indigo-500'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-800">Detailed + OT Format</span>
                  <span className="text-[10px] uppercase font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                    Enhanced
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Includes full breakdown: Elapsed time, Break, Normal hours, Overtime hours & Net
                  working hours.
                </p>
              </div>
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 ${
                  format === 'ENHANCED_OT_FORMAT'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300'
                }`}
              >
                {format === 'ENHANCED_OT_FORMAT' && <Check className="w-3.5 h-3.5" />}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active-press transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 disabled:opacity-50"
          >
            {isDownloading ? (
              <span>GENERATING...</span>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>DOWNLOAD EXCEL</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
