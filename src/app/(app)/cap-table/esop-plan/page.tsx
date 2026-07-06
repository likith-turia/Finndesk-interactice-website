"use client";

import { useState } from "react";
import { Plus, Layers, PieChart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useCaptable } from "@/lib/captable-context";
import KpiCard from "@/components/shell/kpi-card";
import type { EsopPlan } from "@/lib/captable-data";
import { PoolUtilizationChart, GrantMixDonut } from "./esop-plan-charts";
import { useFormErrors } from "@/hooks/use-form-errors";
import { FieldError } from "@/components/ui/field-error";

const FREQUENCIES: EsopPlan["frequency"][] = ["Monthly", "Quarterly", "Annually"];

const emptyForm = {
  name: "",
  code: "",
  classId: "",
  poolSize: "",
  vestingDurationMonths: "48",
  cliffMonths: "12",
  frequency: "Quarterly" as EsopPlan["frequency"],
  expiryYears: "10",
  pteWindowDays: "90",
};

export default function EsopPlanPage() {
  const { esopPlans, setEsopPlans, shareClasses, grants, employees } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { errors, validate, clear, reset } = useFormErrors();
  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const grantedByPlan = (planId: string) =>
    grants
      .filter((g) => g.planId === planId && g.status !== "Declined" && g.status !== "Cancelled")
      .reduce((a, g) => a + g.optionsGranted, 0);

  const totalPool = esopPlans.reduce((a, p) => a + p.poolSize, 0);
  const granted = esopPlans.reduce((a, p) => a + grantedByPlan(p.id), 0);
  const available = totalPool - granted;

  const set = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    clear(key);
  };

  const submit = () => {
    const ok = validate({
      name: () => (!form.name.trim() ? "Plan name is required" : null),
      classId: () => (!form.classId ? "Select an underlying share class" : null),
      poolSize: () => (!form.poolSize || Number(form.poolSize) <= 0 ? "Enter a pool size greater than zero" : null),
    });
    if (!ok) return;

    setEsopPlans((prev) => [
      ...prev,
      {
        id: `esop-${Date.now()}`,
        name: form.name.trim(),
        code: form.code.trim() || `ESOP-${prev.length + 1}`,
        classId: form.classId,
        poolSize: Number(form.poolSize) || 0,
        vestingDurationMonths: Number(form.vestingDurationMonths) || 48,
        cliffMonths: Number(form.cliffMonths) || 12,
        frequency: form.frequency,
        expiryYears: Number(form.expiryYears) || 10,
        pteWindowDays: Number(form.pteWindowDays) || 90,
      },
    ]);
    setForm(emptyForm);
    reset();
    setOpen(false);
  };

  const closeDialog = (v: boolean) => {
    setOpen(v);
    if (!v) {
      setForm(emptyForm);
      reset();
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Pool Size" value={totalPool.toLocaleString("en-IN")} icon={Layers} tone="primary" />
        <KpiCard label="Options Granted" value={granted.toLocaleString("en-IN")} icon={Users} tone="neutral" />
        <KpiCard label="Available in Pool" value={available.toLocaleString("en-IN")} icon={PieChart} tone="success" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> New ESOP Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-5" style={{ boxShadow: "var(--fd-elevation-rest)" }}>
          <h3 className="mb-1 text-sm font-semibold text-[var(--fd-ink)]">Pool utilization</h3>
          <p className="mb-2 text-xs text-[var(--fd-ink-3)]">Available pool as grants are issued over time</p>
          <PoolUtilizationChart plans={esopPlans} grants={grants} />
        </div>
        <div className="rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-5" style={{ boxShadow: "var(--fd-elevation-rest)" }}>
          <h3 className="mb-1 text-sm font-semibold text-[var(--fd-ink)]">Grant mix by department</h3>
          <p className="mb-2 text-xs text-[var(--fd-ink-3)]">Options granted, grouped by employee department</p>
          <GrantMixDonut grants={grants} employees={employees} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {esopPlans.map((plan) => {
          const planGranted = grantedByPlan(plan.id);
          const utilizationPct = plan.poolSize ? Math.round((planGranted / plan.poolSize) * 100) : 0;
          return (
            <div
              key={plan.id}
              className="flex flex-col gap-3 rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-5 shadow-[var(--ds-shadow-sm)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-[var(--fd-ink)]">{plan.name}</h3>
                  <p className="font-mono text-xs text-[var(--fd-ink-4)]">{plan.code}</p>
                </div>
                <Badge variant="purple">{classById[plan.classId]?.name ?? "—"}</Badge>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--fd-ink-3)]">
                  <span>Pool utilization</span>
                  <span className="font-mono">{utilizationPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--ds-neutral-base-100)]">
                  <div
                    className="h-full rounded-full bg-[var(--fd-brand-primary)]"
                    style={{ width: `${utilizationPct}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-xs text-[var(--fd-ink-3)]">
                  {planGranted.toLocaleString("en-IN")} / {plan.poolSize.toLocaleString("en-IN")} options
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--fd-border)] pt-3 text-xs text-[var(--fd-ink-3)]">
                <div>Vesting<div className="font-medium text-[var(--fd-ink)]">{plan.vestingDurationMonths} mo</div></div>
                <div>Cliff<div className="font-medium text-[var(--fd-ink)]">{plan.cliffMonths} mo</div></div>
                <div>Frequency<div className="font-medium text-[var(--fd-ink)]">{plan.frequency}</div></div>
                <div>Expiry<div className="font-medium text-[var(--fd-ink)]">{plan.expiryYears} yrs</div></div>
                <div>PTE Window<div className="font-medium text-[var(--fd-ink)]">{plan.pteWindowDays} days</div></div>
              </div>
            </div>
          );
        })}
        {esopPlans.length === 0 && (
          <div className="col-span-full rounded-[var(--ds-border-radius-large)] border border-dashed border-[var(--fd-border)] bg-[var(--fd-surf)] p-10 text-center text-sm text-[var(--fd-ink-3)]">
            No ESOP plans yet. Create one to start granting options.
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New ESOP Plan</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-name">Plan Name</Label>
                <Input id="plan-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="ESOP 2024" aria-invalid={!!errors.name} />
                <FieldError message={errors.name} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-code">Plan Code</Label>
                <Input id="plan-code" value={form.code} onChange={(e) => set("code", e.target.value)} placeholder="ESOP-2024" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Underlying Share Class</Label>
                <Select value={form.classId} onValueChange={(v) => set("classId", v ?? "")}>
                  <SelectTrigger className="w-full" aria-invalid={!!errors.classId}>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {shareClasses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.classId} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-pool">Pool Size (options)</Label>
                <Input id="plan-pool" type="number" value={form.poolSize} onChange={(e) => set("poolSize", e.target.value)} aria-invalid={!!errors.poolSize} />
                <FieldError message={errors.poolSize} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-vesting">Vesting (months)</Label>
                <Input id="plan-vesting" type="number" value={form.vestingDurationMonths} onChange={(e) => set("vestingDurationMonths", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-cliff">Cliff (months)</Label>
                <Input id="plan-cliff" type="number" value={form.cliffMonths} onChange={(e) => set("cliffMonths", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Frequency</Label>
                <Select value={form.frequency} onValueChange={(v) => set("frequency", (v ?? "Quarterly") as EsopPlan["frequency"])}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FREQUENCIES.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-expiry">Option Expiry (years)</Label>
                <Input id="plan-expiry" type="number" value={form.expiryYears} onChange={(e) => set("expiryYears", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="plan-pte">Post-Termination Exercise (days)</Label>
                <Input id="plan-pte" type="number" value={form.pteWindowDays} onChange={(e) => set("pteWindowDays", e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => closeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Create Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
