'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { DownloadExcelModal } from '@/components/attendance/DownloadExcelModal';
import { IEmployee } from '@/types';
import {
  KeyRound,
  LogOut,
  Building,
  Briefcase,
  ShieldCheck,
  Phone,
  FileSpreadsheet,
  Calendar,
  X,
  Lock,
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<IEmployee | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Change PIN modal state
  const [showChangePin, setShowChangePin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');
  const [isChangingPin, setIsChangingPin] = useState(false);

  // Download Excel modal state
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setPinSuccess('');

    if (newPin !== confirmPin) {
      setPinError('New PIN and Confirm PIN do not match');
      return;
    }

    if (newPin.length < 4) {
      setPinError('PIN must be at least 4 digits');
      return;
    }

    try {
      setIsChangingPin(true);
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPin, newPin }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update PIN');
      }

      setPinSuccess('PIN changed successfully!');
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setTimeout(() => setShowChangePin(false), 1500);
    } catch (err: unknown) {
      setPinError((err as Error).message || 'Failed to change PIN');
    } finally {
      setIsChangingPin(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Loading Profile...</p>
      </div>
    );
  }

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'HR';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 bottom-nav-safe">
      <MobileHeader title="Employee Profile" showBack={false} />

      <main className="max-w-md mx-auto px-5 py-4 space-y-4">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm text-center relative overflow-hidden">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white font-black text-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-indigo-600/20">
            {user?.name
              ?.split(' ')
              .map((n) => n[0])
              .join('')
              .substring(0, 2)
              .toUpperCase() || 'KD'}
          </div>

          <h1 className="text-xl font-black text-slate-900 tracking-tight">{user?.name}</h1>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mt-1">
            <span>Employee ID: {user?.employeeNumber}</span>
          </div>

          {isAdmin && (
            <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-extrabold border border-emerald-200">
              <ShieldCheck className="w-3 h-3" /> {user?.role}
            </span>
          )}
        </div>

        {/* Details List */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Employment Details
          </span>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div className="flex items-center gap-2.5 text-slate-500 text-xs">
              <Building className="w-4 h-4 text-slate-400" />
              <span>Department</span>
            </div>
            <span className="text-xs font-bold text-slate-800">{user?.department || 'IT'}</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div className="flex items-center gap-2.5 text-slate-500 text-xs">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>Position</span>
            </div>
            <span className="text-xs font-bold text-slate-800">
              {user?.position || 'Software Engineer'}
            </span>
          </div>

          {user?.phone && (
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <div className="flex items-center gap-2.5 text-slate-500 text-xs">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>Contact</span>
              </div>
              <span className="text-xs font-bold text-slate-800">{user?.phone}</span>
            </div>
          )}

          {user?.joinedDate && (
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2.5 text-slate-500 text-xs">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Joined</span>
              </div>
              <span className="text-xs font-bold text-slate-800">{user?.joinedDate}</span>
            </div>
          )}
        </div>

        {/* Actions List */}
        <div className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-sm space-y-2">
          {/* Change PIN button */}
          <button
            type="button"
            onClick={() => setShowChangePin(true)}
            className="w-full p-3.5 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-slate-800 transition-colors active-press"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold">Change PIN</span>
            </div>
            <span className="text-slate-400 text-xs">••••</span>
          </button>

          {/* Download Excel button */}
          <button
            type="button"
            onClick={() => setShowDownloadModal(true)}
            className="w-full p-3.5 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-slate-800 transition-colors active-press"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold">Download Attendance Excel</span>
            </div>
            <span className="text-slate-400 text-xs">Reports</span>
          </button>

          {/* Admin Switcher (If Admin) */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => router.push('/admin')}
              className="w-full p-3.5 rounded-2xl bg-indigo-50/60 hover:bg-indigo-100/60 flex items-center justify-between text-indigo-900 transition-colors active-press"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">Go to Admin Dashboard</span>
              </div>
              <span className="text-indigo-600 text-xs font-bold">Manage →</span>
            </button>
          )}

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full p-3.5 rounded-2xl hover:bg-rose-50 flex items-center justify-between text-rose-600 transition-colors active-press"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold">Logout</span>
            </div>
            <span className="text-rose-400 text-xs">End Session</span>
          </button>
        </div>
      </main>

      {/* Change PIN Modal */}
      {showChangePin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Change PIN</h3>
              </div>
              <button
                onClick={() => setShowChangePin(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangePin} className="space-y-3">
              {pinError && (
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                  {pinError}
                </div>
              )}
              {pinSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold">
                  {pinSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Current PIN
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter current PIN"
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  New PIN
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter new 4+ digit PIN"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Confirm New PIN
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new PIN"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isChangingPin}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active-press transition-all disabled:opacity-50"
                >
                  {isChangingPin ? 'UPDATING...' : 'UPDATE PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Download Excel Modal */}
      <DownloadExcelModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        employeeNumber={user?.employeeNumber}
      />

      <MobileBottomNav userRole={user?.role} />
    </div>
  );
}
