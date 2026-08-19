'use client';

import { useState } from 'react';
import { IAttendance } from '@/types';
import {
  formatCardDate,
  formatToColombo12h,
  formatMinutesToHoursMins,
  formatMinutesShort,
} from '@/lib/timezone';
import { ChevronDown, ChevronUp, Clock, CheckCircle2, AlertTriangle, Edit, Eye } from 'lucide-react';

interface AttendanceRecordCardProps {
  record: IAttendance;
  isAdmin?: boolean;
  onEdit?: (record: IAttendance) => void;
  onView?: (record: IAttendance) => void;
}

export function AttendanceRecordCard({
  record,
  isAdmin = false,
  onEdit,
  onView,
}: AttendanceRecordCardProps) {
  const [expanded, setExpanded] = useState(false);

  const isCompleted = record.status === 'COMPLETED' || record.status === 'MANUALLY_UPDATED';
  const isCheckedIn = record.status === 'CHECKED_IN';
  const isMissedCheckout = record.status === 'MISSED_CHECKOUT';
  const hasOt = (record.otMinutes || 0) > 0;

  const isDay = record.shift === 'DAY';

  return (
    <div
      className={`rounded-2xl bg-white border border-slate-200/90 shadow-sm transition-all overflow-hidden relative ${
        isAdmin ? 'hover:border-indigo-300' : ''
      }`}
    >
      {/* Left accent border */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
          isCheckedIn
            ? 'bg-emerald-500'
            : isMissedCheckout
            ? 'bg-rose-500'
            : isDay
            ? 'bg-indigo-600'
            : 'bg-indigo-900'
        }`}
      />

      <div className="p-4 pl-5">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-2">
          <div>
            {isAdmin ? (
              <>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  {record.employeeName}
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                </h3>
                <p className="text-xs text-slate-500">
                  ID: <span className="font-semibold">{record.employeeNumber}</span> •{' '}
                  <span className="font-medium">{isDay ? 'Day Shift' : 'Night Shift'}</span> •{' '}
                  <span className="text-slate-600">{formatCardDate(record.attendanceDate)}</span>
                </p>
              </>
            ) : (
              <>
                <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">
                  {formatCardDate(record.attendanceDate)}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {isCheckedIn ? (
                    <span className="inline-flex items-center text-xs font-semibold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse" />
                      Currently Working
                    </span>
                  ) : isMissedCheckout ? (
                    <span className="inline-flex items-center text-xs font-semibold text-rose-600">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Checkout Missing
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-xs font-semibold text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                      {record.status === 'MANUALLY_UPDATED' ? 'Corrected' : 'Complete'} •{' '}
                      {isDay ? 'Day Shift' : 'Night Shift'}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {hasOt && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                OT: {formatMinutesShort(record.otMinutes)}
              </span>
            )}

            {!isAdmin && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Expand details"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* IN / OUT Times Grid */}
        <div className="grid grid-cols-2 gap-2 mt-3 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">IN</span>
            <p className="text-sm font-black text-slate-800 tracking-tight">
              {formatToColombo12h(record.checkIn)}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">OUT</span>
            <p className="text-sm font-black text-slate-800 tracking-tight">
              {record.checkOut ? formatToColombo12h(record.checkOut) : isCheckedIn ? '--:--' : 'MISSING'}
            </p>
          </div>
        </div>

        {/* Working & OT Summary Row */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Working</span>
            <span className="font-black text-slate-800">
              {isCompleted ? formatMinutesToHoursMins(record.workingMinutes) : '--'}
            </span>
          </div>

          {isAdmin ? (
            <div className="flex items-center gap-1">
              {onView && (
                <button
                  onClick={() => onView(record)}
                  className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors active-press"
                  title="View Details"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => onEdit(record)}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors active-press"
                  title="Correct Attendance"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            hasOt && (
              <span className="text-xs font-bold text-amber-700">
                +{formatMinutesShort(record.otMinutes)} OT
              </span>
            )
          )}
        </div>

        {/* Expanded Breakdown */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5 bg-slate-50/50 p-2 rounded-lg">
            <div className="flex justify-between">
              <span>Elapsed Duration:</span>
              <span className="font-semibold text-slate-800">
                {formatMinutesToHoursMins(record.elapsedMinutes || 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Break Deduction:</span>
              <span className="font-semibold text-slate-800">
                -{formatMinutesToHoursMins(record.breakMinutes || 60)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Normal Working Hours:</span>
              <span className="font-semibold text-slate-800">
                {formatMinutesToHoursMins(record.normalWorkingMinutes || 0)}
              </span>
            </div>
            {record.earlyOtMinutes > 0 && (
              <div className="flex justify-between text-amber-700">
                <span>Early Arrival OT:</span>
                <span className="font-bold">+{formatMinutesShort(record.earlyOtMinutes)}</span>
              </div>
            )}
            {record.lateOtMinutes > 0 && (
              <div className="flex justify-between text-amber-700">
                <span>Late Departure OT:</span>
                <span className="font-bold">+{formatMinutesShort(record.lateOtMinutes)}</span>
              </div>
            )}
            {record.updatedAtReason && (
              <div className="mt-2 p-1.5 rounded bg-amber-50 text-amber-800 text-[11px]">
                <span className="font-semibold">Correction Reason:</span> {record.updatedAtReason}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
