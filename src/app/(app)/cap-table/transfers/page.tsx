"use client";

import { useState } from "react";
import { Plus, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import TransferWizard from "./transfer-wizard";

export default function TransfersPage() {
  const { transfers, shareClasses } = useCaptable();
  const [open, setOpen] = useState(false);
  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const totalShares = transfers.reduce((a, t) => a + t.shares, 0);
  const totalValue = transfers.reduce((a, t) => a + t.value, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Transfers" value={transfers.length} icon={ArrowRightLeft} tone="primary" />
        <KpiCard label="Shares Transferred" value={totalShares.toLocaleString("en-IN")} icon={ArrowRightLeft} tone="success" />
        <KpiCard label="Total Value" value={`₹${totalValue.toLocaleString("en-IN")}`} icon={ArrowRightLeft} tone="neutral" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> New Transfer
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="text-right">Shares</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Cert. No.</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transfers.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{t.date}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <AvatarChip name={t.fromName} size={24} />
                    <span className="font-medium text-[var(--fd-ink)]">{t.fromName}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <AvatarChip name={t.toName} size={24} />
                    <span className="font-medium text-[var(--fd-ink)]">{t.toName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{classById[t.classId]?.name ?? "—"}</TableCell>
                <TableCell className="text-right font-mono text-sm tabular-nums">{t.shares.toLocaleString("en-IN")}</TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                  ₹{t.value.toLocaleString("en-IN")}
                </TableCell>
                <TableCell className="font-mono text-xs text-[var(--fd-ink-4)]">{t.newCertNo}</TableCell>
              </TableRow>
            ))}
            {transfers.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No transfers yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <TransferWizard open={open} onOpenChange={setOpen} />
    </div>
  );
}
