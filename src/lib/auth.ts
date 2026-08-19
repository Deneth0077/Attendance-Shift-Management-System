import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { IEmployee, UserRole } from '@/types';
import { db } from './store';

const JWT_SECRET = process.env.JWT_SECRET || 'attendance-portal-secret-key-2026-secure-jwt';
const COOKIE_NAME = 'attendance_session';

export interface SessionUser {
  id: string;
  employeeNumber: string;
  name: string;
  role: UserRole;
  department: string;
  position: string;
}

export async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, 10);
}

export async function verifyPin(pin: string, hashedPin: string): Promise<boolean> {
  return bcrypt.compare(pin, hashedPin);
}

export function createToken(user: SessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      employeeNumber: user.employeeNumber,
      name: user.name,
      role: user.role,
      department: user.department,
      position: user.position,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export function verifyToken(token: string): SessionUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SessionUser;
    return decoded;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = verifyToken(token);
  if (!session) return null;

  // Verify employee is still active
  const employee = await db.getEmployeeByNumber(session.employeeNumber);
  if (!employee || employee.status === 'DISABLED') {
    return null;
  }

  return {
    id: (employee.id || employee._id || session.id).toString(),
    employeeNumber: employee.employeeNumber,
    name: employee.name,
    role: employee.role,
    department: employee.department,
    position: employee.position,
  };
}

export async function setAuthCookie(user: SessionUser) {
  const token = createToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    path: '/',
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
