import type { Entity } from '@/lib/schemas';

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
    status: 'Active',
  },
  {
    id: 'ent_northline',
    legalName: 'Northline Freight Private Limited',
    displayName: 'Northline Freight',
    cin: 'U60210DL2022PTC402887',
    pan: 'AABCU9603R',
    tan: 'DELN37421F',
    gstins: [{ gstin: '07AABCU9603R1ZV', state: 'Delhi', stateCode: '07', isPrimary: true }],
    incorporationDate: '2022-08-03',
    fiscalYearEnd: 'March',
    entityType: 'Private Limited',
    addressCity: 'New Delhi',
    logoInitials: 'NF',
    status: 'Active',
  },
  {
    id: 'ent_kanjivaram',
    legalName: 'Kanjivaram Textiles LLP',
    displayName: 'Kanjivaram Textiles',
    cin: 'AAF-4821',
    pan: 'AAKCS7666H',
    tan: 'BLRK58936D',
    gstins: [{ gstin: '29AAKCS7666H1Z2', state: 'Karnataka', stateCode: '29', isPrimary: true }],
    incorporationDate: '2020-11-24',
    fiscalYearEnd: 'March',
    entityType: 'LLP',
    addressCity: 'Bengaluru',
    logoInitials: 'KT',
    status: 'Active',
  },
];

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
