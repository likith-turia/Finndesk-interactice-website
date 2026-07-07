/**
 * Finndesk sample data — Cap Table (Ashira Foods)
 * Split from finndesk-design-system-7thjuly/reference/05-sample-data.ts
 */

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
