/**
 * FORM PATTERNS — Canonical drawer form
 * ======================================
 *
 * The "Add Filing" drawer as the canonical form pattern.
 * Every form in Finndesk (Add Shareholder, Create Grant,
 * Invite Team Member, etc.) inherits from this shape.
 *
 * Uses shadcn primitives:
 * - Sheet (drawer container)
 * - Form (react-hook-form + zod resolver)
 * - Input, Select, RadioGroup, Textarea (fields)
 * - Button (actions)
 *
 * Route example: opened from /compliance page via state
 * Place at: components/forms/add-filing-drawer.tsx
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ENTITIES, USERS, type FilingType } from '@/data/sample-data';

// ═══════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════

type AddFilingDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (filing: { type: string; entity: string; period: string }) => void;
};

type FormState = {
  filingType: FilingType | '';
  entity: string;
  gstin: string;
  period: string;
  dueDate: string;
  assignedTo: string;
  filingFrequency: 'monthly' | 'quarterly' | 'annual';
  notes: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_STATE: FormState = {
  filingType: '',
  entity: '',
  gstin: '',
  period: '',
  dueDate: '',
  assignedTo: '',
  filingFrequency: 'monthly',
  notes: '',
};

export function AddFilingDrawer({ open, onOpenChange, onSuccess }: AddFilingDrawerProps) {
  const [form, setForm] = React.useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  const selectedEntity = ENTITIES.find((e) => e.id === form.entity);
  const availableGstins = selectedEntity?.gstins ?? [];
  const requiresGstin =
    form.filingType.startsWith('GSTR') || form.filingType === 'GSTR-9';

  // ─── Validation ─────────────────────────────────────────────
  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.filingType) next.filingType = 'Select a filing type';
    if (!form.entity) next.entity = 'Select an entity';
    if (requiresGstin && !form.gstin) next.gstin = 'Select a GSTIN';
    if (!form.period.trim()) next.period = 'Enter a period';
    if (!form.dueDate) next.dueDate = 'Enter a due date';
    if (!form.assignedTo) next.assignedTo = 'Assign to a teammate';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // ─── Submit ─────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 450)); // simulate async
    setSubmitting(false);

    toast.success('Filing added', {
      description: `${form.filingType} · ${form.period} · ${selectedEntity?.displayName}`,
    });
    onSuccess?.({
      type: form.filingType,
      entity: form.entity,
      period: form.period,
    });

    setForm(INITIAL_STATE);
    setErrors({});
    onOpenChange(false);
  }

  // ─── Reset on close ─────────────────────────────────────────
  React.useEffect(() => {
    if (!open) {
      setErrors({});
    }
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[480px] sm:max-w-[480px] p-0 flex flex-col bg-card border-l-hairline-strong"
      >
        {/* ─── Header ────────────────────────────────────────── */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-hairline flex-shrink-0">
          <SheetTitle className="text-[18px] font-medium text-primary tracking-[-0.008em]">
            Add filing
          </SheetTitle>
          <SheetDescription className="text-[13px] text-tertiary">
            Track a new compliance filing across your entities.
          </SheetDescription>
        </SheetHeader>

        {/* ─── Body (scrollable) ─────────────────────────────── */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Section 1 — Filing type */}
            <FormSection title="Filing details">
              <Field label="Filing type" error={errors.filingType} required>
                <Select
                  value={form.filingType}
                  onValueChange={(v) => setForm({ ...form, filingType: v as FilingType })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select filing type" />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      [
                        'GSTR-1',
                        'GSTR-3B',
                        'GSTR-9',
                        'TDS 26Q',
                        'TDS 24Q',
                        'Income Tax Return',
                        'MCA AOC-4',
                        'MCA MGT-7',
                        'PF ECR',
                      ] as FilingType[]
                    ).map((t) => (
                      <SelectItem key={t} value={t}>
                        <span className="font-mono">{t}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Period" error={errors.period} required>
                <Input
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                  placeholder="e.g., Jun 2026 or Q1 FY26-27"
                  className="font-mono"
                />
              </Field>

              <Field label="Frequency">
                <RadioGroup
                  value={form.filingFrequency}
                  onValueChange={(v) =>
                    setForm({ ...form, filingFrequency: v as FormState['filingFrequency'] })
                  }
                  className="flex gap-4"
                >
                  {(['monthly', 'quarterly', 'annual'] as const).map((freq) => (
                    <label
                      key={freq}
                      className="flex items-center gap-2 text-[13px] text-primary cursor-pointer"
                    >
                      <RadioGroupItem value={freq} />
                      <span className="capitalize">{freq}</span>
                    </label>
                  ))}
                </RadioGroup>
              </Field>
            </FormSection>

            {/* Section 2 — Entity + GSTIN */}
            <FormSection title="Entity">
              <Field label="Entity" error={errors.entity} required>
                <Select
                  value={form.entity}
                  onValueChange={(v) => setForm({ ...form, entity: v, gstin: '' })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select entity" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENTITIES.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        <span className="flex flex-col">
                          <span>{e.displayName}</span>
                          <span className="text-[11px] text-tertiary font-mono">
                            {e.entityType} · {e.addressCity}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {requiresGstin && (
                <Field
                  label="GSTIN"
                  error={errors.gstin}
                  required
                  helperText="Select which GSTIN this filing applies to."
                >
                  <Select
                    value={form.gstin}
                    onValueChange={(v) => setForm({ ...form, gstin: v })}
                    disabled={!form.entity}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue
                        placeholder={
                          form.entity ? 'Select GSTIN' : 'Select entity first'
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGstins.map((g) => (
                        <SelectItem key={g.gstin} value={g.gstin}>
                          <span className="flex flex-col">
                            <span className="font-mono text-[12px]">{g.gstin}</span>
                            <span className="text-[11px] text-tertiary">
                              {g.state} · {g.stateCode}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </FormSection>

            {/* Section 3 — Timing + Assignment */}
            <FormSection title="Timing & ownership">
              <Field label="Due date" error={errors.dueDate} required>
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="font-mono"
                />
              </Field>

              <Field label="Assigned to" error={errors.assignedTo} required>
                <Select
                  value={form.assignedTo}
                  onValueChange={(v) => setForm({ ...form, assignedTo: v })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Assign to a teammate" />
                  </SelectTrigger>
                  <SelectContent>
                    {USERS.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        <span className="flex items-center gap-2">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-medium"
                            style={{ background: u.avatarColor }}
                          >
                            {u.avatarInitials}
                          </div>
                          <span className="flex flex-col">
                            <span>{u.name}</span>
                            <span className="text-[10px] text-tertiary">{u.role}</span>
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FormSection>

            {/* Section 4 — Optional notes */}
            <FormSection title="Notes (optional)">
              <Field label="Internal notes">
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Anything the assignee should know…"
                  rows={3}
                  className="resize-none"
                />
              </Field>
            </FormSection>
          </div>

          {/* ─── Footer (sticky) ─────────────────────────────── */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-hairline bg-card flex-shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add filing'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

// ═══════════════════════════════════════════════════════════════
// FORM PRIMITIVES — reusable inside every form
// Extract to components/forms/form-primitives.tsx if reused often.
// ═══════════════════════════════════════════════════════════════

/**
 * FormSection — groups related fields under an eyebrow label.
 */
function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="eyebrow mb-3">{title}</div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

/**
 * Field — label + input container + error + helper text.
 * The canonical field pattern.
 */
function Field({
  label,
  required,
  error,
  helperText,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[12px] font-medium text-secondary flex items-center gap-1">
        {label}
        {required && <span className="text-overdue font-normal">*</span>}
      </Label>
      {children}
      {error ? (
        <div className="text-[11px] text-overdue mt-1">{error}</div>
      ) : helperText ? (
        <div className="text-[11px] text-tertiary mt-1">{helperText}</div>
      ) : null}
    </div>
  );
}

/*
 * ─── USAGE ───────────────────────────────────────────────────
 *
 * In the compliance dashboard page:
 *
 * const [drawerOpen, setDrawerOpen] = useState(false);
 *
 * <Button onClick={() => setDrawerOpen(true)}>Add filing</Button>
 *
 * <AddFilingDrawer
 *   open={drawerOpen}
 *   onOpenChange={setDrawerOpen}
 *   onSuccess={(f) => { /* update local state * / }}
 * />
 *
 * ─── OTHER FORMS INHERIT THIS SHAPE ──────────────────────────
 *
 * "Add shareholder": name + type + share class + quantity + entry date + email
 * "Create grant": grantee + plan + quantity + exercise price + grant date + vesting terms
 * "Invite team member": email + role + entity access (multi-select)
 *
 * Same structure: FormSection groups, Field wrapper, sticky footer with Cancel + Submit.
 * Sheet width 480px default. 600px for grant detail with vesting preview.
 */
