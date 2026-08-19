'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AttendanceRecordCard } from '@/components/attendance/AttendanceRecordCard';
import { ManualCorrectionModal } from '@/components/attendance/ManualCorrectionModal';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { IAttendance } from '@/types';
import {
  formatToColombo12h,
  formatCardDate,
  formatMinutesToHoursMins,
  formatMinutesShort,
} from '@/lib/timezone';
import { Search, Filter, FileSpreadsheet, Edit, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function AdminAttendancePage() {
  const [attendances, setAttendances] = useState<IAttendance[]>([]);
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState<IAttendance | null>(null);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAttendances = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/attendance');
      const data = await res.json();
      if (data.success) {
        setAttendances(data.attendances);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttendances();
  }, [fetchAttendances]);

  const filtered = attendances.filter((a) => {
    if (search) {
      const q = search.toLowerCase();
      const match =
        a.employeeName.toLowerCase().includes(q) ||
        a.employeeNumber.toLowerCase().includes(q) ||
        a.attendanceDate.includes(q);
      if (!match) return false;
    }
    if (shiftFilter !== 'ALL' && a.shift !== shiftFilter) return false;
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    return true;
  });

  const handleEdit = (record: IAttendance) => {
    setSelectedRecord(record);
    setShowCorrectionModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Live Attendance Management
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            Monitor, filter, and manually correct attendance records
          </p>
        </div>

        <button
          onClick={() => setShowExportModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 active-press transition-all flex items-center gap-2 shadow-sm"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search name, ID, date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <select
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="ALL">All Shifts</option>
            <option value="DAY">Day Shift (07:00 → 19:00)</option>
            <option value="NIGHT">Night Shift (19:00 → 07:00 next day)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="CHECKED_IN">Currently Working (Checked In)</option>
            <option value="COMPLETED">Completed</option>
            <option value="MANUALLY_UPDATED">Manually Updated</option>
            <option value="MISSED_CHECKOUT">Missed Checkout</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold tracking-wider">
            <tr>
              <th className="p-3.5">Employee</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Shift</th>
              <th className="p-3.5">IN Time</th>
              <th className="p-3.5">OUT Time</th>
              <th className="p-3.5">Working Hrs</th>
              <th className="p-3.5">OT Hours</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400 font-bold">
                  Loading attendance records...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400 font-bold">
                  No attendance records found
                </td>
              </tr>
            ) : (
              filtered.map((att) => (
                <tr key={att.id || att._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-bold text-slate-800">
                    <div>{att.employeeName}</div>
                    <span className="text-[10px] text-indigo-600 font-extrabold">#{att.employeeNumber}</span>
                  </td>
                  <td className="p-3.5 font-medium text-slate-600">
                    {formatCardDate(att.attendanceDate)}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        att.shift === 'DAY'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                      }`}
                    >
                      {att.shift === 'DAY' ? 'Day Shift' : 'Night Shift'}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-slate-800">{formatToColombo12h(att.checkIn)}</td>
                  <td className="p-3.5 font-bold text-slate-800">
                    {att.checkOut ? formatToColombo12h(att.checkOut) : att.status === 'CHECKED_IN' ? 'WORKING' : 'MISSING'}
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700">
                    {att.status === 'CHECKED_IN' ? '--' : formatMinutesToHoursMins(att.workingMinutes)}
                  </td>
                  <td className="p-3.5">
                    {(att.otMinutes || 0) > 0 ? (
                      <span className="font-extrabold text-amber-700">
                        +{formatMinutesShort(att.otMinutes)}
                      </span>
                    ) : (
                      <span className="text-slate-400">0h</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    {att.status === 'CHECKED_IN' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Checked In
                      </span>
                    ) : att.status === 'MANUALLY_UPDATED' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[10px]">
                        Corrected
                      </span>
                    ) : att.status === 'MISSED_CHECKOUT' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                        Missed Out
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        Completed
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleEdit(att)}
                      className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors font-bold text-[11px] inline-flex items-center gap-1 active-press"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Feed View */}
      <div className="block lg:hidden space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">
            Loading attendance records...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-slate-400">
            <p className="text-sm font-bold text-slate-600">No attendance records match your filter</p>
          </div>
        ) : (
          filtered.map((att) => (
            <AttendanceRecordCard
              key={att.id || att._id}
              record={att}
              isAdmin={true}
              onEdit={handleEdit}
            />
          ))
        )}
      </div>

      {/* Modals */}
      <ManualCorrectionModal
        isOpen={showCorrectionModal}
        onClose={() => setShowCorrectionModal(false)}
        record={selectedRecord}
        onSuccess={fetchAttendances}
      />

      <DownloadExcelModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
}
