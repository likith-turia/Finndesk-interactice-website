"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { railItems } from "@/lib/nav-items";

export default function IconRail({ collapsed = false }: { collapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "flex h-full shrink-0 flex-col items-center gap-1 overflow-hidden border-r border-[var(--fd-border)] bg-white py-3 transition-[width] duration-200",
        collapsed ? "w-0 border-r-0 py-0" : "w-[72px] overflow-y-auto"
      )}
    >
      <div className={cn("flex w-16 flex-col items-center gap-1 transition-opacity duration-150", collapsed && "opacity-0")}>
        {railItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex w-16 flex-col items-center gap-1 rounded-[var(--ds-border-radius-medium)] px-1 py-2 text-[10px] font-medium transition-colors",
                isActive
                  ? "bg-[var(--ds-background-emphasized)] text-[var(--fd-brand-primary)]"
                  : "text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)] hover:text-[var(--fd-ink)]"
              )}
            >
              {isActive && (
                <span
                  className="absolute inset-y-1 left-0 w-0.5 rounded-full"
                  style={{ background: "var(--ds-gradient-signature)" }}
                />
              )}
              <Icon className="size-4.5 shrink-0" />
              <span className="text-center leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
