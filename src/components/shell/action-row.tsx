import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ActionTone } from "@/lib/actionables-data";

const RAIL: Record<ActionTone, string> = {
  error: "bg-[var(--ds-red-magic-600)]",
  warning: "bg-[var(--ds-orange-magic-700,#a44200)]",
  success: "bg-[var(--fd-brand-teal)]",
  neutral: "bg-[var(--ds-icon-tertiary)]",
};

const MODULE_LABEL_COLOR: Record<ActionTone, string> = {
  error: "text-[var(--ds-text-error)]",
  warning: "text-[var(--ds-text-warning)]",
  success: "text-[var(--ds-text-success)]",
  neutral: "text-[var(--fd-ink-4)]",
};

function relativeDay(dateStr: string): string {
  const diff = Math.round((new Date(dateStr).getTime() - Date.now()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  return `in ${diff}d`;
}

export default function ActionRow({
  module,
  title,
  subtitle,
  date,
  tone,
  href,
}: {
  module: string;
  title: string;
  subtitle: string;
  date: string;
  tone: ActionTone;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-stretch gap-3 border-b border-[var(--fd-border)] py-3 pl-3 pr-4 transition-colors last:border-b-0 hover:bg-[var(--ds-neutral-base-100)]"
    >
      <span className={cn("w-[3px] shrink-0 rounded-full", RAIL[tone])} />
      <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className={cn("text-[10px] font-semibold uppercase tracking-wide", MODULE_LABEL_COLOR[tone])}>{module}</span>
          </div>
          <p className="truncate text-sm font-medium text-[var(--fd-ink)] group-hover:text-[var(--fd-brand-primary)]">{title}</p>
          <p className="truncate text-xs text-[var(--fd-ink-3)]">{subtitle}</p>
        </div>
        <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-[var(--fd-ink-3)]">{relativeDay(date)}</span>
      </div>
    </Link>
  );
}
