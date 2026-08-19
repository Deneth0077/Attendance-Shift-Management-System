'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, Save } from 'lucide-react';
import { IAttendance, ShiftType, AttendanceType } from '@/types';
import { formatToColombo24h, formatMinutesToHoursMins, formatMinutesShort, createDateFromColomboParts } from '@/lib/timezone';
import { calculateAttendanceRecord } from '@/lib/attendance-calculator';

interface ManualCorrectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: IAttendance | null;
  onSuccess: () => void;
}

export function ManualCorrectionModal({
  isOpen,
  onClose,
  record,
  onSuccess,
}: ManualCorrectionModalProps) {
  const [attendanceDate, setAttendanceDate] = useState('');
  const [shift, setShift] = useState<ShiftType>('DAY');
  const [inTime, setInTime] = useState('07:00');
  const [outTime, setOutTime] = useState('19:00');
  const [breakMinutes, setBreakMinutes] = useState(60);
  const [attendanceType, setAttendanceType] = useState<AttendanceType>('REGULAR');
  const [reason, setReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setAttendanceDate(record.attendanceDate);
      setShift(record.shift);
      setInTime(formatToColombo24h(record.checkIn));
      setOutTime(record.checkOut ? formatToColombo24h(record.checkOut) : '19:00');
      setBreakMinutes(record.breakMinutes !== undefined ? record.breakMinutes : 60);
      setAttendanceType(record.attendanceType || 'REGULAR');
      setReason(record.updatedAtReason || '');
    }
  }, [record]);

  if (!isOpen || !record) return null;

  // Live preview calculation
  let preview: ReturnType<typeof calculateAttendanceRecord> | null = null;
  try {
    if (attendanceDate && inTime) {
      const checkInDate = createDateFromColomboParts(attendanceDate, inTime);
      let checkOutDate: Date | undefined;
      if (outTime) {
        if (shift === 'NIGHT') {
          const [inH] = inTime.split(':').map(Number);
          const [outH] = outTime.split(':').map(Number);
          if (outH < inH || outH < 12) {
            const nextDay = new Date(checkInDate.getTime() + 24 * 60 * 60 * 1000);
            checkOutDate = createDateFromColomboParts(nextDay.toISOString().split('T')[0], outTime);
          } else {
            checkOutDate = createDateFromColomboParts(attendanceDate, outTime);
          }
        } else {
          checkOutDate = createDateFromColomboParts(attendanceDate, outTime);
        }
      }
      preview = calculateAttendanceRecord(checkInDate, checkOutDate, {
        attendanceDate,
        shift,
        breakDurationMinutes: breakMinutes,
      });
    }
  } catch {
    preview = null;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert('Please enter a reason for this manual correction.');
      return;
    }

    try {
      setIsSaving(true);
      const recordId = (record.id || record._id || '').toString();

      const res = await fetch(`/api/admin/attendance/${recordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendanceDate,
          shift,
          inTime,
          outTime: outTime || null,
          breakMinutes: Number(breakMinutes),
          attendanceType,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update record');
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      alert((err as Error).message || 'Update failed');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Manual Attendance Correction</h2>
            <p className="text-xs text-slate-500">
              {record.employeeName} (Employee #{record.employeeNumber})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Date & Shift */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Attendance Date
              </label>
              <input
                type="date"
                required
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as ShiftType)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="DAY">DAY SHIFT (07:00 → 19:00)</option>
                <option value="NIGHT">NIGHT SHIFT (19:00 → 07:00 next day)</option>
              </select>
            </div>
          </div>

          {/* IN & OUT Times */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                IN Time (24h)
              </label>
              <input
                type="time"
                required
                value={inTime}
                onChange={(e) => setInTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                OUT Time (24h)
              </label>
              <input
                type="time"
                value={outTime}
                onChange={(e) => setOutTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Break & Attendance Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Break (Minutes)
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Type
              </label>
              <select
                value={attendanceType}
                onChange={(e) => setAttendanceType(e.target.value as AttendanceType)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="REGULAR">Regular Work</option>
                <option value="OFF_DAY_WORK">Off-Day Work</option>
                <option value="HOLIDAY_WORK">Holiday Work</option>
                <option value="LEAVE">Leave</option>
              </select>
            </div>
          </div>

          {/* Reason for manual update */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Reason for Correction <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              placeholder="e.g. Employee forgot to checkout / system network issue"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Live Recalculation Preview Card */}
          {preview && (
            <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100 text-xs text-indigo-950 space-y-1.5">
              <span className="font-bold text-[11px] uppercase tracking-wider text-indigo-700 block mb-1">
                Automatic Calculation Preview
              </span>
              <div className="flex justify-between">
                <span>Elapsed Duration:</span>
                <span className="font-bold">{formatMinutesToHoursMins(preview.elapsedMinutes)}</span>
              </div>
              <div className="flex justify-between">
                <span>Break Deduction:</span>
                <span className="font-bold">-{formatMinutesToHoursMins(preview.breakMinutes)}</span>
              </div>
              <div className="flex justify-between">
                <span>Net Working Time:</span>
                <span className="font-bold text-indigo-700">
                  {formatMinutesToHoursMins(preview.workingMinutes)}
                </span>
              </div>
              <div className="flex justify-between text-amber-800">
                <span>Total Overtime (Completed Full Hours):</span>
                <span className="font-black">+{formatMinutesShort(preview.otMinutes)}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active-press transition-all flex items-center gap-2 shadow-md shadow-indigo-600/20 disabled:opacity-50"
            >
              {isSaving ? (
                <span>SAVING...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>SAVE & RECALCULATE</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
