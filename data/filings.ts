/**
 * Finndesk sample data — Filings
 * Split from finndesk-design-system-7thjuly/reference/05-sample-data.ts
 * Current date reference: 2026-07-06
 * Filings span statuses: overdue, due-soon (<=7d), upcoming (>7d), filed.
 */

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
