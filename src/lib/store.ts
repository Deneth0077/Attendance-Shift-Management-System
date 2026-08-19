import { IEmployee, IAttendance, ICompanySettings, IAuditLog } from '@/types';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from './mongodb';
import { EmployeeModel } from '@/models/Employee';
import { AttendanceModel } from '@/models/Attendance';
import { CompanySettingsModel } from '@/models/CompanySettings';
import { AuditLogModel } from '@/models/AuditLog';

// Fallback in-memory state
interface MemoryStore {
  employees: IEmployee[];
  attendances: IAttendance[];
  settings: ICompanySettings;
  auditLogs: IAuditLog[];
  initialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var memoryStore: MemoryStore | undefined;
}

const defaultSettings: ICompanySettings = {
  dayShiftStart: '07:00',
  dayShiftEnd: '19:00',
  nightShiftStart: '19:00',
  nightShiftEnd: '07:00',
  breakDurationMinutes: 60,
  otApprovalRequired: false,
  otCalculationMethod: 'COMPLETED_FULL_HOURS',
  timezone: 'Asia/Colombo',
  companyName: 'Attendance Portal Enterprise',
};

const store: MemoryStore = global.memoryStore || {
  employees: [],
  attendances: [],
  settings: defaultSettings,
  auditLogs: [],
  initialized: false,
};

if (!global.memoryStore) {
  global.memoryStore = store;
}

export async function initSeedData() {
  if (store.initialized && store.employees.length > 0) return;

  const hashedAdminPin = await bcrypt.hash('admin123', 10);

  const initialEmployees: IEmployee[] = [
    {
      id: 'emp-101',
      employeeNumber: '101',
      name: 'HR Admin Manager',
      pin: hashedAdminPin,
      role: 'ADMIN',
      department: 'Human Resources',
      position: 'HR Director',
      status: 'ACTIVE',
      phone: '+94 71 987 6543',
      joinedDate: '2026-01-01',
      createdAt: new Date(),
    },
  ];

  store.employees = initialEmployees;
  store.attendances = [];
  store.auditLogs = [];
  store.initialized = true;
}

// Ensure seeded on first import
initSeedData().catch(console.error);

export const db = {
  async getEmployees(): Promise<IEmployee[]> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const docs = await EmployeeModel.find().lean();
      if (docs.length > 0) return docs as unknown as IEmployee[];
    }
    await initSeedData();
    return store.employees;
  },

  async getEmployeeByNumber(empNo: string): Promise<IEmployee | null> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await EmployeeModel.findOne({ employeeNumber: empNo }).lean();
      if (doc) return doc as unknown as IEmployee;
    }
    await initSeedData();
    const emp = store.employees.find((e) => e.employeeNumber === empNo);
    return emp || null;
  },

  async getEmployeeById(id: string): Promise<IEmployee | null> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await EmployeeModel.findById(id).lean();
      if (doc) return doc as unknown as IEmployee;
    }
    await initSeedData();
    const emp = store.employees.find((e) => e.id === id || e._id === id);
    return emp || null;
  },

  async createEmployee(emp: Partial<IEmployee>): Promise<IEmployee> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const created = await EmployeeModel.create(emp);
      return created.toObject() as unknown as IEmployee;
    }
    const newEmp: IEmployee = {
      id: `emp-${Date.now()}`,
      employeeNumber: emp.employeeNumber!,
      name: emp.name!,
      pin: emp.pin!,
      role: emp.role || 'EMPLOYEE',
      department: emp.department || 'General',
      position: emp.position || 'Staff',
      status: emp.status || 'ACTIVE',
      phone: emp.phone,
      joinedDate: emp.joinedDate || new Date().toISOString().split('T')[0],
      createdAt: new Date(),
    };
    store.employees.push(newEmp);
    return newEmp;
  },

  async updateEmployee(id: string, updates: Partial<IEmployee>): Promise<IEmployee | null> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const updated = await EmployeeModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      if (updated) return updated as unknown as IEmployee;
    }
    const idx = store.employees.findIndex((e) => e.id === id || e._id === id || e.employeeNumber === id);
    if (idx >= 0) {
      store.employees[idx] = { ...store.employees[idx], ...updates, updatedAt: new Date() };
      return store.employees[idx];
    }
    return null;
  },

  async getAttendances(filter?: {
    employeeNumber?: string;
    employeeId?: string;
    month?: string; // "YYYY-MM"
    attendanceDate?: string;
    status?: string;
  }): Promise<IAttendance[]> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const query: Record<string, unknown> = {};
      if (filter?.employeeNumber) query.employeeNumber = filter.employeeNumber;
      if (filter?.employeeId) query.employeeId = filter.employeeId;
      if (filter?.attendanceDate) query.attendanceDate = filter.attendanceDate;
      if (filter?.month) {
        query.attendanceDate = { $regex: `^${filter.month}` };
      }
      if (filter?.status) query.status = filter.status;
      const docs = await AttendanceModel.find(query).sort({ attendanceDate: -1, createdAt: -1 }).lean();
      if (docs.length > 0) return docs as unknown as IAttendance[];
    }

    await initSeedData();
    let result = [...store.attendances];
    if (filter?.employeeNumber) {
      result = result.filter((a) => a.employeeNumber === filter.employeeNumber);
    }
    if (filter?.employeeId) {
      result = result.filter((a) => a.employeeId === filter.employeeId);
    }
    if (filter?.attendanceDate) {
      result = result.filter((a) => a.attendanceDate === filter.attendanceDate);
    }
    if (filter?.month) {
      result = result.filter((a) => a.attendanceDate.startsWith(filter.month!));
    }
    if (filter?.status) {
      result = result.filter((a) => a.status === filter.status);
    }

    return result.sort((a, b) => b.attendanceDate.localeCompare(a.attendanceDate));
  },

  async getActiveAttendance(employeeNumber: string): Promise<IAttendance | null> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await AttendanceModel.findOne({
        employeeNumber,
        status: 'CHECKED_IN',
      }).sort({ createdAt: -1 }).lean();
      if (doc) return doc as unknown as IAttendance;
    }
    await initSeedData();
    const active = store.attendances.find(
      (a) => a.employeeNumber === employeeNumber && a.status === 'CHECKED_IN'
    );
    return active || null;
  },

  async createAttendance(data: Partial<IAttendance>): Promise<IAttendance> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await AttendanceModel.create(data);
      return doc.toObject() as unknown as IAttendance;
    }
    const newAtt: IAttendance = {
      id: `att-${Date.now()}`,
      employeeId: data.employeeId!,
      employeeNumber: data.employeeNumber!,
      employeeName: data.employeeName!,
      attendanceDate: data.attendanceDate!,
      shift: data.shift!,
      checkIn: data.checkIn!,
      checkOut: data.checkOut,
      elapsedMinutes: data.elapsedMinutes || 0,
      breakMinutes: data.breakMinutes !== undefined ? data.breakMinutes : 60,
      workingMinutes: data.workingMinutes || 0,
      normalWorkingMinutes: data.normalWorkingMinutes || 0,
      earlyOtMinutes: data.earlyOtMinutes || 0,
      lateOtMinutes: data.lateOtMinutes || 0,
      otMinutes: data.otMinutes || 0,
      status: data.status || 'CHECKED_IN',
      attendanceType: data.attendanceType || 'REGULAR',
      notes: data.notes,
      createdAt: new Date(),
    };
    store.attendances.unshift(newAtt);
    return newAtt;
  },

  async updateAttendance(id: string, updates: Partial<IAttendance>): Promise<IAttendance | null> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const updated = await AttendanceModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      if (updated) return updated as unknown as IAttendance;
    }
    const idx = store.attendances.findIndex((a) => a.id === id || a._id === id);
    if (idx >= 0) {
      store.attendances[idx] = { ...store.attendances[idx], ...updates, updatedAt: new Date() };
      return store.attendances[idx];
    }
    return null;
  },

  async getSettings(): Promise<ICompanySettings> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await CompanySettingsModel.findOne().lean();
      if (doc) return doc as unknown as ICompanySettings;
    }
    return store.settings;
  },

  async updateSettings(updates: Partial<ICompanySettings>): Promise<ICompanySettings> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const updated = await CompanySettingsModel.findOneAndUpdate({}, updates, {
        new: true,
        upsert: true,
      }).lean();
      return updated as unknown as ICompanySettings;
    }
    store.settings = { ...store.settings, ...updates };
    return store.settings;
  },

  async addAuditLog(log: Omit<IAuditLog, 'id' | '_id' | 'timestamp'>): Promise<IAuditLog> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const doc = await AuditLogModel.create(log);
      return doc.toObject() as unknown as IAuditLog;
    }
    const newLog: IAuditLog = {
      id: `log-${Date.now()}`,
      ...log,
      timestamp: new Date(),
    };
    store.auditLogs.unshift(newLog);
    return newLog;
  },

  async getAuditLogs(limit = 100): Promise<IAuditLog[]> {
    const { isConnected, isFallback } = await connectToDatabase();
    if (isConnected && !isFallback) {
      const docs = await AuditLogModel.find().sort({ timestamp: -1 }).limit(limit).lean();
      if (docs.length > 0) return docs as unknown as IAuditLog[];
    }
    return store.auditLogs.slice(0, limit);
  },
};
