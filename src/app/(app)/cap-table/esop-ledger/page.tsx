"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  fyLabel,
  fyBounds,
  inFY,
  generateVestingSchedule,
  type Grant,
} from "@/lib/captable-data";
import { cn } from "@/lib/utils";
import AvatarChip from "@/components/shell/avatar-chip";

const TABS = ["Grant", "Vesting", "Exercise", "Declaration"] as const;
type Tab = (typeof TABS)[number];

function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d;
}

// Fair value proxy for this prototype: intrinsic value at grant (FMV − exercise price).
// A real system would use a Black-Scholes / binomial valuation; that's out of scope here.
function fairValuePerOption(grant: Grant) {
  return Math.max(grant.fmvOnGrantDate - grant.exercisePrice, 0);
}

export default function EsopLedgerPage() {
  const { grants, employees, esopPlans, exercises, syncExerciseToCaptable, shareClasses } = useCaptable();
  const [tab, setTab] = useState<Tab>("Grant");

  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const planById = Object.fromEntries(esopPlans.map((p) => [p.id, p]));
  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const availableFYs = useMemo(() => {
    const dates = [
      ...grants.map((g) => g.grantDate),
      ...exercises.map((e) => e.exerciseDate),
      new Date().toISOString().slice(0, 10),
    ];
    return Array.from(new Set(dates.map((d) => fyLabel(new Date(d))))).sort();
  }, [grants, exercises]);

  const [fy, setFy] = useState(() => fyLabel(new Date()));
  const activeFy = availableFYs.includes(fy) ? fy : availableFYs[availableFYs.length - 1] ?? fyLabel(new Date());
  const { start: fyStart, end: fyEnd } = fyBounds(activeFy);

  // Grant tab: monthly compensation expense entries, spread over each grant's vesting period, clipped to the FY window.
  const grantEntries = useMemo(() => {
    return grants.flatMap((g) => {
      const fv = fairValuePerOption(g);
      const totalExpense = fv * g.optionsGranted;
      const monthlyExpense = totalExpense / g.vestingDurationMonths;
      const rows: { date: string; grantNo: string; employeeName: string; amount: number }[] = [];
      for (let m = 1; m <= g.vestingDurationMonths; m++) {
        const d = addMonths(g.grantDate, m);
        const dateStr = d.toISOString().slice(0, 10);
        if (d >= fyStart && d <= fyEnd) {
          rows.push({
            date: dateStr,
            grantNo: g.grantNo,
            employeeName: employeeById[g.employeeId]?.name ?? "—",
            amount: monthlyExpense,
          });
        }
      }
      return rows;
    });
  }, [grants, fyStart, fyEnd, employeeById]);

  const totalGrantExpense = grantEntries.reduce((a, r) => a + r.amount, 0);

  // Vesting tab: milestones within FY, informational only (expense already recognized in Grant tab).
  const vestingMilestones = useMemo(() => {
    return grants.flatMap((g) => {
      const plan = planById[g.planId];
      if (!plan) return [];
      const employee = employeeById[g.employeeId];
      const approvedSoFar = exercises
        .filter((e) => e.grantId === g.id && e.status === "Approved")
        .reduce((a, e) => a + e.optionsExercised, 0);
      return generateVestingSchedule(g, employee, plan.expiryYears, new Date(), approvedSoFar)
        .filter((t) => inFY(t.vestDate, activeFy))
        .map((t) => ({ ...t, employeeName: employee?.name ?? "—" }));
    });
  }, [grants, planById, employeeById, exercises, activeFy]);

  // Exercise tab: journal entries per approved exercise within FY.
  const exerciseEntries = useMemo(() => {
    return exercises
      .filter((e) => e.status === "Approved" && inFY(e.exerciseDate, activeFy))
      .map((e) => {
        const grant = grants.find((g) => g.id === e.grantId);
        const plan = grant ? planById[grant.planId] : undefined;
        const faceValue = plan ? classById[plan.classId]?.faceValue ?? 0 : 0;
        const cashIn = e.optionsExercised * e.exercisePrice;
        const shareCapital = e.optionsExercised * faceValue;
        const securitiesPremium = Math.max(cashIn - shareCapital, 0);
        const esopOutstandingReversed = grant ? e.optionsExercised * fairValuePerOption(grant) : 0;
        const tdsBase = grant ? e.optionsExercised * Math.max(e.fmvOnExerciseDate - grant.exercisePrice, 0) : 0;
        return {
          exercise: e,
          employeeName: employeeById[e.employeeId]?.name ?? "—",
          grantNo: grant?.grantNo ?? "—",
          cashIn,
          shareCapital,
          securitiesPremium,
          esopOutstandingReversed,
          checklist: [
            { label: "TDS on perquisite computed & deposited (7th of following month)", amount: Math.round(tdsBase * 0.3) },
            { label: "Form 16/12BA updated for the quarter", amount: null },
            { label: "Board resolution for allotment passed", amount: null },
            { label: "PAS-3 filed with ROC (within 30 days of allotment)", amount: null },
            { label: "Stamp duty paid on share certificate", amount: null },
            { label: "Share certificate issued to employee", amount: null },
          ],
        };
      });
  }, [exercises, grants, planById, classById, employeeById, activeFy]);

  // Declaration tab: FY option movement + expense/reserve roll-forward.
  const declaration = useMemo(() => {
    const asOfFyStart = (dateStr: string) => new Date(dateStr) < fyStart;
    let opening = 0;
    let grantedInFy = 0;
    let vestedInFy = 0;
    let exercisedInFy = 0;
    let lapsedInFy = 0;

    grants.forEach((g) => {
      const plan = planById[g.planId];
      if (!plan) return;
      const employee = employeeById[g.employeeId];
      const approvedForGrant = exercises
        .filter((e) => e.grantId === g.id && e.status === "Approved")
        .reduce((a, e) => a + e.optionsExercised, 0);
      const schedule = generateVestingSchedule(g, employee, plan.expiryYears, new Date(), approvedForGrant);

      if (asOfFyStart(g.grantDate)) opening += g.optionsGranted;
      else grantedInFy += g.optionsGranted;

      schedule.forEach((t) => {
        if (!inFY(t.vestDate, activeFy)) return;
        if (t.status === "Vested" || t.status === "Exercised") vestedInFy += t.optionsVested;
        if (t.status === "Lapsed") lapsedInFy += t.optionsVested;
      });
    });

    exercisedInFy = exercises
      .filter((e) => e.status === "Approved" && inFY(e.exerciseDate, activeFy))
      .reduce((a, e) => a + e.optionsExercised, 0);

    const closing = opening + grantedInFy - exercisedInFy - lapsedInFy;
    const expenseRecognized = grantEntries.reduce((a, r) => a + r.amount, 0);

    const totalUnrecognized = grants.reduce((a, g) => {
      const fv = fairValuePerOption(g);
      const totalExpense = fv * g.optionsGranted;
      const monthsElapsed = Math.min(
        g.vestingDurationMonths,
        Math.max(0, Math.round((fyEnd.getTime() - new Date(g.grantDate).getTime()) / (30.44 * 86400000)))
      );
      const recognizedSoFar = (totalExpense / g.vestingDurationMonths) * monthsElapsed;
      return a + Math.max(totalExpense - recognizedSoFar, 0);
    }, 0);

    return { opening, grantedInFy, vestedInFy, exercisedInFy, lapsedInFy, closing, expenseRecognized, totalUnrecognized };
  }, [grants, planById, employeeById, exercises, activeFy, fyStart, fyEnd, grantEntries]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-[var(--ds-border-radius-medium)] bg-[var(--ds-neutral-base-100)] p-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-[calc(var(--ds-border-radius-medium)-2px)] px-3 py-1.5 text-sm font-medium transition-colors",
                tab === t ? "bg-[var(--fd-surf)] text-[var(--fd-brand-primary)] shadow-[var(--ds-shadow-sm)]" : "text-[var(--fd-ink-3)]"
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <Select value={activeFy} onValueChange={(v) => setFy(v ?? activeFy)}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableFYs.map((f) => (
              <SelectItem key={f} value={f}>
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tab === "Grant" && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-[var(--fd-ink-3)]">
            Monthly compensation-expense journal entries (Dr. Employee Compensation Expense / Cr. ESOP Outstanding), spread over each grant&apos;s
            vesting period. Fair value here uses intrinsic value (FMV − exercise price) at grant date as a prototype proxy for a full option-pricing
            model.
          </p>
          <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Grant No.</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead className="text-right">Dr. Compensation Expense</TableHead>
                  <TableHead className="text-right">Cr. ESOP Outstanding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grantEntries.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-sm text-[var(--fd-ink-3)]">{r.date}</TableCell>
                    <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{r.grantNo}</TableCell>
                    <TableCell className="text-sm text-[var(--fd-ink)]">{r.employeeName}</TableCell>
                    <TableCell className="text-right font-numeric text-sm tabular-nums">₹{r.amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</TableCell>
                    <TableCell className="text-right font-numeric text-sm tabular-nums">₹{r.amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</TableCell>
                  </TableRow>
                ))}
                {grantEntries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                      No compensation expense entries fall within {activeFy}.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              {grantEntries.length > 0 && (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3} className="text-right text-sm font-semibold text-[var(--fd-ink)]">
                      Total
                    </TableCell>
                    <TableCell className="text-right font-numeric text-sm font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                      ₹{totalGrantExpense.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-numeric text-sm font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                      ₹{totalGrantExpense.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
            </Table>
          </div>
        </div>
      )}

      {tab === "Vesting" && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-[var(--fd-ink-3)]">
            Vesting milestones falling in {activeFy} — informational only. Expense is already recognized monthly in the Grant tab, so no separate
            journal entry is posted here.
          </p>
          <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vest Date</TableHead>
                  <TableHead>Grant No.</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead className="text-right">Options Vested</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vestingMilestones.map((t) => (
                  <TableRow key={t.key}>
                    <TableCell className="text-sm text-[var(--fd-ink-3)]">{t.vestDate}</TableCell>
                    <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{t.grantNo}</TableCell>
                    <TableCell className="text-sm text-[var(--fd-ink)]">{t.employeeName}</TableCell>
                    <TableCell className="text-right font-numeric text-sm tabular-nums">{t.optionsVested.toLocaleString("en-IN")}</TableCell>
                    <TableCell>
                      <Badge variant={t.status === "Lapsed" || t.status === "Expired" ? "error" : t.status === "Vested" ? "success" : t.status === "Exercised" ? "purple" : "neutral"}>{t.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {vestingMilestones.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                      No vesting milestones fall within {activeFy}.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {tab === "Exercise" && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-[var(--fd-ink-3)]">
            Journal entries per approved exercise event, plus the statutory compliance checklist that follows each one.
          </p>
          {exerciseEntries.map((entry) => (
            <div key={entry.exercise.id} className="rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <AvatarChip name={entry.employeeName} size={24} />
                  <span className="font-medium text-[var(--fd-ink)]">{entry.employeeName}</span>
                  <span className="font-mono text-xs text-[var(--fd-ink-4)]">{entry.grantNo} · {entry.exercise.exerciseDate}</span>
                </div>
                {!entry.exercise.syncedToCaptable ? (
                  <Button size="sm" variant="outline" onClick={() => syncExerciseToCaptable(entry.exercise.id)}>
                    Sync to Captable
                  </Button>
                ) : (
                  <Badge>Synced to Captable</Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 border-b border-[var(--fd-border)] pb-3 text-sm sm:grid-cols-4">
                <div>Dr. Bank / Settlement<div className="font-numeric font-medium text-[var(--fd-ink)]">₹{entry.cashIn.toLocaleString("en-IN")}</div></div>
                <div>Dr. ESOP Outstanding<div className="font-numeric font-medium text-[var(--fd-ink)]">₹{entry.esopOutstandingReversed.toLocaleString("en-IN")}</div></div>
                <div>Cr. Share Capital<div className="font-numeric font-medium text-[var(--fd-ink)]">₹{entry.shareCapital.toLocaleString("en-IN")}</div></div>
                <div>Cr. Securities Premium<div className="font-numeric font-medium text-[var(--fd-ink)]">₹{entry.securitiesPremium.toLocaleString("en-IN")}</div></div>
              </div>
              <div className="mt-3 flex flex-col gap-1.5">
                {entry.checklist.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-[var(--fd-ink-3)]">
                    <Circle className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.label}</span>
                    {c.amount !== null && <span className="ml-auto font-numeric text-xs text-[var(--fd-ink)]">₹{c.amount.toLocaleString("en-IN")}</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {exerciseEntries.length === 0 && (
            <div className="rounded-[var(--ds-border-radius-large)] border border-dashed border-[var(--fd-border)] bg-[var(--fd-surf)] p-10 text-center text-sm text-[var(--fd-ink-3)]">
              No approved exercises fall within {activeFy}.
            </div>
          )}
        </div>
      )}

      {tab === "Declaration" && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-[var(--fd-ink-3)]">
            Note-to-accounts disclosure for {activeFy} — formatted for direct inclusion in the financial statements.
          </p>
          <div className="rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-5">
            <h3 className="mb-3 text-sm font-semibold text-[var(--fd-ink)]">Option movement during the year</h3>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              {[
                ["Opening balance", declaration.opening],
                ["Granted during the year", declaration.grantedInFy],
                ["Exercised during the year", -declaration.exercisedInFy],
                ["Lapsed / forfeited during the year", -declaration.lapsedInFy],
                ["Closing balance", declaration.closing],
                ["Vested during the year", declaration.vestedInFy],
              ].map(([label, value]) => (
                <div key={label as string}>
                  <div className="text-[var(--fd-ink-3)]">{label}</div>
                  <div className="font-numeric font-semibold tabular-nums text-[var(--fd-ink)]">
                    {(value as number).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-5">
            <h3 className="mb-3 text-sm font-semibold text-[var(--fd-ink)]">Expense & reserve</h3>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <div className="text-[var(--fd-ink-3)]">Expense recognized this year</div>
                <div className="font-numeric font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                  ₹{declaration.expenseRecognized.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div>
                <div className="text-[var(--fd-ink-3)]">Unrecognized compensation cost</div>
                <div className="font-numeric font-semibold tabular-nums text-[var(--fd-ink)]">
                  ₹{declaration.totalUnrecognized.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => window.print()}>
              <CheckCircle2 /> Print / Export
            </Button>
          </div>
          <p className="text-xs text-[var(--fd-ink-4)]">
            Export uses the browser print dialog (save as PDF) for this prototype — a dedicated PDF renderer can replace this later.
          </p>
        </div>
      )}
    </div>
  );
}
