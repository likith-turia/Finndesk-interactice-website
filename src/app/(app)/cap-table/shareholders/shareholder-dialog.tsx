"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useCaptable } from "@/lib/captable-context";
import type { Shareholder } from "@/lib/captable-data";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Shareholder | null;
};

const TYPES: Shareholder["type"][] = ["Individual", "Corporate", "Trust", "HUF", "NRI"];
const CATEGORIES: Shareholder["category"][] = [
  "Promoter",
  "Promoter Group",
  "Institutional",
  "Non-Institutional",
  "Public",
];

const EMPTY = {
  name: "",
  type: "Individual" as Shareholder["type"],
  category: "Public" as Shareholder["category"],
  pan: "",
  email: "",
  mobile: "",
  classId: "",
  shares: "",
  price: "",
};

export default function ShareholderDialog({ open, onOpenChange, editing }: Props) {
  const { shareholders, setShareholders, shareClasses } = useCaptable();
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        type: editing.type,
        category: editing.category,
        pan: editing.pan,
        email: editing.email,
        mobile: editing.mobile,
        classId: editing.classId,
        shares: String(editing.allotments.reduce((a, x) => a + x.shares, 0)),
        price: String(editing.allotments[0]?.price ?? ""),
      });
    } else {
      setForm({ ...EMPTY, classId: shareClasses[0]?.id ?? "" });
    }
  }, [editing, open, shareClasses]);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    if (!form.name || !form.classId) return;
    const shares = Number(form.shares) || 0;
    const price = Number(form.price) || 0;

    if (editing) {
      setShareholders((prev) =>
        prev.map((s) =>
          s.id === editing.id
            ? {
                ...s,
                name: form.name,
                type: form.type,
                category: form.category,
                pan: form.pan,
                email: form.email,
                mobile: form.mobile,
                classId: form.classId,
                allotments: [{ certNo: s.allotments[0]?.certNo ?? "SC-NEW", shares, price, date: s.allotments[0]?.date ?? new Date().toISOString().slice(0, 10) }],
              }
            : s
        )
      );
    } else {
      const nextFolio = `SH-${String(shareholders.length + 1).padStart(4, "0")}`;
      setShareholders((prev) => [
        ...prev,
        {
          id: `sh-${Date.now()}`,
          folio: nextFolio,
          name: form.name,
          type: form.type,
          category: form.category,
          pan: form.pan,
          email: form.email,
          mobile: form.mobile,
          classId: form.classId,
          allotments: shares > 0 ? [{ certNo: `SC-${Date.now()}`, shares, price, date: new Date().toISOString().slice(0, 10) }] : [],
        },
      ]);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Shareholder" : "Add Shareholder"}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="sh-name">Name</Label>
            <Input id="sh-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(v) => set("type", v as Shareholder["type"])}>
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
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => set("category", v as Shareholder["category"])}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sh-pan">PAN</Label>
            <Input id="sh-pan" value={form.pan} onChange={(e) => set("pan", e.target.value.toUpperCase())} maxLength={10} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Share Class</Label>
            <Select value={form.classId} onValueChange={(v) => set("classId", v ?? "")}>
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
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sh-email">Email</Label>
            <Input id="sh-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sh-mobile">Mobile</Label>
            <Input id="sh-mobile" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sh-shares">Shares Held</Label>
            <Input id="sh-shares" type="number" value={form.shares} onChange={(e) => set("shares", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sh-price">Price / Share</Label>
            <Input id="sh-price" type="number" value={form.price} onChange={(e) => set("price", e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>{editing ? "Save Changes" : "Add Shareholder"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
