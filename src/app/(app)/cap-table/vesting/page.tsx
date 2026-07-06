"use client";

import { useMemo, useState } from "react";
import { Layers, CheckCircle2, CalendarClock } from "lucide-react";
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
import { useCaptable } from "@/lib/captable-context";
import { generateVestingSchedule, type VestingTranche } from "@/lib/captable-data";
import KpiCard from "@/components/shell/kpi-card";
import AvatarChip from "@/components/shell/avatar-chip";

const STATUS_TONE: Record<VestingTranche["status"], "neutral" | "purple" | "success" | "error"> = {
  Upcoming: "neutral",
  Vested: "success",
  Exercised: "purple",
  Expired: "error",
  Lapsed: "error",
};

const ALL = "__all__";

export default function VestingPage() {
  const { grants, employees, esopPlans, exercises } = useCaptable();
  const [employeeFilter, setEmployeeFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const planById = Object.fromEntries(esopPlans.map((p) => [p.id, p]));

  const tranches = useMemo(() => {
    const today = new Date();
    return grants.flatMap((g) => {
      const plan = planById[g.planId];
      const employee = employeeById[g.employeeId];
      if (!plan) return [];
      const exercised = exercises
        .filter((ex) => ex.grantId === g.id && ex.status === "Approved")
        .reduce((a, ex) => a + ex.optionsExercised, 0);
      return generateVestingSchedule(g, employee, plan.expiryYears, today, exercised);
    });
  }, [grants, employeeById, planById, exercises]);

  const filtered = tranches.filter(
    (t) =>
      (employeeFilter === ALL || t.employeeId === employeeFilter) &&
      (statusFilter === ALL || t.status === statusFilter)
  );

  const totalTranches = tranches.length;
  const vested = tranches.filter((t) => t.status === "Vested" || t.status === "Exercised").length;
  const exercised = tranches.filter((t) => t.status === "Exercised").length;
  const in30Days = tranches.filter((t) => {
    if (t.status !== "Upcoming") return false;
    const days = (new Date(t.vestDate).getTime() - Date.now()) / 86400000;
    return days <= 30;
  }).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Total Tranches" value={totalTranches} icon={Layers} tone="primary" />
        <KpiCard label="Vested" value={vested} icon={CheckCircle2} tone="success" />
        <KpiCard label="Exercised" value={exercised} icon={CheckCircle2} tone="neutral" />
        <KpiCard label="Upcoming (30 days)" value={in30Days} icon={CalendarClock} tone="warning" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={employeeFilter} onValueChange={(v) => setEmployeeFilter(v ?? ALL)}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="All employees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All employees</SelectItem>
            {employees.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? ALL)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {(["Upcoming", "Vested", "Exercised", "Expired", "Lapsed"] as const).map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Grant No.</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Vest Date</TableHead>
              <TableHead className="text-right">Options Vested</TableHead>
              <TableHead className="text-right">Cumulative %</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((t) => {
              const emp = employeeById[t.employeeId];
              return (
                <TableRow key={t.key}>
                  <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{t.grantNo}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <AvatarChip name={emp?.name ?? "?"} size={24} />
                      <span className="font-medium text-[var(--fd-ink)]">{emp?.name ?? "—"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-[var(--fd-ink-3)]">{t.vestDate}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">{t.optionsVested.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">{t.cumulativePct}%</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_TONE[t.status]}>{t.status}</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No vesting tranches to show. Issue a grant first.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
