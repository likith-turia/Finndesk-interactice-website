"use client";

import { useState } from "react";
import { Plus, FileStack, Layers, Banknote } from "lucide-react";
import KpiCard from "@/components/shell/kpi-card";
import AvatarChip from "@/components/shell/avatar-chip";
import Money from "@/components/shell/money";
import { Button } from "@/components/ui/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCaptable } from "@/lib/captable-context";

export default function IssuancesPage() {
  const { issuances, setIssuances, shareholders, shareClasses } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ date: "", classId: "", shareholderId: "", shares: "", price: "" });

  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const lineItems = issuances.flatMap((iss) =>
    iss.allottees.map((a, idx) => ({
      key: `${iss.id}-${idx}`,
      issuanceNo: iss.issuanceNo,
      date: iss.date,
      classId: iss.classId,
      ...a,
    }))
  );

  const totalShares = lineItems.reduce((a, l) => a + l.shares, 0);
  const totalAmount = lineItems.reduce((a, l) => a + l.shares * l.price, 0);

  const submit = () => {
    const shareholder = shareholders.find((s) => s.id === form.shareholderId);
    if (!shareholder || !form.classId || !form.shares) return;
    const shares = Number(form.shares) || 0;
    const price = Number(form.price) || 0;
    setIssuances((prev) => [
      ...prev,
      {
        id: `iss-${Date.now()}`,
        issuanceNo: `ALT-${String(prev.length + 1).padStart(4, "0")}`,
        date: form.date || new Date().toISOString().slice(0, 10),
        classId: form.classId,
        allottees: [
          {
            shareholderId: shareholder.id,
            name: shareholder.name,
            shares,
            price,
            certNo: `SC-${Date.now()}`,
          },
        ],
      },
    ]);
    setForm({ date: "", classId: "", shareholderId: "", shares: "", price: "" });
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Issuances" value={issuances.length} icon={FileStack} tone="primary" />
        <KpiCard
          label="Total Shares Allotted"
          value={totalShares.toLocaleString("en-IN")}
          icon={Layers}
          tone="success"
        />
        <KpiCard
          label="Total Amount Raised"
          value={<Money amount={totalAmount} />}
          icon={Banknote}
          tone="neutral"
        />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> Add Issuance
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Allotment</TableHead>
              <TableHead>Shareholder</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Shares</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Certificate No.</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lineItems.map((l) => (
              <TableRow key={l.key}>
                <TableCell className="font-mono text-xs font-medium text-[var(--fd-brand-primary)]">
                  {l.issuanceNo}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <AvatarChip name={l.name} size={24} />
                    <span className="font-medium text-[var(--fd-ink)]">{l.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{classById[l.classId]?.name ?? "—"}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{l.date}</TableCell>
                <TableCell className="text-right font-mono text-sm tabular-nums">
                  {l.shares.toLocaleString("en-IN")}
                </TableCell>
                <TableCell className="text-right font-mono text-sm tabular-nums">
                  <Money amount={l.price} />
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                  <Money amount={l.shares * l.price} />
                </TableCell>
                <TableCell className="font-mono text-xs text-[var(--fd-ink-4)]">{l.certNo}</TableCell>
              </TableRow>
            ))}
            {lineItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No issuances yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Issuance</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>Shareholder</Label>
              <Select value={form.shareholderId} onValueChange={(v) => setForm((f) => ({ ...f, shareholderId: v ?? "" }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select shareholder" />
                </SelectTrigger>
                <SelectContent>
                  {shareholders.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Share Class</Label>
              <Select value={form.classId} onValueChange={(v) => setForm((f) => ({ ...f, classId: v ?? "" }))}>
                <SelectTrigger className="w-full">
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
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="iss-date">Date</Label>
                <Input id="iss-date" type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="iss-shares">Shares</Label>
                <Input id="iss-shares" type="number" value={form.shares} onChange={(e) => setForm((f) => ({ ...f, shares: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="iss-price">Price</Label>
                <Input id="iss-price" type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Add Issuance</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
