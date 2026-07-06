"use client";

import { useState } from "react";
import { Plus, Building2, MapPin, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useCompliance } from "@/lib/compliance-context";
import KpiCard from "@/components/shell/kpi-card";
import { useFormErrors } from "@/hooks/use-form-errors";
import { FieldError } from "@/components/ui/field-error";

const STATE_CODE_MAP: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh",
  "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh",
  "10": "Bihar", "19": "West Bengal", "23": "Madhya Pradesh", "24": "Gujarat", "27": "Maharashtra",
  "29": "Karnataka", "32": "Kerala", "33": "Tamil Nadu", "36": "Telangana", "37": "Andhra Pradesh",
};

const emptyForm = { gstin: "", label: "" };

export default function GstinPage() {
  const { gstins, setGstins, complianceItems } = useCompliance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { errors, validate, clear, reset } = useFormErrors();

  const filingsFor = (gstinId: string) => complianceItems.filter((c) => c.gstinId === gstinId).length;

  const setField = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    clear(key);
  };

  const submit = () => {
    const gstin = form.gstin.trim().toUpperCase();
    const ok = validate({
      gstin: () => {
        if (!gstin) return "GSTIN is required";
        if (gstin.length !== 15) return "GSTIN must be exactly 15 characters";
        return null;
      },
      label: () => (!form.label.trim() ? "Give this GSTIN a label" : null),
    });
    if (!ok) return;

    const code = gstin.slice(0, 2);
    const state = STATE_CODE_MAP[code] ?? "Unknown";
    setGstins((prev) => [
      ...prev,
      { id: `gst-${Date.now()}`, gstin, state, label: form.label.trim(), active: true },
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--fd-ink)]">GSTIN Management</h1>
        <p className="mt-1 text-sm text-[var(--fd-ink-3)]">
          Every GST registration your company holds, across every state you operate in.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total GSTINs" value={gstins.length} icon={Building2} tone="primary" />
        <KpiCard label="States Covered" value={new Set(gstins.map((g) => g.state)).size} icon={MapPin} tone="neutral" />
        <KpiCard label="Active" value={gstins.filter((g) => g.active).length} icon={CheckCircle2} tone="success" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> Add GSTIN
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]" style={{ boxShadow: "var(--fd-elevation-rest)" }}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>GSTIN</TableHead>
              <TableHead>Label</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Filings Tracked</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gstins.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-mono text-sm font-medium text-[var(--fd-brand-primary)]">{g.gstin}</TableCell>
                <TableCell className="font-medium text-[var(--fd-ink)]">{g.label}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{g.state}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{filingsFor(g.id)}</TableCell>
                <TableCell>
                  <Badge variant={g.active ? "success" : "neutral"}>{g.active ? "Active" : "Inactive"}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add GSTIN</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="gstin-number">GSTIN</Label>
              <Input
                id="gstin-number"
                value={form.gstin}
                onChange={(e) => setField("gstin", e.target.value)}
                placeholder="27AAAAA0000A1Z5"
                className="font-mono"
                aria-invalid={!!errors.gstin}
              />
              <FieldError message={errors.gstin} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="gstin-label">Label</Label>
              <Input
                id="gstin-label"
                value={form.label}
                onChange={(e) => setField("label", e.target.value)}
                placeholder="e.g. Pune Branch"
                aria-invalid={!!errors.label}
              />
              <FieldError message={errors.label} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => closeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Add GSTIN</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
