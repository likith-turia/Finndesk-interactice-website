export type ShareClass = {
  id: string;
  name: string;
  type: "Equity" | "Preference" | "Debenture";
  faceValue: number;
  issuePrice: number;
  voting: boolean;
};

export type Allotment = {
  certNo: string;
  shares: number;
  price: number;
  date: string;
};

export type Shareholder = {
  id: string;
  folio: string;
  name: string;
  type: "Individual" | "Corporate" | "Trust" | "HUF" | "NRI";
  category: "Promoter" | "Promoter Group" | "Institutional" | "Non-Institutional" | "Public";
  pan: string;
  email: string;
  mobile: string;
  classId: string;
  allotments: Allotment[];
};

export type Issuance = {
  id: string;
  issuanceNo: string;
  date: string;
  classId: string;
  allottees: { shareholderId: string; name: string; shares: number; price: number; certNo: string }[];
};

export type TransferRecord = {
  id: string;
  date: string;
  fromShareholderId: string;
  fromName: string;
  toShareholderId: string;
  toName: string;
  classId: string;
  originalCertNo: string;
  newCertNo: string;
  shares: number;
  value: number;
  remarks?: string;
};

export const shareClasses: ShareClass[] = [
  { id: "cls1", name: "Equity Shares", type: "Equity", faceValue: 10, issuePrice: 10, voting: true },
  { id: "cls2", name: "Series A Preference Shares", type: "Preference", faceValue: 10, issuePrice: 185, voting: false },
];

export const shareholders: Shareholder[] = [
  {
    id: "sh1",
    folio: "SH-0001",
    name: "Kavin Raj",
    type: "Individual",
    category: "Promoter",
    pan: "ABCPK1234F",
    email: "kavin.raj@finndesk.com",
    mobile: "9876543210",
    classId: "cls1",
    allotments: [{ certNo: "SC-0001", shares: 450000, price: 10, date: "2024-04-01" }],
  },
  {
    id: "sh2",
    folio: "SH-0002",
    name: "Milti Moras",
    type: "Individual",
    category: "Promoter Group",
    pan: "ABCPM5678G",
    email: "milti.moras@finndesk.com",
    mobile: "9876512340",
    classId: "cls1",
    allotments: [{ certNo: "SC-0002", shares: 150000, price: 10, date: "2024-04-01" }],
  },
  {
    id: "sh3",
    folio: "SH-0003",
    name: "Turia Ventures LLP",
    type: "Corporate",
    category: "Institutional",
    pan: "ABCPT9012H",
    email: "contact@turiaventures.com",
    mobile: "9900112233",
    classId: "cls1",
    allotments: [{ certNo: "SC-0021", shares: 200000, price: 10, date: "2024-09-15" }],
  },
  {
    id: "sh4",
    folio: "SH-0004",
    name: "Global Pharma Ltd",
    type: "Corporate",
    category: "Non-Institutional",
    pan: "ABCPG7890J",
    email: "ir@globalpharma.com",
    mobile: "9988776655",
    classId: "cls2",
    allotments: [{ certNo: "SC-0041", shares: 120000, price: 185, date: "2024-06-01" }],
  },
];

export const issuances: Issuance[] = [
  {
    id: "iss1",
    issuanceNo: "ALT-0001",
    date: "2024-04-01",
    classId: "cls1",
    allottees: [
      { shareholderId: "sh1", name: "Kavin Raj", shares: 450000, price: 10, certNo: "SC-0001" },
      { shareholderId: "sh2", name: "Milti Moras", shares: 150000, price: 10, certNo: "SC-0002" },
    ],
  },
  {
    id: "iss2",
    issuanceNo: "ALT-0002",
    date: "2024-06-01",
    classId: "cls2",
    allottees: [{ shareholderId: "sh4", name: "Global Pharma Ltd", shares: 120000, price: 185, certNo: "SC-0041" }],
  },
  {
    id: "iss3",
    issuanceNo: "ALT-0003",
    date: "2024-09-15",
    classId: "cls1",
    allottees: [{ shareholderId: "sh3", name: "Turia Ventures LLP", shares: 200000, price: 10, certNo: "SC-0021" }],
  },
];

export type Employee = {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  dateOfJoining: string;
  dateOfTermination?: string;
};

export type Grant = {
  id: string;
  grantNo: string;
  employeeId: string;
  planId: string;
  grantDate: string;
  optionsGranted: number;
  exercisePrice: number;
  fmvOnGrantDate: number;
  vestingDurationMonths: number;
  cliffMonths: number;
  frequency: "Monthly" | "Quarterly" | "Annually";
  status: "Draft" | "Issued" | "Accepted" | "Declined" | "Cancelled";
};

export type EsopPlan = {
  id: string;
  name: string;
  code: string;
  classId: string;
  poolSize: number;
  vestingDurationMonths: number;
  cliffMonths: number;
  frequency: "Monthly" | "Quarterly" | "Annually";
  expiryYears: number;
  pteWindowDays: number;
};

export type ExerciseEvent = {
  id: string;
  grantId: string;
  employeeId: string;
  requestDate: string;
  exerciseDate: string;
  optionsExercised: number;
  exercisePrice: number;
  fmvOnExerciseDate: number;
  paymentMode: "Bank Transfer" | "Cashless" | "Net Settlement";
  status: "Pending" | "Approved" | "Rejected";
  syncedToCaptable?: boolean;
};

export function fyLabel(date: Date): string {
  const y = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `FY ${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

export function fyBounds(label: string): { start: Date; end: Date } {
  const y = Number(label.replace("FY ", "").split("-")[0]);
  return { start: new Date(y, 3, 1), end: new Date(y + 1, 2, 31) };
}

export function inFY(dateStr: string, label: string): boolean {
  const { start, end } = fyBounds(label);
  const d = new Date(dateStr);
  return d >= start && d <= end;
}

export type VestingTranche = {
  key: string;
  grantId: string;
  grantNo: string;
  employeeId: string;
  vestDate: string;
  optionsVested: number;
  cumulativePct: number;
  status: "Upcoming" | "Vested" | "Exercised" | "Expired" | "Lapsed";
};

const FREQ_MONTHS: Record<Grant["frequency"], number> = { Monthly: 1, Quarterly: 3, Annually: 12 };

function addMonths(dateStr: string, months: number): Date {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function generateVestingSchedule(
  grant: Grant,
  employee: Employee | undefined,
  expiryYears: number,
  today: Date,
  exercisedOptions = 0
): VestingTranche[] {
  const freqMonths = FREQ_MONTHS[grant.frequency];
  const cliffMonths = grant.cliffMonths;
  const totalMonths = grant.vestingDurationMonths;

  const points: number[] = [];
  for (let m = freqMonths; m <= totalMonths; m += freqMonths) points.push(m);
  if (points.length === 0 || points[points.length - 1] < totalMonths) points.push(totalMonths);

  const merged: number[] = [];
  for (const m of points) {
    if (m <= cliffMonths) {
      if (merged.length === 0 || merged[merged.length - 1] !== cliffMonths) merged.push(cliffMonths);
    } else {
      merged.push(m);
    }
  }
  const uniqueMonths = Array.from(new Set(merged)).sort((a, b) => a - b);

  const expiryDate = addMonths(grant.grantDate, expiryYears * 12);
  const terminationDate = employee?.dateOfTermination ? new Date(employee.dateOfTermination) : null;

  let cumulativeOptions = 0;
  let remainingExercised = exercisedOptions;

  return uniqueMonths.map((m, i) => {
    const vestDate = addMonths(grant.grantDate, m);
    const isLast = i === uniqueMonths.length - 1;
    const cumulativeTarget = Math.round((m / totalMonths) * grant.optionsGranted);
    const optionsVested = isLast ? grant.optionsGranted - cumulativeOptions : cumulativeTarget - cumulativeOptions;
    cumulativeOptions += optionsVested;

    let status: VestingTranche["status"];
    if (terminationDate && vestDate > terminationDate) {
      status = "Lapsed";
    } else if (vestDate > today) {
      status = "Upcoming";
    } else if (remainingExercised >= optionsVested) {
      remainingExercised -= optionsVested;
      status = "Exercised";
    } else if (today > expiryDate) {
      status = "Expired";
    } else {
      status = "Vested";
    }

    return {
      key: `${grant.id}-${m}`,
      grantId: grant.id,
      grantNo: grant.grantNo,
      employeeId: grant.employeeId,
      vestDate: vestDate.toISOString().slice(0, 10),
      optionsVested,
      cumulativePct: Math.round((cumulativeOptions / grant.optionsGranted) * 1000) / 10,
      status,
    };
  });
}

export function vestedUnexercisedBalance(
  grant: Grant,
  employee: Employee | undefined,
  expiryYears: number,
  today: Date,
  exercisedOptions: number
): number {
  return generateVestingSchedule(grant, employee, expiryYears, today, exercisedOptions)
    .filter((t) => t.status === "Vested")
    .reduce((a, t) => a + t.optionsVested, 0);
}

export function totalShares(list: Shareholder[]): number {
  return list.reduce((sum, s) => sum + s.allotments.reduce((a, x) => a + x.shares, 0), 0);
}

export function shareholderShares(s: Shareholder): number {
  return s.allotments.reduce((a, x) => a + x.shares, 0);
}

export function holdingPct(s: Shareholder, all: Shareholder[]): number {
  const total = totalShares(all);
  return total ? Math.round((shareholderShares(s) / total) * 1000) / 10 : 0;
}
