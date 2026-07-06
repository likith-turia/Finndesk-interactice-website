"use client";

import { useMemo, useState } from "react";
import { Plus, FileCheck, Clock, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCaptable } from "@/lib/captable-context";
import { vestedUnexercisedBalance, type ExerciseEvent } from "@/lib/captable-data";
import KpiCard from "@/components/shell/kpi-card";
import AvatarChip from "@/components/shell/avatar-chip";

const PAYMENT_MODES: ExerciseEvent["paymentMode"][] = ["Bank Transfer", "Cashless", "Net Settlement"];

const STATUS_TONE: Record<ExerciseEvent["status"], "warning" | "success" | "error"> = {
  Pending: "warning",
  Approved: "success",
  Rejected: "error",
};

const emptyForm = {
  grantId: "",
  exerciseDate: "",
  optionsExercised: "",
  fmvOnExerciseDate: "",
  paymentMode: "Bank Transfer" as ExerciseEvent["paymentMode"],
};

export default function ExercisePage() {
  const { grants, employees, esopPlans, exercises, setExercises } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const grantById = Object.fromEntries(grants.map((g) => [g.id, g]));
  const planById = Object.fromEntries(esopPlans.map((p) => [p.id, p]));

  const today = useMemo(() => new Date(), []);

  const balanceForGrant = (grantId: string) => {
    const grant = grantById[grantId];
    if (!grant) return 0;
    const plan = planById[grant.planId];
    if (!plan) return 0;
    const approvedSoFar = exercises
      .filter((ex) => ex.grantId === grantId && ex.status === "Approved")
      .reduce((a, ex) => a + ex.optionsExercised, 0);
    return vestedUnexercisedBalance(grant, employeeById[grant.employeeId], plan.expiryYears, today, approvedSoFar);
  };

  const pending = exercises.filter((e) => e.status === "Pending");
  const approved = exercises.filter((e) => e.status === "Approved");
  const totalExercised = approved.reduce((a, e) => a + e.optionsExercised, 0);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const options = Number(form.optionsExercised) || 0;
    if (!form.grantId || !form.exerciseDate || options <= 0) return;
    if (options > balanceForGrant(form.grantId)) return;
    const grant = grantById[form.grantId];
    setExercises((prev) => [
      {
        id: `ex-${Date.now()}`,
        grantId: form.grantId,
        employeeId: grant.employeeId,
        requestDate: today.toISOString().slice(0, 10),
        exerciseDate: form.exerciseDate,
        optionsExercised: options,
        exercisePrice: grant.exercisePrice,
        fmvOnExerciseDate: Number(form.fmvOnExerciseDate) || 0,
        paymentMode: form.paymentMode,
        status: "Pending",
      },
      ...prev,
    ]);
    setForm(emptyForm);
    setOpen(false);
  };

  const setStatus = (id: string, status: ExerciseEvent["status"]) => {
    setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const selectedBalance = form.grantId ? balanceForGrant(form.grantId) : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Pending Requests" value={pending.length} icon={Clock} tone="warning" />
        <KpiCard label="Approved Exercises" value={approved.length} icon={FileCheck} tone="success" />
        <KpiCard label="Options Exercised" value={totalExercised.toLocaleString("en-IN")} icon={Wallet} tone="primary" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)} disabled={grants.length === 0}>
          <Plus /> New Exercise Request
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Grant No.</TableHead>
              <TableHead>Exercise Date</TableHead>
              <TableHead className="text-right">Options</TableHead>
              <TableHead className="text-right">Exercise Price</TableHead>
              <TableHead className="text-right">FMV</TableHead>
              <TableHead>Payment Mode</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-36" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {exercises.map((e) => {
              const emp = employeeById[e.employeeId];
              const grant = grantById[e.grantId];
              return (
                <TableRow key={e.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <AvatarChip name={emp?.name ?? "?"} size={24} />
                      <span className="font-medium text-[var(--fd-ink)]">{emp?.name ?? "—"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{grant?.grantNo ?? "—"}</TableCell>
                  <TableCell className="text-sm text-[var(--fd-ink-3)]">{e.exerciseDate}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">{e.optionsExercised.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">₹{e.exercisePrice}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">₹{e.fmvOnExerciseDate}</TableCell>
                  <TableCell className="text-sm text-[var(--fd-ink-3)]">{e.paymentMode}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_TONE[e.status]}>{e.status}</Badge>
                  </TableCell>
                  <TableCell>
                    {e.status === "Pending" && (
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => setStatus(e.id, "Approved")}>
                          Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setStatus(e.id, "Rejected")}>
                          Reject
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {exercises.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No exercise requests yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Exercise Request</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>Grant</Label>
              <Select value={form.grantId} onValueChange={(v) => set("grantId", v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select grant" />
                </SelectTrigger>
                <SelectContent>
                  {grants.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.grantNo} — {employeeById[g.employeeId]?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.grantId && (
                <p className="text-xs text-[var(--fd-ink-3)]">
                  Vested & unexercised balance: <span className="font-mono font-semibold">{selectedBalance.toLocaleString("en-IN")}</span>
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ex-date">Exercise Date</Label>
                <Input id="ex-date" type="date" value={form.exerciseDate} onChange={(e) => set("exerciseDate", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ex-options">Options to Exercise</Label>
                <Input
                  id="ex-options"
                  type="number"
                  max={selectedBalance}
                  value={form.optionsExercised}
                  onChange={(e) => set("optionsExercised", e.target.value)}
                />
                {Number(form.optionsExercised) > selectedBalance && (
                  <p className="text-xs text-[var(--ds-red-magic-600)]">Exceeds vested & unexercised balance.</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ex-fmv">FMV on Exercise Date (₹)</Label>
                <Input id="ex-fmv" type="number" value={form.fmvOnExerciseDate} onChange={(e) => set("fmvOnExerciseDate", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Payment Mode</Label>
                <Select value={form.paymentMode} onValueChange={(v) => set("paymentMode", (v ?? "Bank Transfer") as ExerciseEvent["paymentMode"])}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_MODES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={Number(form.optionsExercised) > selectedBalance || !form.optionsExercised}>
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
