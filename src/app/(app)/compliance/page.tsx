"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Clock, CheckCircle2, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCompliance } from "@/lib/compliance-context";
import { STATUS_LABEL, STATUS_BADGE_VARIANT, type ComplianceStatus } from "@/lib/compliance-data";
import KpiCard from "@/components/shell/kpi-card";
import SyncPill from "@/components/shell/sync-pill";

const ALL = "__all__";

export default function CompliancePage() {
  const { gstins, complianceItems } = useCompliance();
  const [gstinFilter, setGstinFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  const gstinById = Object.fromEntries(gstins.map((g) => [g.id, g]));

  const overdue = complianceItems.filter((c) => c.status === "overdue").length;
  const dueSoon = complianceItems.filter((c) => c.status === "due-soon").length;
  const filedThisMonth = complianceItems.filter((c) => c.status === "filed").length;
  const upcoming = complianceItems.filter((c) => c.status === "upcoming").length;

  const filtered = useMemo(
    () =>
      [...complianceItems]
        .filter((c) => gstinFilter === ALL || c.gstinId === gstinFilter)
        .filter((c) => statusFilter === ALL || c.status === statusFilter)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [complianceItems, gstinFilter, statusFilter]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--fd-ink)]">Compliance</h1>
          <p className="mt-1 text-sm text-[var(--fd-ink-3)]">
            Every GST, TDS, income tax, and MCA deadline across all your GSTINs.
          </p>
        </div>
        <SyncPill label="Filings synced 2 hours ago" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Overdue" value={overdue} icon={AlertTriangle} tone="error" critical={overdue > 0} />
        <KpiCard label="Due this week" value={dueSoon} icon={Clock} tone="warning" trend={[2, 3, 2, 4, 3, 5, dueSoon]} />
        <KpiCard label="Filed this cycle" value={filedThisMonth} icon={CheckCircle2} tone="success" trend={[1, 2, 3, 4, 5, 6, filedThisMonth]} />
        <KpiCard label="Upcoming" value={upcoming} icon={ListChecks} tone="neutral" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={gstinFilter} onValueChange={(v) => setGstinFilter(v ?? ALL)}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="All GSTINs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All GSTINs</SelectItem>
            {gstins.map((g) => (
              <SelectItem key={g.id} value={g.id}>
                {g.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter((v ?? ALL) as ComplianceStatus | typeof ALL)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {(["overdue", "due-soon", "upcoming", "filed"] as ComplianceStatus[]).map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABEL[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]" style={{ boxShadow: "var(--fd-elevation-rest)" }}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Filing</TableHead>
              <TableHead>GSTIN</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Filed On</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium text-[var(--fd-ink)]">{c.type}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{gstinById[c.gstinId]?.label ?? "—"}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{c.period}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{c.dueDate}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_BADGE_VARIANT[c.status]}>{STATUS_LABEL[c.status]}</Badge>
                </TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-4)]">{c.filedOn ?? "—"}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No filings match this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
