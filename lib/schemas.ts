import { z } from 'zod';

// ── Sync frequency ───────────────────────────────────────────────────────────
export const SyncFrequencyDaysSchema = z.union([
  z.literal(1), z.literal(3), z.literal(5),
  z.literal(10), z.literal(15), z.literal(20),
]);
export type SyncFrequencyDays = z.infer<typeof SyncFrequencyDaysSchema>;

// ── Credential ───────────────────────────────────────────────────────────────
export const CredentialTypeSchema = z.enum(['GSTIN', 'PAN', 'TAN']);
export type CredentialType = z.infer<typeof CredentialTypeSchema>;

export const CredentialSchema = z.object({
  id: z.string(),
  entityId: z.string(),
  type: CredentialTypeSchema,
  identifierValue: z.string(),
  username: z.string(),
  password: z.string(),
  syncFrequencyDays: SyncFrequencyDaysSchema,
  status: z.enum(['Active', 'Inactive']),
  lastSyncedAt: z.string(), // ISO 8601
});
export type Credential = z.infer<typeof CredentialSchema>;

// ── Entity ───────────────────────────────────────────────────────────────────
export const GstinEntrySchema = z.object({
  gstin: z.string(),
  state: z.string(),
  stateCode: z.string(),
  isPrimary: z.boolean(),
});

export const EntitySchema = z.object({
  id: z.string(),
  legalName: z.string(),
  displayName: z.string(),
  cin: z.string(),
  pan: z.string(),
  tan: z.string(),
  gstins: z.array(GstinEntrySchema),
  incorporationDate: z.string(), // ISO 8601
  fiscalYearEnd: z.literal('March'),
  entityType: z.enum(['Private Limited', 'LLP', 'Public Limited']),
  addressCity: z.string(),
  logoInitials: z.string(),
  status: z.enum(['Active', 'Inactive']),
});
export type Entity = z.infer<typeof EntitySchema>;

// ── User ─────────────────────────────────────────────────────────────────────
export const UserJobRoleSchema = z.enum([
  'Founder', 'CFO', 'Finance Controller', 'Accountant', 'Company Secretary',
]);
export const PermissionRoleSchema = z.enum(['Admin', 'Member']);

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  shortName: z.string(),
  email: z.string().email(),
  role: UserJobRoleSchema,
  permissionRole: PermissionRoleSchema,
  capTableEsopAccess: z.boolean(),
  avatarInitials: z.string(),
  avatarColor: z.string(), // CSS color — data value, not a style rule
});
export type User = z.infer<typeof UserSchema>;
