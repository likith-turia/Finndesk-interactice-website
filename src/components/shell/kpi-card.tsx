"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "warning" | "error" | "neutral";

const CHIP_STYLES: Record<Tone, { bg: string; fg: string; line: string }> = {
  primary: { bg: "bg-[var(--ds-background-emphasized)]", fg: "text-[var(--fd-brand-primary)]", line: "var(--fd-brand-primary)" },
  success: { bg: "bg-[var(--ds-background-success)]", fg: "text-[var(--ds-text-success)]", line: "var(--ds-text-success)" },
  warning: { bg: "bg-[var(--ds-background-warning)]", fg: "text-[var(--ds-text-warning)]", line: "var(--ds-text-warning)" },
  error: { bg: "bg-[var(--ds-background-error)]", fg: "text-[var(--ds-text-error)]", line: "var(--ds-text-error)" },
  neutral: { bg: "bg-[var(--ds-neutral-base-100)]", fg: "text-[var(--fd-ink-3)]", line: "var(--fd-ink-4)" },
};

export default function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = "primary",
  critical = false,
  trend,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon: LucideIcon;
  tone?: Tone;
  /** When true (e.g. overdue count > 0), the card gets an urgent outline instead of blending in with the rest of the row. */
  critical?: boolean;
  /** Optional sparkline data (e.g. last 7 days) rendered as a subtle trend behind the sub caption. */
  trend?: number[];
}) {
  const chip = CHIP_STYLES[tone];
  const trendData = trend?.map((v, i) => ({ i, v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      style={{ boxShadow: "var(--fd-elevation-rest)" }}
      className={cn(
        "relative overflow-hidden rounded-[var(--ds-border-radius-large)] border bg-[var(--fd-surf)] p-4",
        critical ? "border-[var(--ds-red-magic-600-alpha-3)]" : "border-[var(--fd-border)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--fd-ink-3)]">{label}</p>
          <p className="mt-1.5 font-numeric text-[28px] leading-none font-semibold tracking-tight tabular-nums text-[var(--fd-ink)]">
            {value}
          </p>
          {sub && <p className="mt-1.5 text-xs text-[var(--fd-ink-4)]">{sub}</p>}
        </div>
        <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-[var(--ds-border-radius-medium)]", chip.bg)}>
          <Icon className={cn("size-4.5", chip.fg)} />
        </div>
      </div>
      {trendData && trendData.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 opacity-70">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chip.line} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={chip.line} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={chip.line} strokeWidth={1.5} fill={`url(#spark-${label})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
