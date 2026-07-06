import { cn } from "@/lib/utils";

export default function SyncPill({ label, tone = "success" }: { label: string; tone?: "success" | "neutral" }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--fd-border)] px-2.5 py-1 text-xs text-[var(--fd-ink-3)]">
      <span
        className={cn(
          "size-1.5 rounded-full",
          tone === "success" ? "bg-[var(--ds-icon-success)]" : "bg-[var(--fd-ink-4)]"
        )}
      />
      {label}
    </span>
  );
}
