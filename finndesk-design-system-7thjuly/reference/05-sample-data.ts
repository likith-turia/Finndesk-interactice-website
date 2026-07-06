/**
 * Finndesk Sample Data
 * --------------------
 * All data for the frontend-only prototype. No backend, no DB.
 * Import from '@/data/*' throughout the app.
 *
 * IMPORTANT for Claude Code:
 * - Split this into individual files under data/ in the actual app
 *   (data/entities.ts, data/filings.ts, etc.)
 * - Use realistic Indian formats — GSTINs, PANs, TANs, ₹ amounts
 * - Current date reference: 6 July 2026 (adjust "today" logic accordingly)
 * - Keep this file as a REFERENCE. Do not import directly from it.
 */

// ============================================================
// ENTITIES
// ============================================================

export type Entity = {
  id: string;
  legalName: string;
  displayName: string;
  cin: string;
  pan: string;
  tan: string;
  gstins: Array<{
    gstin: string;
    state: string;
    stateCode: string;
    isPrimary: boolean;
  }>;
  incorporationDate: string; // ISO
  fiscalYearEnd: 'March';
  entityType: 'Private Limited' | 'LLP' | 'Public Limited';
  addressCity: string;
  logoInitials: string;
};

export const ENTITIES: Entity[] = [
  {
    id: 'ent_ashira',
    legalName: 'Ashira Foods Private Limited',
    displayName: 'Ashira Foods',
    cin: 'U15100MH2021PTC361294',
    pan: 'AAPFU0939F',
    tan: 'MUMA24681B',
    gstins: [
      { gstin: '27AAPFU0939F1ZV', state: 'Maharashtra', stateCode: '27', isPrimary: true },
      { gstin: '29AAPFU0939F1ZR', state: 'Karnataka', stateCode: '29', isPrimary: false },
    ],
    incorporationDate: '2021-04-18',
    fiscalYearEnd: 'March',
    entityType: 'Private Limited',
    addressCity: 'Mumbai',
    logoInitials: 'AF',
  },
  {
    id: 'ent_northline',
    legalName: 'Northline Freight Private Limited',
    displayName: 'Northline Freight',
    cin: 'U60210DL2022PTC402887',
    pan: 'AABCU9603R',
    tan: 'DELN37421F',
    gstins: [
      { gstin: '07AABCU9603R1ZV', state: 'Delhi', stateCode: '07', isPrimary: true },
    ],
    incorporationDate: '2022-08-03',
    fiscalYearEnd: 'March',
    entityType: 'Private Limited',
    addressCity: 'New Delhi',
    logoInitials: 'NF',
  },
  {
    id: 'ent_kanjivaram',
    legalName: 'Kanjivaram Textiles LLP',
    displayName: 'Kanjivaram Textiles',
    cin: 'AAF-4821',
    pan: 'AAKCS7666H',
    tan: 'BLRK58936D',
    gstins: [
      { gstin: '29AAKCS7666H1Z2', state: 'Karnataka', stateCode: '29', isPrimary: true },
    ],
    incorporationDate: '2020-11-24',
    fiscalYearEnd: 'March',
    entityType: 'LLP',
    addressCity: 'Bengaluru',
    logoInitials: 'KT',
  },
];

// ============================================================
// USERS (team members)
// ============================================================

export type User = {
  id: string;
  name: string;
  shortName: string; // for user chip
  email: string;
  role: 'Founder' | 'CFO' | 'Finance Controller' | 'Accountant' | 'Company Secretary';
  avatarInitials: string;
  avatarColor: string; // one of a rotation of muted colors
};

export const CURRENT_USER_ID = 'usr_turia';

export const USERS: User[] = [
  {
    id: 'usr_turia',
    name: 'Turia Kapoor',
    shortName: 'Turia',
    email: 'turia@ashirafoods.in',
    role: 'Founder',
    avatarInitials: 'TK',
    avatarColor: '#3B4A8C',
  },
  {
    id: 'usr_rohan',
    name: 'Rohan Mehta',
    shortName: 'Rohan',
    email: 'rohan.mehta@ashirafoods.in',
    role: 'CFO',
    avatarInitials: 'RM',
    avatarColor: '#7A4E4E',
  },
  {
    id: 'usr_sneha',
    name: 'Sneha Iyer',
    shortName: 'Sneha',
    email: 'sneha.iyer@ashirafoods.in',
    role: 'Finance Controller',
    avatarInitials: 'SI',
    avatarColor: '#5A6F3E',
  },
  {
    id: 'usr_aditya',
    name: 'Aditya Rao',
    shortName: 'Aditya',
    email: 'aditya@rao-cs.com',
    role: 'Company Secretary',
    avatarInitials: 'AR',
    avatarColor: '#7A4E9E',
  },
];

// ============================================================
// FILINGS
// ============================================================
// Current date reference: 2026-07-06
// Filings span statuses: overdue, due-soon (<=7d), upcoming (>7d), filed.

export type FilingType =
  | 'GSTR-1'
  | 'GSTR-3B'
  | 'GSTR-9'
  | 'TDS 26Q'
  | 'TDS 24Q'
  | 'Income Tax Return'
  | 'MCA AOC-4'
  | 'MCA MGT-7'
  | 'PF ECR'
  | 'ESI Return'
  | 'PT Return';

export type Filing = {
  id: string;
  type: FilingType;
  description: string;
  entityId: string;
  gstin?: string; // present for GST-family filings
  period: string; // e.g., "May 2026", "Q4 FY25-26", "FY 2025-26"
  dueDate: string; // ISO
  status: 'overdue' | 'due-soon' | 'upcoming' | 'filed';
  filedDate?: string; // ISO, only when filed
  assignedTo?: string; // user id
  taxLiability?: number; // in paise, for GST filings
  itcClaimed?: number; // in paise
};

export const FILINGS: Filing[] = [
  // ─── Overdue ───
  {
    id: 'fil_001',
    type: 'GSTR-3B',
    description: 'Monthly summary return',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    period: 'May 2026',
    dueDate: '2026-06-20',
    status: 'overdue',
    assignedTo: 'usr_sneha',
    taxLiability: 42840000, // ₹4,28,400
  },
  {
    id: 'fil_002',
    type: 'TDS 26Q',
    description: 'TDS on non-salary payments',
    entityId: 'ent_northline',
    period: 'Q4 FY25-26',
    dueDate: '2026-05-31',
    status: 'overdue',
    assignedTo: 'usr_rohan',
    taxLiability: 18900000,
  },
  // ─── Due soon (within 7 days of 6 Jul 2026) ───
  {
    id: 'fil_003',
    type: 'GSTR-1',
    description: 'Outward supplies statement',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    period: 'Jun 2026',
    dueDate: '2026-07-11',
    status: 'due-soon',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_004',
    type: 'GSTR-1',
    description: 'Outward supplies statement',
    entityId: 'ent_northline',
    gstin: '07AABCU9603R1ZV',
    period: 'Jun 2026',
    dueDate: '2026-07-11',
    status: 'due-soon',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_005',
    type: 'GSTR-1',
    description: 'Outward supplies statement',
    entityId: 'ent_kanjivaram',
    gstin: '29AAKCS7666H1Z2',
    period: 'Jun 2026',
    dueDate: '2026-07-11',
    status: 'due-soon',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_006',
    type: 'PF ECR',
    description: 'Provident Fund monthly ECR',
    entityId: 'ent_ashira',
    period: 'Jun 2026',
    dueDate: '2026-07-15',
    status: 'due-soon',
    assignedTo: 'usr_sneha',
  },
  // ─── Upcoming (later than 7 days) ───
  {
    id: 'fil_007',
    type: 'GSTR-3B',
    description: 'Monthly summary return',
    entityId: 'ent_kanjivaram',
    gstin: '29AAKCS7666H1Z2',
    period: 'Jun 2026',
    dueDate: '2026-07-20',
    status: 'upcoming',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_008',
    type: 'GSTR-3B',
    description: 'Monthly summary return',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    period: 'Jun 2026',
    dueDate: '2026-07-20',
    status: 'upcoming',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_009',
    type: 'TDS 26Q',
    description: 'TDS on non-salary payments',
    entityId: 'ent_ashira',
    period: 'Q1 FY26-27',
    dueDate: '2026-07-31',
    status: 'upcoming',
    assignedTo: 'usr_rohan',
  },
  {
    id: 'fil_010',
    type: 'MCA AOC-4',
    description: 'Annual financial statements',
    entityId: 'ent_ashira',
    period: 'FY 2025-26',
    dueDate: '2026-10-30',
    status: 'upcoming',
    assignedTo: 'usr_aditya',
  },
  {
    id: 'fil_011',
    type: 'MCA MGT-7',
    description: 'Annual return',
    entityId: 'ent_ashira',
    period: 'FY 2025-26',
    dueDate: '2026-11-29',
    status: 'upcoming',
    assignedTo: 'usr_aditya',
  },
  // ─── Filed ───
  {
    id: 'fil_012',
    type: 'GSTR-1',
    description: 'Outward supplies statement',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    period: 'May 2026',
    dueDate: '2026-06-11',
    status: 'filed',
    filedDate: '2026-06-10',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_013',
    type: 'GSTR-1',
    description: 'Outward supplies statement',
    entityId: 'ent_northline',
    gstin: '07AABCU9603R1ZV',
    period: 'May 2026',
    dueDate: '2026-06-11',
    status: 'filed',
    filedDate: '2026-06-11',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_014',
    type: 'GSTR-3B',
    description: 'Monthly summary return',
    entityId: 'ent_northline',
    gstin: '07AABCU9603R1ZV',
    period: 'May 2026',
    dueDate: '2026-06-20',
    status: 'filed',
    filedDate: '2026-06-19',
    assignedTo: 'usr_sneha',
    taxLiability: 24630000,
  },
  {
    id: 'fil_015',
    type: 'GSTR-3B',
    description: 'Monthly summary return',
    entityId: 'ent_kanjivaram',
    gstin: '29AAKCS7666H1Z2',
    period: 'May 2026',
    dueDate: '2026-06-20',
    status: 'filed',
    filedDate: '2026-06-18',
    assignedTo: 'usr_sneha',
    taxLiability: 12470000,
  },
  {
    id: 'fil_016',
    type: 'PF ECR',
    description: 'Provident Fund monthly ECR',
    entityId: 'ent_ashira',
    period: 'May 2026',
    dueDate: '2026-06-15',
    status: 'filed',
    filedDate: '2026-06-14',
    assignedTo: 'usr_sneha',
  },
  {
    id: 'fil_017',
    type: 'TDS 24Q',
    description: 'TDS on salary payments',
    entityId: 'ent_ashira',
    period: 'Q4 FY25-26',
    dueDate: '2026-05-31',
    status: 'filed',
    filedDate: '2026-05-28',
    assignedTo: 'usr_rohan',
  },
];

// ============================================================
// NOTICES
// ============================================================

export type Notice = {
  id: string;
  reference: string; // e.g., DRC-01/2026/GJ/1234
  type: 'DRC-01' | 'ITC Mismatch' | 'GST Scrutiny' | 'SCN' | 'ITR Discrepancy';
  entityId: string;
  gstin?: string;
  issuedDate: string;
  responseDeadline: string;
  amountInvolved?: number;
  status: 'open' | 'responded' | 'closed';
  subject: string;
};

export const NOTICES: Notice[] = [
  {
    id: 'ntc_001',
    reference: 'DRC-01/2026/MH/8241',
    type: 'DRC-01',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    issuedDate: '2026-06-14',
    responseDeadline: '2026-07-14',
    amountInvolved: 187500000, // ₹18,75,000
    status: 'open',
    subject: 'Reversal of Input Tax Credit under Rule 42/43',
  },
  {
    id: 'ntc_002',
    reference: 'GSTIN-27AAPFU0939F1ZV/2A-3B/2026-04',
    type: 'ITC Mismatch',
    entityId: 'ent_ashira',
    gstin: '27AAPFU0939F1ZV',
    issuedDate: '2026-05-22',
    responseDeadline: '2026-07-20',
    amountInvolved: 42400000,
    status: 'open',
    subject: 'GSTR-2A vs GSTR-3B mismatch for April 2026',
  },
  {
    id: 'ntc_003',
    reference: 'ASMT-10/2026/DL/1128',
    type: 'GST Scrutiny',
    entityId: 'ent_northline',
    gstin: '07AABCU9603R1ZV',
    issuedDate: '2026-04-08',
    responseDeadline: '2026-05-08',
    amountInvolved: 65000000,
    status: 'responded',
    subject: 'Scrutiny notice for FY 2024-25',
  },
];

// ============================================================
// TASKS
// ============================================================

export type Task = {
  id: string;
  title: string;
  description?: string;
  entityId?: string;
  assignedTo: string;
  createdBy: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'done';
  linkedFilingId?: string;
  linkedNoticeId?: string;
};

export const TASKS: Task[] = [
  {
    id: 'tsk_001',
    title: 'Collect May sales invoices from Shopify',
    entityId: 'ent_ashira',
    assignedTo: 'usr_sneha',
    createdBy: 'usr_turia',
    dueDate: '2026-07-08',
    priority: 'high',
    status: 'in-progress',
    linkedFilingId: 'fil_001',
  },
  {
    id: 'tsk_002',
    title: 'Reconcile GSTR-2B for June with purchase register',
    entityId: 'ent_ashira',
    assignedTo: 'usr_sneha',
    createdBy: 'usr_rohan',
    dueDate: '2026-07-09',
    priority: 'high',
    status: 'todo',
    linkedFilingId: 'fil_003',
  },
  {
    id: 'tsk_003',
    title: 'Draft response to DRC-01 notice',
    entityId: 'ent_ashira',
    assignedTo: 'usr_aditya',
    createdBy: 'usr_turia',
    dueDate: '2026-07-12',
    priority: 'high',
    status: 'todo',
    linkedNoticeId: 'ntc_001',
  },
  {
    id: 'tsk_004',
    title: 'Update employee master for PF ECR',
    entityId: 'ent_ashira',
    assignedTo: 'usr_sneha',
    createdBy: 'usr_rohan',
    dueDate: '2026-07-13',
    priority: 'medium',
    status: 'todo',
  },
  {
    id: 'tsk_005',
    title: 'Renew DSC for Rohan Mehta',
    entityId: 'ent_ashira',
    assignedTo: 'usr_aditya',
    createdBy: 'usr_turia',
    dueDate: '2026-08-15',
    priority: 'medium',
    status: 'todo',
  },
  {
    id: 'tsk_006',
    title: 'Finalize board resolution for FY26 ESOP grant',
    entityId: 'ent_ashira',
    assignedTo: 'usr_aditya',
    createdBy: 'usr_turia',
    dueDate: '2026-07-25',
    priority: 'medium',
    status: 'in-progress',
  },
];

// ============================================================
// CAP TABLE — Ashira Foods
// ============================================================

export type ShareClass = {
  id: string;
  name: string; // "Equity", "Preference Series A"
  parValue: number; // in paise
  votingRights: boolean;
  liquidationPreference?: number; // 1x, 2x
  color: string; // for visualization
};

export const SHARE_CLASSES: ShareClass[] = [
  {
    id: 'sc_equity',
    name: 'Equity Shares',
    parValue: 1000, // ₹10
    votingRights: true,
    color: '#2540DE',
  },
  {
    id: 'sc_pref_a',
    name: 'Preference Series A',
    parValue: 1000,
    votingRights: true,
    liquidationPreference: 1,
    color: '#7A4E9E',
  },
];

export type Shareholder = {
  id: string;
  name: string;
  type: 'Founder' | 'Employee' | 'Investor' | 'ESOP Pool' | 'Advisor';
  shares: Array<{
    classId: string;
    quantity: number;
  }>;
  investmentAmount?: number; // in paise
  entryDate: string;
  contactEmail?: string;
};

export const SHAREHOLDERS: Shareholder[] = [
  {
    id: 'sh_001',
    name: 'Turia Kapoor',
    type: 'Founder',
    shares: [{ classId: 'sc_equity', quantity: 3400000 }],
    entryDate: '2021-04-18',
    contactEmail: 'turia@ashirafoods.in',
  },
  {
    id: 'sh_002',
    name: 'Rohan Mehta',
    type: 'Founder',
    shares: [{ classId: 'sc_equity', quantity: 2600000 }],
    entryDate: '2021-04-18',
    contactEmail: 'rohan.mehta@ashirafoods.in',
  },
  {
    id: 'sh_003',
    name: 'Peak XV Partners',
    type: 'Investor',
    shares: [{ classId: 'sc_pref_a', quantity: 1200000 }],
    investmentAmount: 6000000000, // ₹6 Cr
    entryDate: '2023-11-04',
    contactEmail: 'notices@peakxv.com',
  },
  {
    id: 'sh_004',
    name: 'Blume Ventures',
    type: 'Investor',
    shares: [{ classId: 'sc_pref_a', quantity: 800000 }],
    investmentAmount: 4000000000, // ₹4 Cr
    entryDate: '2023-11-04',
    contactEmail: 'notices@blume.vc',
  },
  {
    id: 'sh_005',
    name: 'ESOP Pool',
    type: 'ESOP Pool',
    shares: [{ classId: 'sc_equity', quantity: 1000000 }],
    entryDate: '2023-11-04',
  },
  {
    id: 'sh_006',
    name: 'Sneha Iyer',
    type: 'Employee',
    shares: [{ classId: 'sc_equity', quantity: 45000 }],
    entryDate: '2024-03-15',
    contactEmail: 'sneha.iyer@ashirafoods.in',
  },
  {
    id: 'sh_007',
    name: 'Vikram Anand',
    type: 'Advisor',
    shares: [{ classId: 'sc_equity', quantity: 25000 }],
    entryDate: '2022-08-01',
  },
];

export type Transfer = {
  id: string;
  fromId: string;
  toId: string;
  classId: string;
  quantity: number;
  pricePerShare?: number; // in paise
  transferDate: string;
  reason: 'Sale' | 'Gift' | 'Buyback' | 'Employee Exercise' | 'Initial Issue';
};

export const TRANSFERS: Transfer[] = [
  {
    id: 'tr_001',
    fromId: 'sh_treasury', // synthetic
    toId: 'sh_001',
    classId: 'sc_equity',
    quantity: 3400000,
    transferDate: '2021-04-18',
    reason: 'Initial Issue',
  },
  {
    id: 'tr_002',
    fromId: 'sh_treasury',
    toId: 'sh_002',
    classId: 'sc_equity',
    quantity: 2600000,
    transferDate: '2021-04-18',
    reason: 'Initial Issue',
  },
  {
    id: 'tr_003',
    fromId: 'sh_treasury',
    toId: 'sh_003',
    classId: 'sc_pref_a',
    quantity: 1200000,
    pricePerShare: 50000, // ₹500
    transferDate: '2023-11-04',
    reason: 'Initial Issue',
  },
  {
    id: 'tr_004',
    fromId: 'sh_treasury',
    toId: 'sh_004',
    classId: 'sc_pref_a',
    quantity: 800000,
    pricePerShare: 50000,
    transferDate: '2023-11-04',
    reason: 'Initial Issue',
  },
  {
    id: 'tr_005',
    fromId: 'sh_005',
    toId: 'sh_006',
    classId: 'sc_equity',
    quantity: 45000,
    pricePerShare: 100, // ₹1 (exercise price)
    transferDate: '2024-03-15',
    reason: 'Employee Exercise',
  },
];

// ============================================================
// ESOP
// ============================================================

export type ESOPPlan = {
  id: string;
  name: string;
  totalPoolShares: number;
  grantedShares: number;
  exercisedShares: number;
  approvalDate: string;
  boardResolutionRef: string;
};

export const ESOP_PLANS: ESOPPlan[] = [
  {
    id: 'plan_001',
    name: 'Ashira Foods ESOP 2023',
    totalPoolShares: 1000000,
    grantedShares: 420000,
    exercisedShares: 45000,
    approvalDate: '2023-11-04',
    boardResolutionRef: 'BR-2023-11-04-ESOP',
  },
];

export type ESOPGrant = {
  id: string;
  planId: string;
  granteeName: string;
  granteeEmail: string;
  quantity: number;
  exercisePrice: number; // in paise
  grantDate: string;
  vestingStartDate: string;
  cliffMonths: number;
  totalVestingMonths: number;
  status: 'active' | 'exercised' | 'lapsed' | 'forfeited';
  vestedShares: number; // computed as of today, 6 Jul 2026
  exercisedShares: number;
};

export const ESOP_GRANTS: ESOPGrant[] = [
  {
    id: 'gr_001',
    planId: 'plan_001',
    granteeName: 'Sneha Iyer',
    granteeEmail: 'sneha.iyer@ashirafoods.in',
    quantity: 120000,
    exercisePrice: 100,
    grantDate: '2024-01-15',
    vestingStartDate: '2024-01-15',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'active',
    vestedShares: 75000, // ~30 months / 48 as of Jul 2026
    exercisedShares: 45000,
  },
  {
    id: 'gr_002',
    planId: 'plan_001',
    granteeName: 'Arjun Sharma',
    granteeEmail: 'arjun@ashirafoods.in',
    quantity: 80000,
    exercisePrice: 100,
    grantDate: '2024-06-01',
    vestingStartDate: '2024-06-01',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'active',
    vestedShares: 41667, // ~25 months / 48
    exercisedShares: 0,
  },
  {
    id: 'gr_003',
    planId: 'plan_001',
    granteeName: 'Priya Nair',
    granteeEmail: 'priya@ashirafoods.in',
    quantity: 60000,
    exercisePrice: 200,
    grantDate: '2024-11-20',
    vestingStartDate: '2024-11-20',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'active',
    vestedShares: 25000, // ~20 months / 48
    exercisedShares: 0,
  },
  {
    id: 'gr_004',
    planId: 'plan_001',
    granteeName: 'Karan Bhatia',
    granteeEmail: 'karan@ashirafoods.in',
    quantity: 40000,
    exercisePrice: 200,
    grantDate: '2025-03-10',
    vestingStartDate: '2025-03-10',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'active',
    vestedShares: 13333, // ~16 months / 48
    exercisedShares: 0,
  },
  {
    id: 'gr_005',
    planId: 'plan_001',
    granteeName: 'Vishnu Menon',
    granteeEmail: 'vishnu@former.com',
    quantity: 30000,
    exercisePrice: 100,
    grantDate: '2024-02-01',
    vestingStartDate: '2024-02-01',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'forfeited',
    vestedShares: 15000,
    exercisedShares: 0,
  },
  {
    id: 'gr_006',
    planId: 'plan_001',
    granteeName: 'Mira Kapoor',
    granteeEmail: 'mira@ashirafoods.in',
    quantity: 90000,
    exercisePrice: 250,
    grantDate: '2025-08-01',
    vestingStartDate: '2025-08-01',
    cliffMonths: 12,
    totalVestingMonths: 48,
    status: 'active',
    vestedShares: 20625, // ~11 months / 48, past cliff
    exercisedShares: 0,
  },
];

// ============================================================
// DSC (Digital Signature Certificates)
// ============================================================

export type DSC = {
  id: string;
  holderName: string;
  entityId: string;
  class: 'Class 2' | 'Class 3';
  issuer: 'eMudhra' | 'nCode' | 'SafeScrypt' | 'Capricorn';
  serialNumber: string;
  issuedDate: string;
  expiryDate: string;
  status: 'active' | 'expiring-soon' | 'expired';
};

export const DSCS: DSC[] = [
  {
    id: 'dsc_001',
    holderName: 'Turia Kapoor',
    entityId: 'ent_ashira',
    class: 'Class 3',
    issuer: 'eMudhra',
    serialNumber: '00EA48F2CB19D8',
    issuedDate: '2024-08-15',
    expiryDate: '2026-08-15',
    status: 'expiring-soon',
  },
  {
    id: 'dsc_002',
    holderName: 'Rohan Mehta',
    entityId: 'ent_ashira',
    class: 'Class 3',
    issuer: 'eMudhra',
    serialNumber: '00EA48F2CB1A02',
    issuedDate: '2025-01-20',
    expiryDate: '2027-01-20',
    status: 'active',
  },
  {
    id: 'dsc_003',
    holderName: 'Aditya Rao',
    entityId: 'ent_ashira',
    class: 'Class 3',
    issuer: 'nCode',
    serialNumber: '4A28B1F0E9C742',
    issuedDate: '2023-12-04',
    expiryDate: '2025-12-04',
    status: 'expired',
  },
];

// ============================================================
// LICENSES
// ============================================================

export type License = {
  id: string;
  name: string;
  authority: string;
  entityId: string;
  licenseNumber: string;
  issuedDate: string;
  expiryDate: string;
  status: 'active' | 'expiring-soon' | 'expired';
  reminderDaysBefore: number;
};

export const LICENSES: License[] = [
  {
    id: 'lic_001',
    name: 'FSSAI Central License',
    authority: 'FSSAI',
    entityId: 'ent_ashira',
    licenseNumber: '10021055000284',
    issuedDate: '2024-01-15',
    expiryDate: '2027-01-14',
    status: 'active',
    reminderDaysBefore: 60,
  },
  {
    id: 'lic_002',
    name: 'Trade License',
    authority: 'BMC',
    entityId: 'ent_ashira',
    licenseNumber: 'MH-MUM-TL-2024-8842',
    issuedDate: '2024-04-01',
    expiryDate: '2026-08-31',
    status: 'expiring-soon',
    reminderDaysBefore: 60,
  },
  {
    id: 'lic_003',
    name: 'Shop & Establishment',
    authority: 'Municipal Corp of Delhi',
    entityId: 'ent_northline',
    licenseNumber: 'DL-SE-2022-114427',
    issuedDate: '2022-08-05',
    expiryDate: '2027-08-04',
    status: 'active',
    reminderDaysBefore: 90,
  },
  {
    id: 'lic_004',
    name: 'Factory License',
    authority: 'Karnataka Factories Dept',
    entityId: 'ent_kanjivaram',
    licenseNumber: 'KA-BLR-FAC-2020-3891',
    issuedDate: '2020-12-01',
    expiryDate: '2025-11-30',
    status: 'expired',
    reminderDaysBefore: 90,
  },
];

// ============================================================
// HELPER FUNCTIONS — for filtering, computing KPIs, formatting
// ============================================================

const TODAY_ISO = '2026-07-06';

/**
 * Compute days between a due date and today.
 * Positive = due in future. Negative = overdue by that many days.
 */
export function daysUntilDue(dueDateISO: string, todayISO = TODAY_ISO): number {
  const due = new Date(dueDateISO).getTime();
  const today = new Date(todayISO).getTime();
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

/**
 * Human-readable relative time for due dates.
 */
export function relativeDueTime(dueDateISO: string, status: Filing['status']): string {
  if (status === 'filed') return 'Filed on time';
  const days = daysUntilDue(dueDateISO);
  if (days < 0) return `${Math.abs(days)} days overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days <= 7) return `Due in ${days} days`;
  return `In ${days} days`;
}

/**
 * Format Indian date: "20 Jun 2026"
 */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Format Indian rupees from paise. Uses Indian numbering system (lakhs, crores).
 */
export function formatINR(paise: number, options?: { showSymbol?: boolean; compact?: boolean }): string {
  const rupees = paise / 100;
  const { showSymbol = true, compact = false } = options ?? {};
  const symbol = showSymbol ? '₹' : '';
  if (compact) {
    if (rupees >= 10000000) return `${symbol}${(rupees / 10000000).toFixed(2)} Cr`;
    if (rupees >= 100000) return `${symbol}${(rupees / 100000).toFixed(2)} L`;
    if (rupees >= 1000) return `${symbol}${(rupees / 1000).toFixed(1)} K`;
    return `${symbol}${rupees.toLocaleString('en-IN')}`;
  }
  return `${symbol}${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Cap table computed values — total shares, per-shareholder ownership %
 */
export function computeCapTable() {
  const totalShares = SHAREHOLDERS.reduce(
    (sum, sh) => sum + sh.shares.reduce((s, share) => s + share.quantity, 0),
    0
  );
  return SHAREHOLDERS.map((sh) => {
    const total = sh.shares.reduce((s, share) => s + share.quantity, 0);
    return {
      ...sh,
      totalShares: total,
      ownershipPct: (total / totalShares) * 100,
    };
  });
}

/**
 * KPI helpers for the compliance dashboard.
 */
export function getComplianceKPIs() {
  const overdue = FILINGS.filter((f) => f.status === 'overdue').length;
  const dueThisWeek = FILINGS.filter((f) => f.status === 'due-soon').length;
  const filedThisMonth = FILINGS.filter((f) => {
    if (f.status !== 'filed' || !f.filedDate) return false;
    return f.filedDate.startsWith('2026-07') || f.filedDate.startsWith('2026-06');
  }).length;

  return {
    overdue,
    dueThisWeek,
    filedThisMonth,
    // Deltas (compare to last week/month — using dummy previous values)
    overdueDelta: -2, // 2 fewer than last week — improving
    dueThisWeekDelta: +1, // 1 more than last week — worsening
    filedThisMonthDelta: 0, // no rejections
  };
}
