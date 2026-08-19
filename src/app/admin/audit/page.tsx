'use client';

import React, { useState, useEffect } from 'react';
import { IAuditLog } from '@/types';
import { formatToColombo12h, formatCardDate } from '@/lib/timezone';
import { ShieldCheck, Search, Activity, History, Filter } from 'lucide-react';

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<IAuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/audit-logs')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setLogs(data.logs);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    if (search) {
      const q = search.toLowerCase();
      const match =
        log.description.toLowerCase().includes(q) ||
        (log.userName && log.userName.toLowerCase().includes(q)) ||
        (log.employeeNumber && log.employeeNumber.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    return true;
  });

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'CHECK_IN':
      case 'CHECK_OUT':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'ATTENDANCE_UPDATED':
      case 'PIN_RESET':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'EXCEL_IMPORTED':
      case 'EXCEL_EXPORTED':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'LOGIN':
      case 'LOGOUT':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-blue-50 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          System Audit Logs
        </h1>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">
          Immutable audit trail of attendance activities, admin corrections, and data exports
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search description, employee, or admin user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
          >
            <option value="ALL">All Actions</option>
            <option value="CHECK_IN">Check In</option>
            <option value="CHECK_OUT">Check Out</option>
            <option value="ATTENDANCE_UPDATED">Attendance Updated</option>
            <option value="EMPLOYEE_CREATED">Employee Created</option>
            <option value="PIN_RESET">PIN Reset</option>
            <option value="EXCEL_IMPORTED">Excel Imported</option>
            <option value="EXCEL_EXPORTED">Excel Exported</option>
            <option value="LOGIN">Login</option>
            <option value="LOGOUT">Logout</option>
          </select>
        </div>
      </div>

      {/* Audit Log Timeline / Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">
            Loading audit logs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm font-bold">
            No audit logs match the filter
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((log) => (
              <div key={log.id || log._id} className="p-4 hover:bg-slate-50/70 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-extrabold border uppercase ${getActionBadgeColor(
                          log.action
                        )}`}
                      >
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {log.userName || 'System'} {log.employeeNumber ? `(#${log.employeeNumber})` : ''}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {log.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-bold text-slate-700">
                      {formatCardDate(log.timestamp)}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {formatToColombo12h(log.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
