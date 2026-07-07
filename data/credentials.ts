/**
 * Finndesk sample data — Credentials (GSTIN / PAN / TAN portal logins)
 *
 * Per docs/PRD_v2_TRD.md §7.2: each credential (a GSTIN, or an entity's
 * single PAN/TAN) stores its own portal login + independent sync frequency.
 * `identifierValue` matches the corresponding value already on `Entity`
 * (a gstins[].gstin entry, or entity.pan / entity.tan) — Entity keeps the
 * identifier for display, Credential adds the auth/sync layer on top so
 * Settings and the Password Vault can share one read/write surface (§7.3).
 */

import { ENTITIES } from './entities';
import type { Credential } from '@/lib/schemas';

export const CREDENTIALS: Credential[] = ENTITIES.flatMap((entity) => {
  const gstinCreds: Credential[] = entity.gstins.map((g, i) => ({
    id: `cred_${entity.id}_gstin_${i}`,
    entityId: entity.id,
    type: 'GSTIN',
    identifierValue: g.gstin,
    username: `${entity.displayName.toLowerCase().replace(/\s+/g, '.')}.gst`,
    password: '••••••••',
    syncFrequencyDays: g.isPrimary ? 3 : 10,
    status: 'Active',
    lastSyncedAt: '2026-07-05T09:00:00.000Z',
  }));

  const panCred: Credential = {
    id: `cred_${entity.id}_pan`,
    entityId: entity.id,
    type: 'PAN',
    identifierValue: entity.pan,
    username: `${entity.displayName.toLowerCase().replace(/\s+/g, '.')}.it`,
    password: '••••••••',
    syncFrequencyDays: 5,
    status: 'Active',
    lastSyncedAt: '2026-07-04T09:00:00.000Z',
  };

  const tanCred: Credential = {
    id: `cred_${entity.id}_tan`,
    entityId: entity.id,
    type: 'TAN',
    identifierValue: entity.tan,
    username: `${entity.displayName.toLowerCase().replace(/\s+/g, '.')}.tds`,
    password: '••••••••',
    syncFrequencyDays: 5,
    status: 'Active',
    lastSyncedAt: '2026-07-04T09:00:00.000Z',
  };

  return [...gstinCreds, panCred, tanCred];
});

export function credentialsForEntity(entityId: string): Credential[] {
  return CREDENTIALS.filter((c) => c.entityId === entityId);
}
