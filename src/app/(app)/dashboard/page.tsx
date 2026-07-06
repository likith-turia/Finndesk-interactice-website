"use client";

import { useMemo } from "react";
import { useCaptable } from "@/lib/captable-context";
import { useCompliance } from "@/lib/compliance-context";
import { buildActionFeed } from "@/lib/actionables-data";
import ActionRow from "@/components/shell/action-row";

export default function DashboardPage() {
  const { exercises, employees, grants } = useCaptable();
  const { complianceItems, gstins } = useCompliance();

  const feed = useMemo(
    () => buildActionFeed(exercises, employees, grants, complianceItems, gstins),
    [exercises, employees, grants, complianceItems, gstins]
  );

  const overdue = feed.filter((f) => new Date(f.date) < new Date(new Date().toDateString())).length;
  const dueThisWeek = feed.filter((f) => {
    const days = (new Date(f.date).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 7;
  }).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[var(--ds-border-radius-large)] bg-[var(--fd-brand-navy)] px-6 py-7 shadow-[var(--ds-shadow-md)] sm:px-8">
        <p className="text-xs font-medium uppercase tracking-wide text-white/50">
          Today · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <div>
            <span className="font-numeric text-[40px] font-semibold leading-none tracking-tight text-white sm:text-[48px]">{overdue}</span>
            <span className="ml-2 text-sm text-white/70">overdue</span>
          </div>
          <div>
            <span className="font-numeric text-[40px] font-semibold leading-none tracking-tight text-white/60 sm:text-[48px]">{dueThisWeek}</span>
            <span className="ml-2 text-sm text-white/50">due this week</span>
          </div>
        </div>
        <p className="mt-3 text-sm text-white/60">
          {overdue > 0
            ? "Clear the overdue items first — they're the ones that carry a penalty risk."
            : "Nothing overdue right now. Here's what's coming up across every module."}
        </p>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-[var(--fd-ink)]">Everything that needs your attention</h2>
        <div className="overflow-hidden rounded-[var(--ds-border-radius-large)] border border-[var(--fd-border)] bg-[var(--fd-surf)]">
          {feed.map((item) => (
            <ActionRow key={item.id} module={item.module} title={item.title} subtitle={item.subtitle} date={item.date} tone={item.tone} href={item.href} />
          ))}
          {feed.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-[var(--fd-ink-3)]">
              Nothing needs attention right now — you&apos;re fully caught up.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
