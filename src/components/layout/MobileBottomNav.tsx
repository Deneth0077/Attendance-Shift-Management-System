'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, User, ShieldCheck } from 'lucide-react';

interface MobileBottomNavProps {
  userRole?: 'EMPLOYEE' | 'ADMIN' | 'HR';
}

export function MobileBottomNav({ userRole }: MobileBottomNavProps) {
  const pathname = usePathname();

  const isHomeActive = pathname === '/dashboard' || pathname === '/';
  const isAttendanceActive = pathname.startsWith('/attendance');
  const isProfileActive = pathname.startsWith('/profile');
  const isAdminActive = pathname.startsWith('/admin');

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-2 sm:hidden shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* Home */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center transition-all ${
            isHomeActive
              ? 'text-indigo-600 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div
            className={`flex items-center justify-center px-4 py-1 rounded-2xl transition-all ${
              isHomeActive ? 'bg-indigo-600 text-white shadow-sm' : ''
            }`}
          >
            <Home className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight">Home</span>
        </Link>

        {/* Attendance */}
        <Link
          href="/attendance"
          className={`flex flex-col items-center justify-center transition-all ${
            isAttendanceActive
              ? 'text-indigo-600 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div
            className={`flex items-center justify-center px-4 py-1 rounded-2xl transition-all ${
              isAttendanceActive ? 'bg-indigo-600 text-white shadow-sm' : ''
            }`}
          >
            <Calendar className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight">Attendance</span>
        </Link>

        {/* Admin Shortcut (if admin/HR) */}
        {(userRole === 'ADMIN' || userRole === 'HR') && (
          <Link
            href="/admin"
            className={`flex flex-col items-center justify-center transition-all ${
              isAdminActive
                ? 'text-indigo-600 font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-center px-4 py-1 rounded-2xl transition-all ${
                isAdminActive ? 'bg-indigo-600 text-white shadow-sm' : ''
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">Admin</span>
          </Link>
        )}

        {/* Profile */}
        <Link
          href="/profile"
          className={`flex flex-col items-center justify-center transition-all ${
            isProfileActive
              ? 'text-indigo-600 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div
            className={`flex items-center justify-center px-4 py-1 rounded-2xl transition-all ${
              isProfileActive ? 'bg-indigo-600 text-white shadow-sm' : ''
            }`}
          >
            <User className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight">Profile</span>
        </Link>
      </div>
    </nav>
  );
}
