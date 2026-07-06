"use client";

import { useMemo, useState } from "react";
import { Plus, Users, Briefcase, UserX } from "lucide-react";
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

const NEW_VALUE = "__new__";

const emptyForm = {
  name: "",
  employeeId: "",
  designation: "",
  newDesignation: "",
  department: "",
  newDepartment: "",
  email: "",
  dateOfJoining: "",
};

export default function EmployeesPage() {
  const { employees, setEmployees } = useCaptable();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const designations = useMemo(
    () => Array.from(new Set(employees.map((e) => e.designation).filter(Boolean))),
    [employees]
  );
  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department).filter(Boolean))),
    [employees]
  );

  const active = employees.filter((e) => !e.dateOfTermination).length;
  const terminated = employees.length - active;

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const designation = form.designation === NEW_VALUE ? form.newDesignation.trim() : form.designation;
    const department = form.department === NEW_VALUE ? form.newDepartment.trim() : form.department;
    if (!form.name.trim() || !designation || !department || !form.dateOfJoining) return;
    setEmployees((prev) => [
      ...prev,
      {
        id: `emp-${Date.now()}`,
        employeeId: form.employeeId.trim() || `EMP-${String(prev.length + 1).padStart(3, "0")}`,
        name: form.name.trim(),
        designation,
        department,
        email: form.email.trim(),
        dateOfJoining: form.dateOfJoining,
      },
    ]);
    setForm(emptyForm);
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Employees" value={employees.length} icon={Users} tone="primary" />
        <KpiCard label="Active" value={active} icon={Briefcase} tone="success" />
        <KpiCard label="Exited" value={terminated} icon={UserX} tone="neutral" />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus /> Add Employee
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Date of Joining</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-mono text-xs text-[var(--fd-brand-primary)]">{e.employeeId}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <AvatarChip name={e.name} size={24} />
                    <span className="font-medium text-[var(--fd-ink)]">{e.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{e.designation}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{e.department}</TableCell>
                <TableCell className="text-sm text-[var(--fd-ink-3)]">{e.dateOfJoining}</TableCell>
                <TableCell>
                  <Badge variant={e.dateOfTermination ? "neutral" : "success"}>
                    {e.dateOfTermination ? "Exited" : "Active"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-[var(--fd-ink-3)]">
                  No employees yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Employee</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emp-name">Name</Label>
                <Input id="emp-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emp-id">Employee ID (optional)</Label>
                <Input id="emp-id" value={form.employeeId} onChange={(e) => set("employeeId", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Designation</Label>
                <Select value={form.designation} onValueChange={(v) => set("designation", v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select or add" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NEW_VALUE}>+ New designation</SelectItem>
                    {designations.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.designation === NEW_VALUE && (
                  <Input
                    className="mt-1.5"
                    placeholder="New designation name"
                    value={form.newDesignation}
                    onChange={(e) => set("newDesignation", e.target.value)}
                  />
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Department</Label>
                <Select value={form.department} onValueChange={(v) => set("department", v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select or add" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NEW_VALUE}>+ New department</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.department === NEW_VALUE && (
                  <Input
                    className="mt-1.5"
                    placeholder="New department name"
                    value={form.newDepartment}
                    onChange={(e) => set("newDepartment", e.target.value)}
                  />
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emp-email">Email</Label>
                <Input id="emp-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emp-doj">Date of Joining</Label>
                <Input id="emp-doj" type="date" value={form.dateOfJoining} onChange={(e) => set("dateOfJoining", e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Add Employee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
