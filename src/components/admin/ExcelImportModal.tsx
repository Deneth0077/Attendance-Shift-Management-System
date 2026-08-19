'use client';

import React, { useState, useRef } from 'react';
import { X, UploadCloud, CheckCircle, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { ImportPreviewResult } from '@/lib/excel';
import { formatMinutesToHoursMins, formatMinutesShort } from '@/lib/timezone';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ExcelImportModal({ isOpen, onClose, onSuccess }: ExcelImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'UPLOAD' | 'PREVIEW' | 'COMPLETE'>('UPLOAD');
  const [importSummary, setImportSummary] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      await parseFile(selectedFile);
    }
  };

  const parseFile = async (fileToParse: File) => {
    try {
      setIsProcessing(true);
      const formData = new FormData();
      formData.append('file', fileToParse);
      formData.append('action', 'preview');

      const res = await fetch('/api/excel/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse Excel file');
      }

      setPreview(data.preview);
      setStep('PREVIEW');
    } catch (err: unknown) {
      alert((err as Error).message || 'Error processing Excel');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!file) return;

    try {
      setIsProcessing(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('action', 'commit');

      const res = await fetch('/api/excel/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to import records');
      }

      setImportSummary(data.message);
      setStep('COMPLETE');
      onSuccess();
    } catch (err: unknown) {
      alert((err as Error).message || 'Import failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setStep('UPLOAD');
    setImportSummary('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Import Excel Attendance</h2>
              <p className="text-xs text-slate-500">Upload existing company Excel attendance sheets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 'UPLOAD' && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-3xl p-10 text-center hover:border-indigo-500 hover:bg-indigo-50/20 cursor-pointer transition-all flex flex-col items-center justify-center"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls"
                className="hidden"
                onChange={handleFileSelect}
              />
              <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {isProcessing ? 'Processing Excel...' : 'Click or Drag & Drop Excel File'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Supports .xlsx or .xls files in Company Format (Date, Shift, Employee, In time, Out time)
              </p>
            </div>
          )}

          {step === 'PREVIEW' && preview && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    File: <span className="font-bold text-slate-800">{file?.name}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                    ✓ {preview.validRows.length} Valid
                  </span>
                  {preview.invalidRows.length > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold">
                      ⚠ {preview.invalidRows.length} Invalid
                    </span>
                  )}
                </div>
              </div>

              {/* Table Preview */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold sticky top-0">
                    <tr>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Emp No</th>
                      <th className="p-2.5">Shift</th>
                      <th className="p-2.5">IN</th>
                      <th className="p-2.5">OUT</th>
                      <th className="p-2.5">Working</th>
                      <th className="p-2.5">OT</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preview.validRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 font-medium">{row.dateStr}</td>
                        <td className="p-2.5 font-bold text-indigo-700">{row.employeeNumber}</td>
                        <td className="p-2.5">{row.shift}</td>
                        <td className="p-2.5">{row.inTimeStr}</td>
                        <td className="p-2.5">{row.outTimeStr || '--'}</td>
                        <td className="p-2.5 font-semibold">
                          {formatMinutesToHoursMins(row.calculated.workingMinutes)}
                        </td>
                        <td className="p-2.5 font-bold text-amber-700">
                          {formatMinutesShort(row.calculated.otMinutes)}
                        </td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                            Ready
                          </span>
                        </td>
                      </tr>
                    ))}
                    {preview.invalidRows.map((row, idx) => (
                      <tr key={`inv-${idx}`} className="bg-rose-50/50 text-rose-900">
                        <td className="p-2.5">{row.dateStr || 'N/A'}</td>
                        <td className="p-2.5 font-bold">{row.employeeNumber || 'N/A'}</td>
                        <td className="p-2.5">{row.shift}</td>
                        <td className="p-2.5">{row.inTimeStr || 'N/A'}</td>
                        <td className="p-2.5">{row.outTimeStr || '--'}</td>
                        <td className="p-2.5" colSpan={2}>
                          <span className="text-[11px] text-rose-600 font-medium">
                            {row.error || 'Invalid row'}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold text-[10px]">
                            Error
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {step === 'COMPLETE' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Import Successful!</h3>
              <p className="text-sm text-slate-600 mt-1">{importSummary}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {step === 'PREVIEW' ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Choose Different File
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={isProcessing || preview?.validRows.length === 0}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active-press transition-all flex items-center gap-2 shadow-md shadow-indigo-600/20 disabled:opacity-50"
                >
                  {isProcessing ? 'IMPORTING...' : `CONFIRM IMPORT (${preview?.validRows.length})`}
                </button>
              </div>
            </>
          ) : step === 'COMPLETE' ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              Close
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
