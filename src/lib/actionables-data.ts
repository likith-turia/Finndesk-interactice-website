import type { ExerciseEvent, Employee, Grant } from "@/lib/captable-data";
import type { ComplianceItem, Gstin } from "@/lib/compliance-data";

export type ActionTone = "error" | "warning" | "success" | "neutral";

export type ActionItem = {
  id: string;
  module: "Compliance" | "Notices" | "ESOP" | "Licenses";
  title: string;
  subtitle: string;
  date: string;
  tone: ActionTone;
  href: string;
};

function daysFromNow(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function complianceFeedItems(items: ComplianceItem[], gstins: Gstin[]): ActionItem[] {
  const gstinById = Object.fromEntries(gstins.map((g) => [g.id, g]));
  return items
    .filter((c) => c.status === "overdue" || c.status === "due-soon")
    .map((c) => ({
      id: c.id,
      module: "Compliance" as const,
      title: `${c.type} — ${c.period}`,
      subtitle: gstinById[c.gstinId]?.label ?? "",
      date: c.dueDate,
      tone: c.status === "overdue" ? ("error" as const) : ("warning" as const),
      href: "/compliance",
    }));
}

// Notices/Licenses have no real data model yet (both stubbed pending their own build phase) —
// these are placeholder items so the dashboard's unified feed can be designed and reviewed now.
// Replace with real records once those phases are built.
function placeholderNoticeItems(): ActionItem[] {
  return [
    {
      id: "not-1",
      module: "Notices",
      title: "GST scrutiny notice — response due",
      subtitle: "ASMT-10 · Mumbai HQ",
      date: daysFromNow(-1),
      tone: "error",
      href: "/notices",
    },
  ];
}

function placeholderLicenseItems(): ActionItem[] {
  return [
    {
      id: "lic-1",
      module: "Licenses",
      title: "Shops & Establishment license renewal",
      subtitle: "Delhi Branch",
      date: daysFromNow(12),
      tone: "neutral",
      href: "/licenses",
    },
  ];
}

export function buildActionFeed(
  exercises: ExerciseEvent[],
  employees: Employee[],
  grants: Grant[],
  complianceItems: ComplianceItem[],
  gstins: Gstin[]
): ActionItem[] {
  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const grantById = Object.fromEntries(grants.map((g) => [g.id, g]));

  const esopItems: ActionItem[] = exercises
    .filter((e) => e.status === "Pending")
    .map((e) => ({
      id: e.id,
      module: "ESOP" as const,
      title: `Exercise request awaiting approval`,
      subtitle: `${employeeById[e.employeeId]?.name ?? "Employee"} · ${grantById[e.grantId]?.grantNo ?? ""} · ${e.optionsExercised.toLocaleString("en-IN")} options`,
      date: e.exerciseDate,
      tone: "warning" as const,
      href: "/cap-table/exercise",
    }));

  return [
    ...complianceFeedItems(complianceItems, gstins),
    ...placeholderNoticeItems(),
    ...placeholderLicenseItems(),
    ...esopItems,
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
