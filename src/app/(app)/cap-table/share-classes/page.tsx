"use client";

import { useState } from "react";
import { Plus, Check } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCaptable } from "@/lib/captable-context";
import { shareholderShares } from "@/lib/captable-data";
import type { ShareClass } from "@/lib/captable-data";

const TYPES: ShareClass["type"][] = ["Equity", "Preference", "Debenture"];

export default function ShareClassesPage() {
  const { shareClasses, setShareClasses, shareholders } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "Equity" as ShareClass["type"], faceValue: "10", issuePrice: "10", voting: true });

  const sharesInClass = (classId: string) =>
    shareholders.filter((s) => s.classId === classId).reduce((a, s) => a + shareholderShares(s), 0);
  const holdersInClass = (classId: string) => shareholders.filter((s) => s.classId === classId).length;

  const submit = () => {
    if (!form.name) return;
    setShareClasses((prev) => [
      ...prev,
      {
        id: `cls-${Date.now()}`,
        name: form.name,
        type: form.type,
        faceValue: Number(form.faceValue) || 0,
        issuePrice: Number(form.issuePrice) || 0,
        voting: form.voting,
      },
    ]);
    setForm({ name: "", type: "Equity", faceValue: "10", issuePrice: "10", voting: true });
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> Add Share Class
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Class Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Face Value</TableHead>
              <TableHead className="text-right">Issue Price</TableHead>
              <TableHead>Voting</TableHead>
              <TableHead className="text-right">Shares Issued</TableHead>
              <TableHead className="text-right">Shareholders</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shareClasses.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium text-[var(--fd-ink)]">{c.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{c.type}</Badge>
                </TableCell>
                <TableCell className="text-right">₹{c.faceValue}</TableCell>
                <TableCell className="text-right font-medium">₹{c.issuePrice}</TableCell>
                <TableCell>
                  {c.voting ? (
                    <Badge variant="success">
                      <Check className="size-3" /> Yes
                    </Badge>
                  ) : (
                    <span className="text-xs text-[var(--fd-ink-4)]">None</span>
                  )}
                </TableCell>
                <TableCell className="text-right font-medium">{sharesInClass(c.id).toLocaleString("en-IN")}</TableCell>
                <TableCell className="text-right text-[var(--fd-ink-3)]">{holdersInClass(c.id)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Share Class</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cls-name">Class Name</Label>
              <Input
                id="cls-name"
                placeholder="e.g. Series B Preference Shares"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as ShareClass["type"] }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cls-fv">Face Value</Label>
                <Input
                  id="cls-fv"
                  type="number"
                  value={form.faceValue}
                  onChange={(e) => setForm((f) => ({ ...f, faceValue: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cls-ip">Issue Price</Label>
                <Input
                  id="cls-ip"
                  type="number"
                  value={form.issuePrice}
                  onChange={(e) => setForm((f) => ({ ...f, issuePrice: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Add Share Class</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
