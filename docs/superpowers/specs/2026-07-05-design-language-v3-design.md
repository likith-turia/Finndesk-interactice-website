# Design Language v3 — Design Spec

## Context

Design language v2 (dark navy "command center" shell + status-rail dashboard) was built and works, but the user provided a concrete reference — screenshots of a "Turiabooks Tech" cap table product — that sets a materially higher and *different* bar: calm, white, Carta/Ramp-grade SaaS, not a dark urgent one. This spec replaces the visual direction of v2 with a v3 direction cloned closely from that reference, while keeping v2's underlying data work (ActionRow, actionables-data.ts, KpiCard component shape) as reusable pieces to re-skin rather than rebuild from scratch.

Reference products studied: the user's screenshot (primary, highest fidelity), plus documented patterns from Carta (cap table domain leader), Vanta (compliance-tracking domain leader), and Ramp (fintech interaction-polish bar: neutral palette, single accent color, real charts, Lausanne-style confident typography at scale).

## Architecture

**Navigation — two-level.**
- **Level 1: icon rail**, always visible, ~72px wide, white background, icon-over-label style (not icon-beside-label). Items: Home, Notice, Tax Filings, Corporate Actions, Captable, Board Meetings, Task, Registers, Passwords, Licenses, DSC, Settings.
- **Level 2: contextual panel**, appears next to the rail when a module with sub-sections is active (e.g. Captable). Sub-items are grouped under uppercase section headers (EQUITY MANAGEMENT: Shareholders/Issuances/Transfers; ESOP MANAGEMENT: ESOP Plan/Employees/Grants/Vesting/Exercise/ESOP Ledger; MASTERS: Masters). White background, ~280px wide.
- Modules without sub-sections (Home, Notice, Task, Settings, etc.) render directly with no level-2 panel — the content starts immediately after the icon rail.

**Global chrome (topbar).** Company switcher (left, chip-style with company initial avatar), then global Calendar link with a badge count, global Action Center link with a badge count, then (right side) a global search input, notification bell with badge, user avatar. White background, thin bottom border, no navy.

**Page header.** Every page gets: bold H1 + one-line description directly under the icon rail/panel, matching the reference exactly (e.g. "Shareholders" / "Manage shareholder records and holdings").

## Components

**KpiCard (revised).** White card, thin border, no colored left accent bar (drop that from v2). Icon sits top-right in a light tinted chip matching its semantic color (purple/teal/amber/red/gray backgrounds at ~10% opacity, full-strength icon color). Value is bold black/dark ink, large (28–32px), never colored. Label is a plain gray caption above the value, not uppercase-tracked. Optional `sub` caption below in lighter gray.

**Table (revised).** Keep the existing shadcn Table primitives, add:
- Optional group-by segmented control above the table (e.g. Allotment/Shareholder/Class) — plain buttons, active state gets a solid purple fill.
- Optional expandable group rows (chevron toggle, indented child rows) for one-to-many data (issuance → allottees).
- Optional totals footer row (bold, top border).
- Optional in-page search input, top-right of the table card, separate from any page-level search.
- Status badges as colored pills, background at ~10-15% opacity of the status color, text at full color — matches the reference's "Promoter Lock-in" (light purple), "Pledge" (light amber), "None" (gray) treatment already close to what's built.

**Charts.** Add `recharts` as a dependency. Two chart types needed first: a line/area chart (pool utilization over time, with point labels), and a donut/pie chart with a legend (grant mix by category). Style: single accent line/fill in brand purple for line charts; the existing Mercury palette (purple/teal/orange/blue) for multi-category donuts, always with a legend, never unlabeled.

**Color discipline.** Purple (`--fd-brand-primary`) is the only color used for interactive/primary elements (buttons, active nav, links, primary chart lines). Teal/amber/red are reserved strictly for status semantics (done/warning/error) and appear only in badges, icon chips, and chart categories — never as decorative accents. Everything else is neutral (white surfaces, gray text hierarocarchy, thin gray borders). This directly drops v2's colored KPI-card left-borders and colored value text.

## Rollout order

1. **Shell**: icon rail + contextual sub-panel + topbar chrome (this is what everything else inherits — do first).
2. **KpiCard + Table + Badge**: re-skin per the rules above (mechanical, low-risk, high-visibility).
3. **Charts**: install `recharts`, build the ESOP Plan pool-utilization + grant-mix charts as the first real usage.
4. **Re-apply across Captable**: revisit each of the 8 Captable pages already built, applying the new shell/table/chart language — this naturally overlaps with closing the field-completeness gaps (Shareholders fields, N-way transfers, multi-allottee issuances) since both require touching the same pages.
5. Compliance/Notices/Licenses stub pages get the same table/KPI treatment once they have a real data model (separate, later effort — out of scope for this spec).

## Out of scope for this spec

- Building out Compliance/Notices/Licenses real data models (still placeholder pages).
- Settings/Profile module.
- Full field-completeness fixes for Shareholders/Transfers/Issuances/Grants (tracked separately in the existing audit notes in PROJECT_STATUS.md) — this spec covers the *visual/structural* rollout; the field/data-model fixes happen as part of step 4 above but are not re-specified here since they're already documented.

## Risks / open questions

- Two-level nav is a bigger structural change than a re-skin — need to verify it doesn't regress mobile (reference screenshots are desktop-only; mobile behavior for the level-2 panel needs a sensible fallback, e.g. it becomes a full-screen sheet on mobile rather than a persistent side panel).
- `recharts` adds a new dependency — acceptable given shadcn's own chart blocks are built on it, low risk.
