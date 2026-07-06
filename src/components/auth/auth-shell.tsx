import type { ReactNode } from "react";
import { ShieldCheck, CalendarClock, Building2 } from "lucide-react";

const stats = [
  { icon: Building2, label: "9 modules in one system" },
  { icon: CalendarClock, label: "10 min setup" },
  { icon: ShieldCheck, label: "Verified daily from GSTN & MCA" },
];

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel — hidden below lg */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[var(--fd-brand-navy)] px-12 py-12 lg:flex xl:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 10%, var(--fd-brand-navy-2) 0%, transparent 55%), radial-gradient(circle at 80% 90%, #5266eb33 0%, transparent 50%)",
          }}
        />
        <div className="relative flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--ds-border-radius-medium)] bg-[var(--fd-brand-primary)] text-sm font-bold text-white">
            F
          </div>
          <span className="text-base font-semibold text-white">Finndesk</span>
        </div>

        <div className="relative flex flex-col gap-5">
          <h1 className="max-w-md text-4xl font-bold leading-[1.15] tracking-tight text-white">
            Compliance &amp; finance operations, built for India.
          </h1>
          <p className="max-w-sm text-lg text-white/70">
            Every GSTIN. Every deadline. Zero misses.
          </p>
          <p className="max-w-sm text-sm text-white/50">
            A calendar task ticked off isn&apos;t the same as a verified filing —
            Finndesk checks status directly from GSTN, MCA, and Income Tax portals.
          </p>
        </div>

        <div className="relative flex flex-col gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-2.5 text-sm text-white/70">
                <Icon className="size-4 text-[var(--ds-purple-magic-600,#8da4f5)]" />
                {stat.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col items-center justify-center bg-[var(--fd-canvas)] px-4 py-12 lg:w-1/2">
        <div className="mb-6 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--ds-border-radius-medium)] bg-[var(--fd-brand-primary)] text-sm font-bold text-white">
            F
          </div>
          <span className="text-base font-semibold text-[var(--fd-ink)]">Finndesk</span>
        </div>
        <div className="w-full max-w-sm rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] p-8 shadow-[var(--ds-shadow-md)]">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-[var(--fd-ink-4)]">
          7-day free trial · No credit card required
        </p>
      </div>
    </div>
  );
}
