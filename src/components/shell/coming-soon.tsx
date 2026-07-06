import type { LucideIcon } from "lucide-react";

export default function ComingSoon({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)] px-6 py-16 text-center shadow-[var(--ds-shadow-sm)]">
      <div className="flex size-12 items-center justify-center rounded-[var(--ds-border-radius-medium)] bg-[var(--ds-background-emphasized)]">
        <Icon className="size-6 text-[var(--fd-brand-primary)]" />
      </div>
      <h1 className="text-lg font-semibold text-[var(--fd-ink)]">{title}</h1>
      <p className="max-w-sm text-sm text-[var(--fd-ink-3)]">{description}</p>
      <span className="mt-1 rounded-full bg-[var(--ds-background-emphasized)] px-3 py-1 text-xs font-semibold text-[var(--fd-brand-primary)]">
        Coming soon
      </span>
    </div>
  );
}
