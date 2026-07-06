"use client";

import { useState } from "react";
import { MoreHorizontal, Plus, Users, Layers, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCaptable } from "@/lib/captable-context";
import { shareholderShares, holdingPct } from "@/lib/captable-data";
import ShareholderDialog from "./shareholder-dialog";
import KpiCard from "@/components/shell/kpi-card";
import AvatarChip from "@/components/shell/avatar-chip";

const CATEGORY_BADGE_VARIANT: Record<string, "purple" | "blue" | "warning" | "neutral"> = {
  Promoter: "purple",
  "Promoter Group": "purple",
  Institutional: "blue",
  "Non-Institutional": "warning",
  Public: "neutral",
};

export default function ShareholdersPage() {
  const { shareholders, setShareholders, shareClasses } = useCaptable();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<(typeof shareholders)[number] | null>(null);

  const totalShares = shareholders.reduce((a, s) => a + shareholderShares(s), 0);
  const individuals = shareholders.filter((s) => s.type === "Individual").length;
  const corporates = shareholders.length - individuals;

  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (sh: (typeof shareholders)[number]) => {
    setEditing(sh);
    setDialogOpen(true);
  };
  const handleDelete = (id: string) => {
    setShareholders((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Total Shareholders"
          value={shareholders.length}
          sub={`${individuals} individual · ${corporates} corporate`}
          icon={Users}
          tone="primary"
        />
        <KpiCard
          label="Total Shares Held"
          value={totalShares.toLocaleString("en-IN")}
          icon={PieChart}
          tone="success"
        />
        <KpiCard label="Share Classes" value={shareClasses.length} icon={Layers} tone="neutral" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={openAdd}>
          <Plus /> Add Shareholder
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Folio No.</TableHead>
              <TableHead>Shareholder</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="text-right">Shares Held</TableHead>
              <TableHead className="text-right">% Holding</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {shareholders.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{s.folio}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <AvatarChip name={s.name} />
                    <div>
                      <div className="font-medium text-[var(--fd-ink)]">{s.name}</div>
                      <div className="font-mono text-xs text-[var(--fd-ink-4)]">{s.pan}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{s.type}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={CATEGORY_BADGE_VARIANT[s.category] ?? "neutral"}>{s.category}</Badge>
                </TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">
                  {classById[s.classId]?.name ?? "—"}
                </TableCell>
                <TableCell className="text-right font-mono text-sm tabular-nums text-[var(--fd-ink)]">
                  {shareholderShares(s).toLocaleString("en-IN")}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold tabular-nums text-[var(--fd-brand-primary)]">
                  {holdingPct(s, shareholders)}%
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" size="icon-sm">
                          <MoreHorizontal />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(s)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onClick={() => handleDelete(s.id)}>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {shareholders.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No shareholders yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ShareholderDialog open={dialogOpen} onOpenChange={setDialogOpen} editing={editing} />
    </div>
  );
}
