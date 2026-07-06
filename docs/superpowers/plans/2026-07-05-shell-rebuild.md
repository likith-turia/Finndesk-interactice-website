# Shell Rebuild (Design Language v3, Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dark navy single-level sidebar shell with a white, two-level navigation shell (icon rail + contextual grouped sub-panel) and real topbar chrome, matching the Carta-grade reference the user provided, per `docs/superpowers/specs/2026-07-05-design-language-v3-design.md` section "Architecture".

**Architecture:** `AppShell` composes three pieces: `IconRail` (level 1, always visible, icon-over-label), `ContextPanel` (level 2, only rendered when the active module has sub-items, grouped under uppercase section headers), and a revised white `Topbar`. `nav-items.ts` gains an optional `groups` field per rail item to describe level-2 sub-navigation. No test framework exists in this repo (pure Next.js/Tailwind frontend) — verification is `npx tsc --noEmit` plus a dev-server + `curl` smoke test per route, matching how every prior phase in this project was verified.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, lucide-react icons, existing Mercury CSS tokens in `src/app/globals.css`.

## Global Constraints

- White/neutral surfaces only for the new shell — no navy backgrounds (this reverses design-language-v2's navy shell).
- Purple (`--fd-brand-primary`) is the only accent color in the shell; no other color in nav/topbar chrome.
- Existing routes must not break: `/dashboard`, `/compliance`, `/calendar`, `/tasks`, `/gstin`, `/cap-table/*` (10 sub-routes), `/notices`, `/dsc`, `/vault`, `/licenses`.
- Mobile: the level-2 `ContextPanel` must not be a persistent side panel below `lg` breakpoint — render it as a full-screen sheet instead.
- Verify with `npx tsc --noEmit` (must be clean) after every task, plus a `curl` 200-check against at least 3 representative routes before considering the shell task done.

---

### Task 1: Extend nav-items.ts with grouped sub-navigation data

**Files:**
- Modify: `src/lib/nav-items.ts`

**Interfaces:**
- Produces: `RailItem` type with `label: string`, `href: string`, `icon: LucideIcon`, `comingSoon?: boolean`, `groups?: NavGroup[]`. `NavGroup` type with `label: string`, `items: { label: string; href: string }[]`. Exported: `railItems: RailItem[]`.

- [ ] **Step 1: Replace the file contents**

```typescript
import {
  LayoutDashboard,
  FileCheck2,
  CalendarDays,
  ListTodo,
  Building2,
  Bell,
  FileSignature,
  PieChart,
  KeyRound,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

export type NavGroup = {
  label: string;
  items: { label: string; href: string }[];
};

export type RailItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  groups?: NavGroup[];
};

export const railItems: RailItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Compliance", href: "/compliance", icon: FileCheck2 },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "GSTIN", href: "/gstin", icon: Building2 },
  {
    label: "Captable",
    href: "/cap-table",
    icon: PieChart,
    groups: [
      {
        label: "Equity Management",
        items: [
          { label: "Shareholders", href: "/cap-table/shareholders" },
          { label: "Share Classes", href: "/cap-table/share-classes" },
          { label: "Issuances", href: "/cap-table/issuances" },
          { label: "Transfers", href: "/cap-table/transfers" },
        ],
      },
      {
        label: "ESOP Management",
        items: [
          { label: "ESOP Plan", href: "/cap-table/esop-plan" },
          { label: "Employees", href: "/cap-table/employees" },
          { label: "Grants", href: "/cap-table/grants" },
          { label: "Vesting", href: "/cap-table/vesting" },
          { label: "Exercise", href: "/cap-table/exercise" },
          { label: "ESOP Ledger", href: "/cap-table/esop-ledger" },
        ],
      },
    ],
  },
  { label: "Notices", href: "/notices", icon: Bell, comingSoon: true },
  { label: "DSC", href: "/dsc", icon: FileSignature, comingSoon: true },
  { label: "Passwords", href: "/vault", icon: KeyRound, comingSoon: true },
  { label: "Licenses", href: "/licenses", icon: ScrollText, comingSoon: true },
];
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: no output (clean). This step only adds a new export; nothing consumes it yet, so no other file should error.

- [ ] **Step 3: Commit**

```bash
git add src/lib/nav-items.ts
git commit -m "Restructure nav data to support two-level rail + grouped sub-nav"
```

---

### Task 2: Build IconRail (level 1)

**Files:**
- Create: `src/components/shell/icon-rail.tsx`

**Interfaces:**
- Consumes: `railItems` from `@/lib/nav-items` (Task 1).
- Produces: `export default function IconRail(): JSX.Element` — no props. Renders fixed-width icon-over-label nav. Clicking an item with `groups` does NOT navigate away from the current sub-page; it's still a `Link` to `item.href` (which redirects to the first sub-item, matching existing `/cap-table` → `/cap-table/shareholders` redirect already in the codebase) so keyboard/no-JS navigation still works, while `AppShell` (Task 4) decides whether to show the `ContextPanel` based on whether the active top-level item has `groups`.

- [ ] **Step 1: Create the component**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { railItems } from "@/lib/nav-items";

export default function IconRail() {
  const pathname = usePathname();

  return (
    <nav className="flex h-full w-[72px] shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-[var(--fd-border)] bg-white py-3">
      {railItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex w-16 flex-col items-center gap-1 rounded-[var(--ds-border-radius-medium)] px-1 py-2 text-[10px] font-medium transition-colors",
              isActive
                ? "bg-[var(--ds-background-emphasized)] text-[var(--fd-brand-primary)]"
                : "text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)] hover:text-[var(--fd-ink)]"
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            <span className="text-center leading-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: no output. This file isn't imported anywhere yet, so it should type-check standalone.

- [ ] **Step 3: Commit**

```bash
git add src/components/shell/icon-rail.tsx
git commit -m "Add IconRail level-1 navigation component"
```

---

### Task 3: Build ContextPanel (level 2) with mobile sheet fallback

**Files:**
- Create: `src/components/shell/context-panel.tsx`

**Interfaces:**
- Consumes: `NavGroup` type from `@/lib/nav-items` (Task 1).
- Produces: `export default function ContextPanel({ title, groups, open, onClose }: { title: string; groups: NavGroup[]; open: boolean; onClose: () => void }): JSX.Element`. `open`/`onClose` only affect the mobile sheet variant — on desktop (`lg:` and up) the panel always renders persistently regardless of `open`.

- [ ] **Step 1: Create the component**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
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
      {/* Desktop: persistent panel */}
      <aside className="hidden w-[240px] shrink-0 border-r border-[var(--fd-border)] bg-white lg:block">
        {content}
      </aside>

      {/* Mobile: full-screen sheet */}
      {open && (
        <div className="fixed inset-0 z-50 bg-white lg:hidden">{content}</div>
      )}
    </>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/shell/context-panel.tsx
git commit -m "Add ContextPanel level-2 grouped sub-navigation with mobile sheet fallback"
```

---

### Task 4: Rebuild AppShell (topbar chrome + rail + panel composition)

**Files:**
- Modify: `src/components/shell/app-shell.tsx`
- Delete: `src/components/shell/sidebar-nav.tsx` (superseded by `IconRail` + `ContextPanel`)

**Interfaces:**
- Consumes: `IconRail` (Task 2, no props), `ContextPanel` (Task 3), `railItems` from `@/lib/nav-items` (Task 1), `clearMockSession` from `@/lib/auth-mock` (existing).
- Produces: `export default function AppShell({ children }: { children: ReactNode }): JSX.Element` — same public signature as before, so `src/app/(app)/layout.tsx` (which wraps `<CaptableProvider><AppShell>{children}</AppShell></CaptableProvider>`) needs no changes.

- [ ] **Step 1: Replace the file contents**

```tsx
"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Calendar, Bell as BellIcon, Search, LogOut } from "lucide-react";
import IconRail from "@/components/shell/icon-rail";
import ContextPanel from "@/components/shell/context-panel";
import { railItems } from "@/lib/nav-items";
import { clearMockSession } from "@/lib/auth-mock";

export default function AppShell({ children }: { children: ReactNode }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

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
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--fd-border)] bg-white px-4">
        <div className="flex items-center gap-3">
          {groups && (
            <button
              type="button"
              aria-label="Toggle module navigation"
              onClick={() => setPanelOpen(true)}
              className="flex size-8 items-center justify-center rounded-[var(--ds-border-radius-medium)] text-[var(--fd-ink-3)] hover:bg-[var(--ds-neutral-base-100)] lg:hidden"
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
        <IconRail />
        {groups && (
          <ContextPanel
            title={activeRailItem.label}
            groups={groups}
            open={panelOpen}
            onClose={() => setPanelOpen(false)}
          />
        )}

        {/* Content */}
        <main className="flex-1 overflow-x-hidden bg-[var(--fd-canvas)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Delete the superseded sidebar component**

```bash
rm src/components/shell/sidebar-nav.tsx
```

- [ ] **Step 3: Verify no other file imports the deleted component**

Run: `grep -rn "sidebar-nav" src/`
Expected: no output. If any file still imports it, update that import before continuing (there should be none — only `app-shell.tsx` imported it, and Task 4 Step 1 already replaced that file).

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit`
Expected: no output (clean).

- [ ] **Step 5: Commit**

```bash
git add src/components/shell/app-shell.tsx src/components/shell/icon-rail.tsx src/components/shell/context-panel.tsx
git rm src/components/shell/sidebar-nav.tsx
git commit -m "Rebuild AppShell as white two-level nav with real topbar chrome"
```

---

### Task 5: Remove now-redundant tab bar from cap-table layout

**Files:**
- Modify: `src/app/(app)/cap-table/layout.tsx`

Since `ContextPanel` (Task 3/4) now renders Captable's sub-navigation (Shareholders/Share Classes/Issuances/Transfers/ESOP Plan/Employees/Grants/Vesting/Exercise/ESOP Ledger) as a persistent side panel, the horizontal tab bar previously built into this layout is now duplicate navigation and should be removed. The `<h1>Captable</h1>` header stays.

**Interfaces:**
- Consumes: nothing new.
- Produces: same default export shape (`CapTableLayout({ children })`), just without the tab-bar JSX and its now-unused `pathname`/`TABS`/`Link`/`cn` usage.

- [ ] **Step 1: Read the current file to get its exact current state**

Run: `cat "src/app/(app)/cap-table/layout.tsx"`

(This file has been edited live by another process during this session — read it fresh immediately before editing, do not assume the version quoted elsewhere in project history is current.)

- [ ] **Step 2: Remove the tab bar, keeping only the header and `{children}`**

Replace the returned JSX so it is:

```tsx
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
```

Remove the `TABS` constant, the `usePathname` call, and the `Link`/`cn` imports if nothing else in the file uses them (check with `grep -n "cn(\|Link\|usePathname" "src/app/(app)/cap-table/layout.tsx"` after the edit — if no matches remain outside the import line itself, delete those import lines too). Remove the `"use client"` directive at the top if the resulting file has no hooks or event handlers left (this file will have none after this change, so it becomes a plain server component).

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add "src/app/(app)/cap-table/layout.tsx"
git commit -m "Remove redundant tab bar from Captable layout now that ContextPanel handles sub-nav"
```

---

### Task 6: Full smoke test across all routes

**Files:** none (verification-only task)

- [ ] **Step 1: Start the dev server**

```bash
pkill -f "next dev" 2>/dev/null; sleep 1
(npm run dev > /tmp/shell_rebuild_smoke.log 2>&1 &)
sleep 6
```

- [ ] **Step 2: Curl every route and confirm 200**

```bash
for p in /dashboard /compliance /calendar /tasks /gstin /notices /dsc /vault /licenses \
  /cap-table/shareholders /cap-table/share-classes /cap-table/issuances /cap-table/transfers \
  /cap-table/esop-plan /cap-table/employees /cap-table/grants /cap-table/vesting \
  /cap-table/exercise /cap-table/esop-ledger; do
  echo -n "$p: "; curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000$p
done
```

Expected: every line prints `200`.

- [ ] **Step 3: Check the server log for errors**

```bash
tail -40 /tmp/shell_rebuild_smoke.log
```

Expected: no lines containing "Error" or a stack trace — only `GET ... 200` lines and the normal Next.js startup banner.

- [ ] **Step 4: Stop the dev server**

```bash
pkill -f "next dev"
```

- [ ] **Step 5: Update the living status doc**

Add a line to `docs/PROJECT_STATUS.md` under the "Design language v2 (in progress)" section (rename that heading to "Design language v3" and summarize: navy shell replaced with white two-level nav — icon rail + contextual grouped sub-panel — plus real topbar chrome, per `docs/superpowers/specs/2026-07-05-design-language-v3-design.md`). Note remaining v3 work: KpiCard/Table re-skin (drop colored KPI values/borders), `recharts` charts for ESOP Plan, then re-apply across Captable pages alongside the field-completeness fixes.

- [ ] **Step 6: Commit the doc update**

```bash
git add docs/PROJECT_STATUS.md
git commit -m "Document design-language-v3 shell rebuild completion"
```
