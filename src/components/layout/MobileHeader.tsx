'use client';

import React from 'react';
import { ArrowLeft, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface MobileHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  subtitle?: string;
}

export function MobileHeader({
  title,
  showBack = false,
  onBack,
  rightAction,
  subtitle,
}: MobileHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-50/95 backdrop-blur-md px-4 py-3 border-b border-slate-200/50 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={handleBack}
            className="p-1.5 -ml-1.5 rounded-full text-indigo-600 hover:bg-indigo-50 transition-colors active-press"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        )}
        <div>
          {title && (
            <h1 className="text-xl font-bold text-indigo-900 tracking-tight flex items-center gap-1.5">
              {title}
            </h1>
          )}
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {rightAction ? (
          rightAction
        ) : (
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors active-press"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}
