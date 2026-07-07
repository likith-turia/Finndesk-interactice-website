/**
 * Permission gating per docs/PRD_v2_TRD.md §4 — UI-only (no real backend/auth).
 * Admin sees everything. Member is gated off Settings, User Management,
 * Cap Table, ESOP, and Vault by default; the capTableEsopAccess flag opens
 * Cap Table + ESOP specifically. Vault stays Admin-only regardless of the
 * flag, since it holds live portal credentials.
 */

import { CURRENT_USER_ID, USERS } from '@/data/users';
import type { User } from '@/lib/schemas';

export type GatedModule = 'settings' | 'userManagement' | 'capTable' | 'esop' | 'vault';

export function getCurrentUser(): User {
  const user = USERS.find((u) => u.id === CURRENT_USER_ID);
  if (!user) throw new Error(`CURRENT_USER_ID ${CURRENT_USER_ID} not found in USERS`);
  return user;
}

export function canAccessModule(user: User, module: GatedModule): boolean {
  if (module === 'vault') return user.permissionRole === 'Admin';
  if (module === 'settings' || module === 'userManagement') return user.permissionRole === 'Admin';
  return user.permissionRole === 'Admin' || user.capTableEsopAccess;
}
