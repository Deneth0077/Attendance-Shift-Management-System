'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserCheck,
  Briefcase,
  Clock,
  Search,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { AttendanceRecordCard } from '@/components/attendance/AttendanceRecordCard';
import { ManualCorrectionModal } from '@/components/attendance/ManualCorrectionModal';
import { ExcelImportModal } from '@/components/admin/ExcelImportModal';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { IAttendance } from '@/types';
import { formatMinutesShort } from '@/lib/timezone';

interface AdminStats {
  totalEmployees: number;
  activeEmployees: number;
  checkedIn: number;
  currentlyWorking: number;
  checkedOut: number;
  missingCheckout: number;
  todayOtMinutes: number;
  monthlyOtMinutes: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [attendances, setAttendances] = useState<IAttendance[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [selectedRecord, setSelectedRecord] = useState<IAttendance | null>(null);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [statsRes, attRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/attendance'),
      ]);

      const statsData = await statsRes.json();
      const attData = await attRes.json();

      if (statsData.success) setStats(statsData.stats);
      if (attData.success) setAttendances(attData.attendances);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const filteredAttendances = attendances.filter((a) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.employeeName.toLowerCase().includes(q) ||
      a.employeeNumber.toLowerCase().includes(q) ||
      a.attendanceDate.includes(q)
    );
  });

  const handleEditRecord = (record: IAttendance) => {
    setSelectedRecord(record);
    setShowCorrectionModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Greeting & Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Good Morning, HR 👋
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            Real-time Employee Attendance & Overtime Overview
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 shadow-xs flex items-center gap-1.5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Import Excel</span>
          </button>
          <button
            onClick={() => setShowExportModal(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center gap-1.5 active-press transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Report</span>
          </button>
          <button
            onClick={fetchDashboardData}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder="Search employees by name or number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
        />
      </div>

      {/* 2x2 / 4-Col Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Employees */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total</span>
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 tracking-tight">
            {stats?.totalEmployees || 0}
          </p>
        </div>

        {/* Checked In */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Checked In</span>
            <UserCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 tracking-tight">
            {stats?.checkedIn || 0}
          </p>
        </div>

        {/* Working Now */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Working</span>
            <Briefcase className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 tracking-tight">
            {stats?.currentlyWorking || 0}
          </p>
        </div>

        {/* Today's OT */}
        <div className="bg-amber-50/70 rounded-3xl p-5 border border-amber-200/80 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Today&apos;s OT</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-black text-amber-900 tracking-tight">
            {formatMinutesShort(stats?.todayOtMinutes || 0)}
          </p>
        </div>
      </div>

      {/* Missed Checkout Alert if any */}
      {(stats?.missingCheckout || 0) > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>
              {stats?.missingCheckout} employee(s) have unclosed sessions (Missed Checkout).
            </span>
          </div>
          <button
            onClick={() => setSearchQuery('MISSED')}
            className="underline hover:text-rose-950 font-extrabold"
          >
            Review records
          </button>
        </div>
      )}

      {/* Today's Attendance List Feed */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Today&apos;s Attendance
          </h2>
          <span className="text-xs font-bold text-indigo-600">
            {filteredAttendances.length} Records
          </span>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs font-bold text-slate-400">
              Loading attendances...
            </div>
          ) : filteredAttendances.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-slate-400">
              <p className="text-sm font-bold text-slate-600">No matching attendance records</p>
            </div>
          ) : (
            filteredAttendances.map((att) => (
              <AttendanceRecordCard
                key={att.id || att._id}
                record={att}
                isAdmin={true}
                onEdit={handleEditRecord}
              />
            ))
          )}
        </div>
      </div>

      {/* Floating Action Button for Mobile Add */}
      <button
        onClick={() => setShowImportModal(true)}
        className="fixed right-6 bottom-20 md:bottom-8 z-40 w-13 h-13 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xl shadow-indigo-600/40 active-press transition-transform hover:scale-105"
        title="Import / Add Attendance"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modals */}
      <ManualCorrectionModal
        isOpen={showCorrectionModal}
        onClose={() => setShowCorrectionModal(false)}
        record={selectedRecord}
        onSuccess={fetchDashboardData}
      />

      <ExcelImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={fetchDashboardData}
      />

      <DownloadExcelModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
}
