'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { AttendanceRecordCard } from '@/components/attendance/AttendanceRecordCard';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { IAttendance, IEmployee, MonthlyStats, ShiftType } from '@/types';
import { formatMinutesShort } from '@/lib/timezone';
import {
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  Filter,
  FileSpreadsheet,
  Sun,
  Moon,
} from 'lucide-react';

export default function AttendanceDetailsPage() {
  const router = useRouter();
  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [shiftFilter, setShiftFilter] = useState<'ALL' | 'DAY' | 'NIGHT' | 'OT'>('ALL');
  const [records, setRecords] = useState<IAttendance[]>([]);
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [user, setUser] = useState<IEmployee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      const url = `/api/attendance/history?month=${selectedMonth}`;
      const res = await fetch(url);
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setRecords(data.records);
        setStats(data.stats);
      }

      // Fetch user info
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (meData.success) {
        setUser(meData.user);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth, router]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filteredRecords = records.filter((r) => {
    if (shiftFilter === 'DAY') return r.shift === 'DAY';
    if (shiftFilter === 'NIGHT') return r.shift === 'NIGHT';
    if (shiftFilter === 'OT') return (r.otMinutes || 0) > 0;
    return true;
  });

  const getMonthLabel = (monthStr: string) => {
    const [y, m] = monthStr.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, 1));
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 bottom-nav-safe">
      {/* Mobile Top Header */}
      <MobileHeader
        title="Attendance Details"
        showBack={true}
        onBack={() => router.push('/dashboard')}
        rightAction={
          <button
            onClick={() => setShowDownloadModal(true)}
            className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 active-press transition-colors"
            title="Download Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>
        }
      />

      <main className="max-w-md mx-auto px-5 py-4 space-y-4">
        {/* Month Header Banner */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {getMonthLabel(selectedMonth)}
          </h2>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-white text-xs font-bold text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="2026-08">August 2026</option>
            <option value="2026-07">July 2026</option>
            <option value="2026-06">June 2026</option>
          </select>
        </div>

        {/* Monthly Stat Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Days Worked */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-600 rounded-l-2xl" />
            <div className="flex items-center text-slate-400 gap-1 mb-1">
              <CalendarIcon className="w-4 h-4" />
              <span className="text-[11px] font-bold text-slate-500">Days Worked</span>
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              {stats?.daysWorked || 0}
            </p>
          </div>

          {/* Working Hours */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-600 rounded-l-2xl" />
            <div className="flex items-center text-slate-400 gap-1 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-[11px] font-bold text-slate-500">Working Hrs</span>
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              {formatMinutesShort(stats?.totalWorkingMinutes || 0)}
            </p>
          </div>
        </div>

        {/* OT Card Full Width */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden flex items-center justify-between">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500 rounded-l-2xl" />
          <div>
            <div className="flex items-center text-amber-600 gap-1.5">
              <AlertCircle className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                OT Hours
              </span>
            </div>
            <p className="text-2xl font-black text-amber-900 tracking-tight mt-1">
              {formatMinutesShort(stats?.totalOtMinutes || 0)}
            </p>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-amber-500" /> {stats?.dayShiftsCount || 0} Day
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Moon className="w-3.5 h-3.5 text-indigo-500" /> {stats?.nightShiftsCount || 0} Night
              </span>
            </div>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setShiftFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              shiftFilter === 'ALL'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
            }`}
          >
            All Shifts
          </button>
          <button
            type="button"
            onClick={() => setShiftFilter('DAY')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
              shiftFilter === 'DAY'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
            }`}
          >
            <Sun className="w-3 h-3" /> Day Shifts
          </button>
          <button
            type="button"
            onClick={() => setShiftFilter('NIGHT')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
              shiftFilter === 'NIGHT'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
            }`}
          >
            <Moon className="w-3 h-3" /> Night Shifts
          </button>
          <button
            type="button"
            onClick={() => setShiftFilter('OT')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
              shiftFilter === 'OT'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
            }`}
          >
            With OT
          </button>
        </div>

        {/* Daily Attendance Cards List */}
        <div className="space-y-3 pt-1">
          {isLoading ? (
            <div className="py-12 text-center text-xs font-bold text-slate-400">
              Loading attendance records...
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-slate-400">
              <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-bold text-slate-600">No attendance records found</p>
              <p className="text-xs mt-1">There are no records for this selection.</p>
            </div>
          ) : (
            filteredRecords.map((record) => (
              <AttendanceRecordCard
                key={record.id || record._id}
                record={record}
              />
            ))
          )}
        </div>
      </main>

      {/* Download Excel Modal */}
      <DownloadExcelModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        employeeNumber={user?.employeeNumber}
        defaultMonth={selectedMonth}
      />

      <MobileBottomNav userRole={user?.role} />
    </div>
  );
}
