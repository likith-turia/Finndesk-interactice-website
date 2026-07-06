"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { cn } from "@/lib/utils";
import AvatarChip from "@/components/shell/avatar-chip";

const STEPS = ["Select Certificate", "Transfer Details", "Review & Confirm"];

export default function TransferWizard({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { shareholders, shareClasses, addTransfer } = useCaptable();
  const classById = Object.fromEntries(shareClasses.map((c) => [c.id, c]));

  const [step, setStep] = useState(0);
  const [fromShareholderId, setFromShareholderId] = useState("");
  const [certNo, setCertNo] = useState("");
  const [toShareholderId, setToShareholderId] = useState("");
  const [newHolderName, setNewHolderName] = useState("");
  const [shares, setShares] = useState("");
  const [value, setValue] = useState("");
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const fromHolder = shareholders.find((s) => s.id === fromShareholderId);
  const cert = fromHolder?.allotments.find((a) => a.certNo === certNo);
  const isNewHolder = toShareholderId === "__new__";
  const toHolder = shareholders.find((s) => s.id === toShareholderId);

  const reset = () => {
    setStep(0);
    setFromShareholderId("");
    setCertNo("");
    setToShareholderId("");
    setNewHolderName("");
    setShares("");
    setValue("");
    setDate("");
    setRemarks("");
  };

  const close = () => {
    onOpenChange(false);
    reset();
  };

  const sharesNum = Number(shares) || 0;
  const canProceedStep0 = !!cert;
  const canProceedStep1 =
    sharesNum > 0 && cert && sharesNum <= cert.shares && date && (isNewHolder ? newHolderName.trim() : toShareholderId);

  const remainingAfter = cert ? cert.shares - sharesNum : 0;

  const confirm = () => {
    if (!cert || !fromHolder) return;
    addTransfer({
      fromShareholderId: fromHolder.id,
      toShareholderId: isNewHolder ? `sh-${Date.now()}` : toShareholderId,
      toName: isNewHolder ? newHolderName.trim() : toHolder?.name,
      classId: fromHolder.classId,
      originalCertNo: cert.certNo,
      shares: sharesNum,
      value: Number(value) || 0,
      date,
      remarks: remarks || undefined,
    });
    close();
  };

  const availableCerts = useMemo(() => fromHolder?.allotments ?? [], [fromHolder]);

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(v) : close())}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>New Transfer</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 py-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  i < step
                    ? "bg-[var(--fd-brand-teal)] text-white"
                    : i === step
                      ? "bg-[var(--fd-brand-primary)] text-white"
                      : "bg-[var(--ds-neutral-base-100)] text-[var(--fd-ink-3)]"
                )}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  i === step ? "text-[var(--fd-ink)]" : "text-[var(--fd-ink-3)]"
                )}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && <div className="h-px flex-1 bg-[var(--fd-border)]" />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>Shareholder</Label>
              <Select
                value={fromShareholderId}
                onValueChange={(v) => {
                  setFromShareholderId(v ?? "");
                  setCertNo("");
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select current holder" />
                </SelectTrigger>
                <SelectContent>
                  {shareholders.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} · {s.folio}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {fromHolder && (
              <div className="flex flex-col gap-1.5">
                <Label>Certificate</Label>
                <Select value={certNo} onValueChange={(v) => setCertNo(v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select certificate to transfer" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCerts.map((a) => (
                      <SelectItem key={a.certNo} value={a.certNo}>
                        {a.certNo} — {a.shares.toLocaleString("en-IN")} shares ({classById[fromHolder.classId]?.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}

        {step === 1 && cert && fromHolder && (
          <div className="flex flex-col gap-4 py-2">
            <div className="rounded-[var(--ds-border-radius-medium)] border border-[var(--fd-border)] bg-[var(--ds-neutral-base-100)] p-3 text-sm">
              <span className="font-mono text-[var(--fd-brand-primary)]">{cert.certNo}</span> holds{" "}
              <span className="font-mono font-semibold">{cert.shares.toLocaleString("en-IN")}</span> shares of{" "}
              {classById[fromHolder.classId]?.name}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Transfer To</Label>
              <Select value={toShareholderId} onValueChange={(v) => setToShareholderId(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select shareholder or add new" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__new__">+ New shareholder</SelectItem>
                  {shareholders
                    .filter((s) => s.id !== fromHolder.id)
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} · {s.folio}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {isNewHolder && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new-holder-name">New Shareholder Name</Label>
                <Input id="new-holder-name" value={newHolderName} onChange={(e) => setNewHolderName(e.target.value)} />
              </div>
            )}
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tr-shares">Shares to transfer</Label>
                <Input id="tr-shares" type="number" max={cert.shares} value={shares} onChange={(e) => setShares(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tr-value">Transfer value (₹)</Label>
                <Input id="tr-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tr-date">Date</Label>
                <Input id="tr-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
            {sharesNum > cert.shares && (
              <p className="text-xs text-[var(--ds-red-magic-600)]">Cannot exceed {cert.shares.toLocaleString("en-IN")} shares on this certificate.</p>
            )}
            {sharesNum > 0 && sharesNum <= cert.shares && (
              <p className="text-xs text-[var(--fd-ink-3)]">
                {remainingAfter > 0
                  ? `${fromHolder.name} retains ${remainingAfter.toLocaleString("en-IN")} shares on a new certificate.`
                  : `Certificate ${cert.certNo} will be fully transferred and closed.`}
              </p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tr-remarks">Remarks (optional)</Label>
              <Textarea id="tr-remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={2} />
            </div>
          </div>
        )}

        {step === 2 && cert && fromHolder && (
          <div className="flex flex-col gap-3 py-2 text-sm">
            <div className="flex items-center justify-between rounded-[var(--ds-border-radius-medium)] border border-[var(--fd-border)] p-3">
              <div className="flex items-center gap-2">
                <AvatarChip name={fromHolder.name} size={24} />
                <span>{fromHolder.name}</span>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--fd-ink-4)]" />
              <div className="flex items-center gap-2">
                <AvatarChip name={isNewHolder ? newHolderName : toHolder?.name ?? ""} size={24} />
                <span>{isNewHolder ? newHolderName : toHolder?.name}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[var(--fd-ink-3)]">
              <div>Class<div className="font-medium text-[var(--fd-ink)]">{classById[fromHolder.classId]?.name}</div></div>
              <div>Original Cert.<div className="font-mono text-[var(--fd-ink)]">{cert.certNo}</div></div>
              <div>Shares<div className="font-mono font-semibold text-[var(--fd-ink)]">{sharesNum.toLocaleString("en-IN")}</div></div>
              <div>Value<div className="font-mono text-[var(--fd-ink)]">₹{(Number(value) || 0).toLocaleString("en-IN")}</div></div>
              <div>Date<div className="text-[var(--fd-ink)]">{date}</div></div>
            </div>
            {remarks && <div className="text-[var(--fd-ink-3)]">Remarks: <span className="text-[var(--fd-ink)]">{remarks}</span></div>}
          </div>
        )}

        <DialogFooter>
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          )}
          {step < 2 && (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 ? !canProceedStep0 : !canProceedStep1}
            >
              Next
            </Button>
          )}
          {step === 2 && <Button onClick={confirm}>Confirm Transfer</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
