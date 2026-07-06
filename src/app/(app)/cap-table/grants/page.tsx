"use client";

import { useState } from "react";
import { Plus, Award, Layers, Users } from "lucide-react";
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
import KpiCard from "@/components/shell/kpi-card";
import AvatarChip from "@/components/shell/avatar-chip";
import type { Grant } from "@/lib/captable-data";

const STATUS_TONE: Record<Grant["status"], "neutral" | "purple" | "success" | "error"> = {
  Draft: "neutral",
  Issued: "purple",
  Accepted: "success",
  Declined: "error",
  Cancelled: "error",
};

const emptyForm = {
  employeeId: "",
  planId: "",
  grantDate: "",
  optionsGranted: "",
  exercisePrice: "",
  fmvOnGrantDate: "",
};

export default function GrantsPage() {
  const { grants, setGrants, employees, esopPlans } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const planById = Object.fromEntries(esopPlans.map((p) => [p.id, p]));

  const totalGrants = grants.length;
  const totalOptions = grants.reduce((a, g) => a + g.optionsGranted, 0);
  const employeesGranted = new Set(grants.map((g) => g.employeeId)).size;

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const plan = esopPlans.find((p) => p.id === form.planId);
    if (!form.employeeId || !plan || !form.grantDate || !form.optionsGranted) return;
    setGrants((prev) => [
      ...prev,
      {
        id: `grant-${Date.now()}`,
        grantNo: `GR-${String(prev.length + 1).padStart(4, "0")}`,
        employeeId: form.employeeId,
        planId: plan.id,
        grantDate: form.grantDate,
        optionsGranted: Number(form.optionsGranted) || 0,
        exercisePrice: Number(form.exercisePrice) || 0,
        fmvOnGrantDate: Number(form.fmvOnGrantDate) || 0,
        vestingDurationMonths: plan.vestingDurationMonths,
        cliffMonths: plan.cliffMonths,
        frequency: plan.frequency,
        status: "Issued",
      },
    ]);
    setForm(emptyForm);
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Grants" value={totalGrants} icon={Award} tone="primary" />
        <KpiCard label="Options Granted" value={totalOptions.toLocaleString("en-IN")} icon={Layers} tone="success" />
        <KpiCard label="Employees Granted" value={employeesGranted} icon={Users} tone="neutral" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)} disabled={employees.length === 0 || esopPlans.length === 0}>
          <Plus /> New Grant
        </Button>
      </div>

      {(employees.length === 0 || esopPlans.length === 0) && (
        <p className="text-xs text-[var(--fd-ink-3)]">
          Add at least one employee and one ESOP plan before issuing grants.
        </p>
      )}

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Grant No.</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Grant Date</TableHead>
              <TableHead className="text-right">Options</TableHead>
              <TableHead className="text-right">Exercise Price</TableHead>
              <TableHead className="text-right">FMV</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {grants.map((g) => {
              const emp = employeeById[g.employeeId];
              return (
                <TableRow key={g.id}>
                  <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{g.grantNo}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <AvatarChip name={emp?.name ?? "?"} size={24} />
                      <span className="font-medium text-[var(--fd-ink)]">{emp?.name ?? "—"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-[var(--fd-ink-3)]">{planById[g.planId]?.name ?? "—"}</TableCell>
                  <TableCell className="text-sm text-[var(--fd-ink-3)]">{g.grantDate}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">{g.optionsGranted.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">₹{g.exercisePrice}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">₹{g.fmvOnGrantDate}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_TONE[g.status]}>{g.status}</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
            {grants.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No grants issued yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Grant</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Employee</Label>
                <Select value={form.employeeId} onValueChange={(v) => set("employeeId", v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>ESOP Plan</Label>
                <Select value={form.planId} onValueChange={(v) => set("planId", v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {esopPlans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="grant-date">Grant Date</Label>
                <Input id="grant-date" type="date" value={form.grantDate} onChange={(e) => set("grantDate", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="grant-options">Options Granted</Label>
                <Input id="grant-options" type="number" value={form.optionsGranted} onChange={(e) => set("optionsGranted", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="grant-price">Exercise Price (₹)</Label>
                <Input id="grant-price" type="number" value={form.exercisePrice} onChange={(e) => set("exercisePrice", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="grant-fmv">FMV on Grant Date (₹)</Label>
                <Input id="grant-fmv" type="number" value={form.fmvOnGrantDate} onChange={(e) => set("fmvOnGrantDate", e.target.value)} />
              </div>
            </div>
            <p className="text-xs text-[var(--fd-ink-3)]">
              Vesting terms are inherited from the selected plan and will drive the Vesting schedule (Phase 6).
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Issue Grant</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
