'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileSpreadsheet,
  Eye,
  CheckCircle2,
  Calendar,
  Clock,
  Flame,
  User as UserIcon,
  Sparkles,
  ShieldCheck,
  LogIn,
  LogOut as LogOutIcon,
  Check,
} from 'lucide-react';
import { ShiftBadge } from '@/components/attendance/ShiftBadge';
import { LiveWorkingTimer } from '@/components/attendance/LiveWorkingTimer';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { IAttendance, IEmployee, MonthlyStats, ShiftType } from '@/types';
import {
  formatToColombo12h,
  formatMinutesToHoursMins,
  formatMinutesShort,
} from '@/lib/timezone';

interface ServerStatusResponse {
  success: boolean;
  serverTime: {
    iso: string;
    colomboDate: string;
    formatted12h: string;
    formatted24h: string;
    dayOfWeek: string;
    day: number;
    monthName: string;
    year: number;
  };
  currentShift: {
    shift: ShiftType;
    shiftLabel: string;
    shiftTimingDisplay: string;
    attendanceDate: string;
  };
  activeAttendance: IAttendance | null;
  todayRecord: IAttendance | null;
  monthlyStats: MonthlyStats;
  user: IEmployee;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<ServerStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);

  // Live clock
  const [liveClock, setLiveClock] = useState('');

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/attendance/status', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
        setLiveClock(json.serverTime.formatted12h);
      }
    } catch (err) {
      console.error('Failed to load attendance status:', err);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(() => {
      const d = new Date();
      setLiveClock(
        d.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Colombo',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchStatus]);

  const handleCheckIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (!navigator.onLine) {
        throw new Error('No internet connection. Attendance has not been confirmed. Please reconnect and try again.');
      }

      const res = await fetch('/api/attendance/check-in', {
        method: 'POST',
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Check-in failed');
      }

      setSuccessMessage('✓ Checked in successfully!');
      await fetchStatus();
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Failed to check in');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);
    setShowCheckoutConfirm(false);

    try {
      if (!navigator.onLine) {
        throw new Error('No internet connection. Attendance has not been confirmed. Please reconnect and try again.');
      }

      const res = await fetch('/api/attendance/check-out', {
        method: 'POST',
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Check-out failed');
      }

      setSuccessMessage('✓ Attendance completed successfully!');
      await fetchStatus();
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Failed to check out');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-14 h-14 rounded-3xl bg-indigo-600 animate-pulse flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-indigo-600/30">
            <Sparkles className="w-7 h-7 animate-spin" />
          </div>
          <p className="text-xs font-black text-slate-500 uppercase tracking-wider">
            Loading Attendance Portal...
          </p>
        </div>
      </div>
    );
  }

  const user = data?.user;
  const activeAttendance = data?.activeAttendance;
  const todayRecord = data?.todayRecord;
  const isCheckedIn = !!activeAttendance;
  const isCompletedToday =
    todayRecord && (todayRecord.status === 'COMPLETED' || todayRecord.status === 'MANUALLY_UPDATED') && !isCheckedIn;
  const stats = data?.monthlyStats;

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 bottom-nav-safe">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 bg-slate-50/95 backdrop-blur-md px-5 pt-4 pb-2 flex items-center justify-between border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xs font-black">
            AP
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-indigo-700">
            Attendance Portal
          </span>
        </div>
        <div className="flex items-center gap-2">
          {(user?.role === 'ADMIN' || user?.role === 'HR') && (
            <button
              onClick={() => router.push('/admin')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-indigo-100 text-indigo-800 text-xs font-bold transition-all active-press"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          )}
          <button
            onClick={() => router.push('/profile')}
            className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 active-press transition-colors"
          >
            <UserIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-md mx-auto px-5 py-4 space-y-4">
        {/* Employee Greeting & Server Time Header */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {getGreeting()} 👋
              </p>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                {user?.name}
              </h1>
              <p className="text-xs font-bold text-indigo-600 mt-0.5">
                Employee No: <span className="text-slate-800 font-extrabold">{user?.employeeNumber}</span>
              </p>
            </div>

            <div className="text-right bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-100">
              <p className="text-[11px] font-bold text-slate-500">
                {data?.serverTime.dayOfWeek}, {data?.serverTime.day} {data?.serverTime.monthName}
              </p>
              <p className="text-base font-black text-indigo-700 tracking-tight mt-0.5">
                {liveClock || data?.serverTime.formatted12h}
              </p>
            </div>
          </div>
        </div>

        {/* Alerts / Error Messages */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center justify-between animate-in fade-in shadow-xs">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="text-rose-500 font-bold ml-2">✕</button>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between animate-in fade-in shadow-xs">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-600 font-bold ml-2">✕</button>
          </div>
        )}

        {/* Today's Shift Card */}
        <ShiftBadge
          shift={data?.currentShift.shift || 'DAY'}
          timing={data?.currentShift.shiftTimingDisplay}
        />

        {/* Live Working Timer Card (When Checked In) */}
        {isCheckedIn && (
          <div className="bg-white rounded-3xl p-5 border-2 border-emerald-400 shadow-lg shadow-emerald-500/10 animate-in fade-in">
            <LiveWorkingTimer checkInTime={activeAttendance.checkIn} />
          </div>
        )}

        {/* Completed Attendance Summary Card (When Checked Out Today) */}
        {isCompletedToday && (
          <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-3xl p-5 shadow-lg shadow-indigo-950/20">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-800/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>ATTENDANCE COMPLETED</span>
              </div>
              <span className="text-[11px] font-semibold bg-indigo-800/80 text-indigo-200 px-2.5 py-0.5 rounded-full">
                {todayRecord.shift === 'DAY' ? 'Day Shift' : 'Night Shift'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3.5">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-300">IN Time</span>
                <p className="text-sm font-black text-white">{formatToColombo12h(todayRecord.checkIn)}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-300">OUT Time</span>
                <p className="text-sm font-black text-white">{formatToColombo12h(todayRecord.checkOut)}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-indigo-800/80 text-center">
              <div className="bg-indigo-800/50 p-2 rounded-xl">
                <span className="text-[10px] text-indigo-300 block">Working Hrs</span>
                <span className="text-xs font-bold text-white">{formatMinutesToHoursMins(todayRecord.workingMinutes)}</span>
              </div>
              <div className="bg-indigo-800/50 p-2 rounded-xl">
                <span className="text-[10px] text-indigo-300 block">Normal Hrs</span>
                <span className="text-xs font-bold text-white">{formatMinutesToHoursMins(todayRecord.normalWorkingMinutes)}</span>
              </div>
              <div className="bg-amber-500/20 border border-amber-400/30 p-2 rounded-xl">
                <span className="text-[10px] text-amber-300 block font-semibold">OT Hours</span>
                <span className="text-xs font-bold text-amber-300">+{formatMinutesShort(todayRecord.otMinutes)}</span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* HIGH-PRIORITY, EXTRA-LARGE TOUCH TARGET ACTION BUTTONS (CHECK IN / CHECK OUT) */}
        {/* ========================================================================= */}
        <div className="space-y-3 pt-2">
          {/* PRIMARY CHECK IN BUTTON */}
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={isCheckedIn || isSubmitting}
            className={`w-full h-20 rounded-3xl font-black tracking-wide uppercase transition-all shadow-xl active-press flex items-center justify-between px-6 border ${
              isCheckedIn
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white border-emerald-400/50 shadow-emerald-600/30 ring-4 ring-emerald-500/10'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  isCheckedIn ? 'bg-slate-200 text-slate-400' : 'bg-white/20 text-white backdrop-blur-xs'
                }`}
              >
                <LogIn className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-lg font-black block leading-tight">
                  {isCheckedIn ? 'CHECKED IN' : 'CHECK IN'}
                </span>
                <span className={`text-[11px] font-semibold lowercase ${isCheckedIn ? 'text-slate-400' : 'text-emerald-100'}`}>
                  {isCheckedIn
                    ? `at ${formatToColombo12h(activeAttendance?.checkIn)}`
                    : 'tap to start working'}
                </span>
              </div>
            </div>

            <div className="text-right">
              {isCheckedIn ? (
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Check className="w-5 h-5 stroke-[3]" />
                </span>
              ) : (
                <span className="text-xs font-bold bg-white/25 px-3 py-1.5 rounded-xl">
                  START →
                </span>
              )}
            </div>
          </button>

          {/* PRIMARY CHECK OUT BUTTON */}
          <button
            type="button"
            onClick={() => setShowCheckoutConfirm(true)}
            disabled={!isCheckedIn || isSubmitting}
            className={`w-full h-20 rounded-3xl font-black tracking-wide uppercase transition-all shadow-xl active-press flex items-center justify-between px-6 border ${
              !isCheckedIn
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white border-indigo-400/50 shadow-indigo-600/30 ring-4 ring-indigo-500/10'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  !isCheckedIn ? 'bg-slate-200 text-slate-400' : 'bg-white/20 text-white backdrop-blur-xs'
                }`}
              >
                <LogOutIcon className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-lg font-black block leading-tight">CHECK OUT</span>
                <span className={`text-[11px] font-semibold lowercase ${!isCheckedIn ? 'text-slate-400' : 'text-indigo-100'}`}>
                  {!isCheckedIn ? 'not checked in' : 'tap to complete shift'}
                </span>
              </div>
            </div>

            <div className="text-right">
              {isCheckedIn && (
                <span className="text-xs font-bold bg-white/25 px-3 py-1.5 rounded-xl">
                  END SHIFT →
                </span>
              )}
            </div>
          </button>
        </div>

        {/* SECONDARY QUICK ACTION BUTTONS */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {/* Download Excel Button */}
          <button
            type="button"
            onClick={() => setShowDownloadModal(true)}
            className="p-4 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 shadow-xs active-press flex flex-col items-center justify-center gap-2 text-slate-800 transition-all"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <span className="text-xs font-black tracking-tight">Download Excel</span>
          </button>

          {/* View Details Button */}
          <button
            type="button"
            onClick={() => router.push('/attendance')}
            className="p-4 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 shadow-xs active-press flex flex-col items-center justify-center gap-2 text-slate-800 transition-all"
          >
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <span className="text-xs font-black tracking-tight">View Details</span>
          </button>
        </div>

        {/* MONTHLY SUMMARY METRICS */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {data?.serverTime.monthName} {data?.serverTime.year} Summary
            </span>
            <span className="text-[11px] font-bold text-indigo-600">Month to Date</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            {/* Days Worked */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <div className="flex items-center justify-center text-slate-400 mb-1">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Days</span>
              <span className="text-lg font-black text-slate-800 mt-0.5 block">
                {stats?.daysWorked || 0}
              </span>
            </div>

            {/* Working Hours */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <div className="flex items-center justify-center text-slate-400 mb-1">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Working</span>
              <span className="text-lg font-black text-slate-800 mt-0.5 block">
                {formatMinutesShort(stats?.totalWorkingMinutes || 0)}
              </span>
            </div>

            {/* OT Hours */}
            <div className="bg-amber-50/70 p-3 rounded-2xl border border-amber-200/60">
              <div className="flex items-center justify-center text-amber-500 mb-1">
                <Flame className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold uppercase text-amber-700 block">OT Hours</span>
              <span className="text-lg font-black text-amber-800 mt-0.5 block">
                {formatMinutesShort(stats?.totalOtMinutes || 0)}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Confirmation Modal */}
      {showCheckoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-100 text-center">
            <h3 className="text-lg font-bold text-slate-900">Confirm Check Out?</h3>
            <p className="text-xs text-slate-500 mt-2">
              Current server time: <span className="font-bold text-slate-800">{liveClock}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Your working hours and overtime will be automatically calculated.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowCheckoutConfirm(false)}
                className="py-3 px-4 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCheckOut}
                disabled={isSubmitting}
                className="py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active-press transition-all"
              >
                {isSubmitting ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Download Excel Modal */}
      <DownloadExcelModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        employeeNumber={user?.employeeNumber}
        defaultMonth={data?.serverTime.colomboDate.substring(0, 7)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav userRole={user?.role} />
    </div>
  );
}
