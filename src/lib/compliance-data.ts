export type Gstin = {
  id: string;
  gstin: string;
  state: string;
  label: string;
  active: boolean;
};

export type ComplianceType = "GSTR-1" | "GSTR-3B" | "TDS 26Q" | "TDS 24Q" | "Income Tax" | "MCA AOC-4" | "MCA MGT-7";

export type ComplianceStatus = "filed" | "due-soon" | "overdue" | "upcoming";

export type ComplianceItem = {
  id: string;
  gstinId: string;
  type: ComplianceType;
  period: string;
  dueDate: string;
  status: ComplianceStatus;
  filedOn?: string;
};

export const gstins: Gstin[] = [
  { id: "gst1", gstin: "27AAAAA0000A1Z5", state: "Maharashtra", label: "Mumbai HQ", active: true },
  { id: "gst2", gstin: "07AAAAA0000A1Z5", state: "Delhi", label: "Delhi Branch", active: true },
  { id: "gst3", gstin: "29AAAAA0000A1Z5", state: "Karnataka", label: "Bengaluru Branch", active: true },
];

function d(offsetDays: number): string {
  const base = new Date("2026-07-05");
  base.setDate(base.getDate() + offsetDays);
  return base.toISOString().slice(0, 10);
}

export const complianceItems: ComplianceItem[] = [
  // Mumbai HQ
  { id: "c1", gstinId: "gst1", type: "GSTR-3B", period: "Jun 2026", dueDate: d(-2), status: "overdue" },
  { id: "c2", gstinId: "gst1", type: "GSTR-1", period: "Jun 2026", dueDate: d(-1), status: "overdue" },
  { id: "c3", gstinId: "gst1", type: "TDS 26Q", period: "Q1 FY26-27", dueDate: d(3), status: "due-soon" },
  { id: "c4", gstinId: "gst1", type: "GSTR-3B", period: "May 2026", dueDate: d(-32), status: "filed", filedOn: d(-33) },
  { id: "c5", gstinId: "gst1", type: "GSTR-1", period: "May 2026", dueDate: d(-31), status: "filed", filedOn: d(-32) },
  { id: "c6", gstinId: "gst1", type: "Income Tax", period: "FY 2025-26 (Advance Tax Q1)", dueDate: d(10), status: "upcoming" },
  { id: "c7", gstinId: "gst1", type: "MCA AOC-4", period: "FY 2024-25", dueDate: d(45), status: "upcoming" },

  // Delhi Branch
  { id: "c8", gstinId: "gst2", type: "GSTR-1", period: "Jun 2026", dueDate: d(6), status: "due-soon" },
  { id: "c9", gstinId: "gst2", type: "GSTR-3B", period: "Jun 2026", dueDate: d(8), status: "upcoming" },
  { id: "c10", gstinId: "gst2", type: "TDS 24Q", period: "Q1 FY26-27", dueDate: d(-5), status: "overdue" },
  { id: "c11", gstinId: "gst2", type: "GSTR-3B", period: "May 2026", dueDate: d(-32), status: "filed", filedOn: d(-34) },
  { id: "c12", gstinId: "gst2", type: "MCA MGT-7", period: "FY 2024-25", dueDate: d(60), status: "upcoming" },

  // Bengaluru Branch
  { id: "c13", gstinId: "gst3", type: "GSTR-1", period: "Jun 2026", dueDate: d(6), status: "due-soon" },
  { id: "c14", gstinId: "gst3", type: "GSTR-3B", period: "Jun 2026", dueDate: d(8), status: "upcoming" },
  { id: "c15", gstinId: "gst3", type: "GSTR-3B", period: "May 2026", dueDate: d(-32), status: "filed", filedOn: d(-30) },
  { id: "c16", gstinId: "gst3", type: "GSTR-1", period: "May 2026", dueDate: d(-31), status: "filed", filedOn: d(-29) },
  { id: "c17", gstinId: "gst3", type: "TDS 26Q", period: "Q1 FY26-27", dueDate: d(3), status: "due-soon" },
];

export const STATUS_LABEL: Record<ComplianceStatus, string> = {
  filed: "Filed",
  "due-soon": "Due soon",
  overdue: "Overdue",
  upcoming: "Upcoming",
};

export const STATUS_BADGE_VARIANT: Record<ComplianceStatus, "success" | "warning" | "error" | "neutral"> = {
  filed: "success",
  "due-soon": "warning",
  overdue: "error",
  upcoming: "neutral",
};
