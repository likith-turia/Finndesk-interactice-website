"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PanelLeft, Menu, Calendar, Bell as BellIcon, Search, LogOut } from "lucide-react";
import IconRail from "@/components/shell/icon-rail";
import ContextPanel from "@/components/shell/context-panel";
import { railItems } from "@/lib/nav-items";
import { clearMockSession } from "@/lib/auth-mock";

const RAIL_COLLAPSED_KEY = "fd:railCollapsed";

export default function AppShell({ children }: { children: ReactNode }) {
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const stored = window.localStorage.getItem(RAIL_COLLAPSED_KEY);
    if (stored === "1") setRailCollapsed(true);
  }, []);

  const toggleRail = () => {
    setRailCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(RAIL_COLLAPSED_KEY, next ? "1" : "0");
      return next;
    });
  };

  const activeRailItem = railItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const groups = activeRailItem?.groups;

  const handleLogout = () => {
    clearMockSession();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Topbar */}
      <header className="relative flex h-14 shrink-0 items-center justify-between border-b border-[var(--fd-border)] bg-white px-4">
        <div className="absolute inset-x-0 -bottom-px h-0.5" style={{ background: "var(--ds-gradient-signature)" }} />
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle sidebar"
            onClick={toggleRail}
            className="flex size-8 items-center justify-center rounded-[var(--ds-border-radius-medium)] text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)]"
          >
            <PanelLeft className="size-5" />
          </button>
          {groups && (
            <button
              type="button"
              aria-label="Toggle module navigation"
              onClick={() => setPanelOpen((v) => !v)}
              className="flex size-8 items-center justify-center rounded-[var(--ds-border-radius-medium)] text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)]"
            >
              <Menu className="size-5" />
            </button>
          )}
          <div className="flex items-center gap-2 rounded-[var(--ds-border-radius-medium)] border border-[var(--fd-border)] px-2 py-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-[var(--ds-border-radius-small)] bg-[var(--fd-brand-primary)] font-mono text-xs font-bold text-white">
              F
            </div>
            <span className="text-sm font-semibold tracking-tight text-[var(--fd-ink)]">Finndesk</span>
          </div>
        </div>

        <div className="hidden flex-1 items-center justify-center gap-4 sm:flex">
          <button className="flex items-center gap-1.5 text-sm font-medium text-[var(--fd-ink-2)] hover:text-[var(--fd-ink)]">
            <Calendar className="size-4" /> Calendar
          </button>
          <button className="flex items-center gap-1.5 text-sm font-medium text-[var(--fd-ink-2)] hover:text-[var(--fd-ink)]">
            <BellIcon className="size-4" /> Action Center
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-[var(--ds-border-radius-medium)] border border-[var(--fd-border)] bg-[var(--ds-neutral-base-100)] px-2.5 py-1.5 text-xs text-[var(--fd-ink-3)] md:flex">
            <Search className="size-3.5" />
            <span>Search pages, filings, companies...</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-[var(--ds-border-radius-medium)] px-2.5 py-1.5 text-xs font-medium text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)] hover:text-[var(--fd-ink)]"
          >
            <LogOut className="size-3.5" />
            Log out
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <IconRail collapsed={railCollapsed} />
        {groups && (
          <ContextPanel
            title={activeRailItem.label}
            groups={groups}
            open={panelOpen}
            onClose={() => setPanelOpen(false)}
          />
        )}

        {/* Content */}
        <main
          className="flex-1 overflow-x-hidden bg-fixed px-4 py-6 sm:px-6 lg:px-8"
          style={{ backgroundImage: "var(--ds-background-canvas-gradient)" }}
        >
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
