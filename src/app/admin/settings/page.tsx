'use client';

import React, { useState, useEffect } from 'react';
import { ICompanySettings } from '@/types';
import { Settings, Save, CheckCircle, Clock, ShieldCheck, Building } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<ICompanySettings>({
    dayShiftStart: '07:00',
    dayShiftEnd: '19:00',
    nightShiftStart: '19:00',
    nightShiftEnd: '07:00',
    breakDurationMinutes: 60,
    otApprovalRequired: false,
    otCalculationMethod: 'COMPLETED_FULL_HOURS',
    timezone: 'Asia/Colombo',
    companyName: 'Attendance Portal Enterprise',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch(console.error);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Company Attendance Rules & Settings
        </h1>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">
          Configure shift timings, automatic break deductions, and overtime calculation policies
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {saveSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Settings saved successfully!</span>
          </div>
        )}

        {/* General Company Information */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <Building className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">General Information</h2>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Company Name (For Excel Reports)
            </label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Official Timezone
            </label>
            <input
              type="text"
              disabled
              value={settings.timezone}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-100 text-slate-600"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              All check-in timestamps, shift detection, and OT bounds strictly follow Asia/Colombo (+05:30).
            </p>
          </div>
        </div>

        {/* Shift Boundaries Configuration */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Standard Shift Boundaries</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
              <span className="text-xs font-black text-amber-900 uppercase tracking-wider block">
                ☀ DAY SHIFT
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.dayShiftStart}
                    onChange={(e) => setSettings({ ...settings, dayShiftStart: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={settings.dayShiftEnd}
                    onChange={(e) => setSettings({ ...settings, dayShiftEnd: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-3">
              <span className="text-xs font-black text-indigo-950 uppercase tracking-wider block">
                🌙 NIGHT SHIFT
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.nightShiftStart}
                    onChange={(e) => setSettings({ ...settings, nightShiftStart: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    End Time (Next Day)
                  </label>
                  <input
                    type="time"
                    value={settings.nightShiftEnd}
                    onChange={(e) => setSettings({ ...settings, nightShiftEnd: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Break & Overtime Policy */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Break Deduction & Overtime Policy</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Automatic Break Deduction (Minutes)
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={settings.breakDurationMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    breakDurationMinutes: parseInt(e.target.value, 10) || 0,
                  })
                }
                className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Default: 60 minutes. Automatically subtracted from Elapsed working time.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Overtime Calculation Engine
              </label>
              <select
                value={settings.otCalculationMethod}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    otCalculationMethod: e.target.value as 'COMPLETED_FULL_HOURS' | 'ROUND_NEAREST',
                  })
                }
                className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              >
                <option value="COMPLETED_FULL_HOURS">
                  Strict Completed Full Hours Only (Floor Rule)
                </option>
              </select>
              <p className="text-[10px] text-slate-400 mt-1">
                Partial hours (e.g. 30m) do not count as OT. 1h 30m counts as 1h OT.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs active-press transition-all flex items-center gap-2 shadow-md shadow-indigo-600/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'SAVING SETTINGS...' : 'SAVE COMPANY SETTINGS'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
