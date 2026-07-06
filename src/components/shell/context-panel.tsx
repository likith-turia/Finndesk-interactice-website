"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ChevronsLeft, ChevronsRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { NavGroup } from "@/lib/nav-items";

export default function ContextPanel({
  title,
  groups,
  open,
  onClose,
}: {
  title: string;
  groups: NavGroup[];
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  const content = (
    <nav className="flex h-full flex-col gap-5 overflow-y-auto px-4 py-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[var(--fd-ink)]">{title}</span>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-7 items-center justify-center rounded-[var(--ds-border-radius-medium)] text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)] lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <span className="px-2 text-[11px] font-semibold tracking-wide text-[var(--fd-ink-4)] uppercase">
            {group.label}
          </span>
          {group.items.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "rounded-[var(--ds-border-radius-medium)] px-2.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[var(--ds-background-emphasized)] text-[var(--fd-brand-primary)]"
                    : "text-[var(--fd-ink-2)] hover:bg-[var(--ds-neutral-base-100)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop: collapsible panel, toggled by the chevron button at its edge */}
      <div className="relative hidden lg:block">
        <aside
          className={cn(
            "h-full shrink-0 overflow-hidden border-r border-[var(--fd-border)] bg-white transition-[width] duration-200",
            desktopCollapsed ? "w-0 border-r-0" : "w-[240px]"
          )}
        >
          <div className={cn("w-[240px] transition-opacity duration-150", desktopCollapsed && "opacity-0")}>{content}</div>
        </aside>
        <button
          type="button"
          aria-label={desktopCollapsed ? "Expand module navigation" : "Collapse module navigation"}
          onClick={() => setDesktopCollapsed((v) => !v)}
          className="absolute top-3 z-10 flex size-6 items-center justify-center rounded-full border border-[var(--fd-border)] bg-white text-[var(--fd-ink-3)] shadow-[var(--fd-elevation-rest)] hover:text-[var(--fd-ink)]"
          style={{ left: desktopCollapsed ? 8 : 232 }}
        >
          {desktopCollapsed ? <ChevronsRight className="size-3.5" /> : <ChevronsLeft className="size-3.5" />}
        </button>
      </div>

      {/* Mobile: full-screen sheet, slides in from the left */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-white lg:hidden"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
