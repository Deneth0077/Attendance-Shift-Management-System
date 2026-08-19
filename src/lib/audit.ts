import { IAuditLog } from '@/types';
import { db } from './store';
import { getCurrentUser } from './auth';

export async function logAudit(
  action: IAuditLog['action'],
  description: string,
  metadata?: Record<string, unknown>,
  customUser?: { id: string; employeeNumber?: string; name?: string }
) {
  try {
    const user = customUser || (await getCurrentUser());
    await db.addAuditLog({
      userId: user?.id || 'system',
      employeeNumber: user?.employeeNumber || 'system',
      userName: user?.name || (user ? 'User' : 'System'),
      action,
      description,
      metadata,
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
