import type { ReactNode } from "react";

export default function CapTableLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--fd-ink)]">Captable</h1>
        <p className="mt-1 text-sm text-[var(--fd-ink-3)]">
          Shareholders, share classes, and issuance history for your company.
        </p>
      </div>
      {children}
    </div>
  );
}
