'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Contact, Lock, Eye, EyeOff, Sparkles, HelpCircle, UserPlus, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeNumber: employeeNumber.trim(), pin: pin.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid credentials');
      }

      if (data.user.role === 'ADMIN' || data.user.role === 'HR') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminQuickFill = () => {
    setEmployeeNumber('101');
    setPin('admin123');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-sm">
        {/* App Logo / Brand Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-indigo-100/80 border border-indigo-200/60 flex items-center justify-center shadow-md shadow-indigo-100 mb-3 transition-transform hover:scale-105">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>

          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Attendance Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your attendance quickly and easily
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 border border-slate-100">
          <form onSubmit={handleLogin} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200/60 text-xs font-semibold text-rose-700 animate-in fade-in">
                {errorMessage}
              </div>
            )}

            {/* Employee Number Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Employee Number / ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Contact className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Enter employee number (e.g. 1001)"
                  value={employeeNumber}
                  onChange={(e) => setEmployeeNumber(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* PIN Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                PIN
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  placeholder="Enter PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Forgot PIN Link */}
            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={handleAdminQuickFill}
                className="text-[11px] font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Login
              </button>

              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Forgot PIN?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/25 active-press transition-all disabled:opacity-50 mt-2 text-sm tracking-wide"
            >
              {isLoading ? 'SIGNING IN...' : 'LOGIN'}
            </button>
          </form>

          {/* New User Registration Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <Link
              href="/register"
              className="w-full py-2.5 px-4 rounded-2xl bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center gap-2 transition-all active-press"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register New Employee Account</span>
            </Link>
          </div>
        </div>

        {/* Security Footer */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Asia/Colombo Timezone • Authoritative Server Records
        </p>
      </div>

      {/* Forgot PIN Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-100 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Forgot Your PIN?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              For security reasons, employees cannot reset PINs without authorization. Please contact
              your <strong>HR / Admin Department</strong> to issue a PIN reset.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
