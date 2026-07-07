/**
 * Field — label + input container + error + helper text.
 * The canonical field pattern (finndesk-design-system-7thjuly/reference/14-form-patterns.tsx).
 * Every form in Finndesk (auth, onboarding, Settings, Add Shareholder, etc.) uses this wrapper.
 */

import { Label } from '@/components/ui/label';

export function Field({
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
