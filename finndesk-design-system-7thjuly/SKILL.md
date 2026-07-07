---
name: finndesk-design-system
description: The complete design system for Finndesk — a compliance and equity management SaaS for Indian companies. Use this skill for EVERY UI task in the Finndesk Next.js application. It encodes typography (Inter + IBM Plex Mono), color tokens (light + dark), component patterns built on shadcn/ui, layout patterns, the semantic status system, and sample data patterns. Trigger this skill whenever building screens, components, dashboards, tables, forms, dialogs, or any UI element for Finndesk. Trigger on any mention of "Finndesk", "compliance dashboard", "cap table", "ESOP", "GSTIN", "GST filings", or the tech stack (Next.js 16, React 19, Tailwind v4, shadcn/ui).
---

# Finndesk Design System

**One-line brief:** Compliance software Indians can be proud of. Calm authority. Icon-led semantics. Warm paper canvas. Numerics get respect.

## 0. Read this first, always

You are building the frontend for Finndesk — a compliance & equity management SaaS for Indian companies (GST filings, TDS, MCA compliance, cap table, ESOP). Users are founders, CFOs, and finance teams. They spend 4-8 hours a day inside this app. Every pixel matters.

**This is a frontend-only prototype.** No backend, no database, no real API calls. All data lives in TypeScript files under `data/`. All interactivity uses React state (`useState`, `useReducer`, or Zustand for global). Forms validate but submit to local state. OTP auth accepts any 6 digits. See §14 for details.

**Reference implementations to load first, before writing anything:**
1. `reference/06-compliance-dashboard.tsx` — the canonical constitution screen
2. `reference/02-globals.css` — CSS tokens for both themes
3. `reference/04-status-icons.tsx` — the semantic icon system

If a screen isn't in `reference/13-screens-inventory.md`, ask before designing it — do not invent screens.

---

## 1. Non-negotiable rules

These override all other instincts. Break any of them and you break the system.

1. **Typography is fixed.** Inter for UI, IBM Plex Mono for identifiers, dates, amounts, and any tabular number. Never introduce a third font.
2. **Cobalt (`--color-cobalt`) is the only brand accent.** It appears on: primary buttons, focus rings, active nav state, active tab underline, links. Nothing else.
3. **Status has one visual system.** Icon-led. Never colored row backgrounds. Never full colored badges (except the specific pill variant in §10). Never emoji.
4. **Warm paper canvas is not optional in light mode.** `#FAF9F6`. Not white. If you use `#FFFFFF` for canvas, you have broken the system. `#FFFFFF` is card-only.
5. **Row height is 48px in tables** (`py-3` on rows with `text-sm`). Hairline dividers between rows. No zebra. No vertical dividers.
6. **Border radius scale is fixed:** cards 8px, buttons/inputs 6px, badges/chips 4px. Never larger than 10px anywhere. No pill-shaped buttons except for a small handful of specific patterns noted in §9.
7. **Shadows are minimal.** Only dialogs, dropdowns, and toast use shadows. Cards use borders, not shadows. See §7 for exact shadow tokens.
8. **Numbers use `font-feature-settings: "tnum" 1, "zero" 1`.** Slashed zero. Tabular figures. Always. This is set globally on `.font-mono` in globals.css — just use `font-mono` on numeric spans.
9. **Both themes must work.** Every screen you build must render correctly in `data-theme="light"` and `data-theme="dark"`. Test both before considering the task done.
10. **shadcn/ui is the component base.** You style shadcn primitives (Card, Table, Button, Badge, Dialog, DropdownMenu, Tabs, Input, Select, Sheet, Tooltip, Popover, Toast) with the tokens in this system. Do not invent custom components when a shadcn primitive exists. See §9.
11. **Every screen ships at three breakpoints — desktop, tablet, mobile.** This is not a phase 2 cleanup pass; a screen is not done until it works at 1440px, 834px, and 390px. The icon rail hides below 1024px in favor of a hamburger + drawer nav. Every data table has a mobile card-list rendering — no horizontal scroll, no truncated columns. See `reference/16-responsive-patterns.md` for the full spec — read it before building any screen.

---

## 2. Reference file map

Load files progressively. Do not load everything upfront.

| When you need to... | Load |
|---|---|
| Understand the whole system | This SKILL.md (already loaded) |
| See the canonical screen | `reference/06-compliance-dashboard.tsx` |
| Get CSS tokens | `reference/01-tokens.css` |
| Set up globals | `reference/02-globals.css` |
| Build status indicators | `reference/04-status-icons.tsx` + `reference/10-status-badge.tsx` |
| Build a data table | `reference/08-data-table.tsx` |
| Build a KPI card | `reference/09-kpi-card.tsx` |
| Build app shell (top bar + rail) | `reference/07-app-shell.tsx` |
| Get realistic dummy data | `reference/05-sample-data.ts` |
| Build a data table | `reference/08-data-table.tsx` |
| Build a KPI card | `reference/09-kpi-card.tsx` |
| Build a status pill / filter chip | `reference/10-status-badge.tsx` |
| Build a numeric-heavy screen (cap table) | `reference/11-cap-table-shareholders.tsx` |
| Get motion / animation / loading rules | `reference/12-interaction-patterns.md` |
| Build a screen I haven't seen | `reference/13-screens-inventory.md` |
| Build any form / drawer with fields | `reference/14-form-patterns.tsx` |
| Set up Next.js 16 correctly (layouts, hydration, client boundaries) | `reference/15-nextjs-conventions.md` |
| Make a screen responsive (mobile/tablet/desktop) | `reference/16-responsive-patterns.md` — read before building ANY screen |
| Check my work before delivery | `QUALITY_CHECKLIST.md` (in root) |
| Understand the handoff from a human perspective | `HANDOFF_TO_CLAUDE_CODE.md` (in root) |

---

## 3. Design philosophy

The philosophy exists so you don't make judgment calls that drift the system. When in doubt, return here.

**Calm authority.** This is compliance software. Loud is wrong. Panicked is wrong. Cluttered is wrong. The product's job is to make a scary domain feel manageable. The visual tone is: quietly capable. If a screen looks exciting, you've done it wrong.

**Icon-led semantics.** Status is signalled by a colored icon at the start of a row, not by a full colored badge or a colored row background. This is the single most refined element of the whole system. Get it right.

**Warm paper canvas.** The light theme uses `#FAF9F6`, not `#FFFFFF`. Cards sit *on* the paper as `#FFFFFF` surfaces. This creates depth from color, not shadow. It also softens the eye during long compliance sessions.

**Numerics get respect.** GSTINs, dates, ₹ amounts, form periods, unit counts — all in IBM Plex Mono with tabular figures and slashed zero. This is not decoration. It makes scanning tables 40% faster and signals "we take your numbers seriously."

**Cobalt used sparingly.** The `--color-cobalt` accent should appear on maybe 3-5 elements per screen. Primary CTA, focus ring, active nav item, active tab. That's it. If you're reaching for it, ask yourself if you're using it as decoration.

**Reference peers (in order of relevance):**
- **Linear** — the primary tonal reference. Restraint, precision, quiet confidence.
- **Mercury** — the warmth reference. Human without being casual.
- **Attio** — the data density reference. Dense but composed.
- **Carta** — the finance data reference. Numeric treatment, cap table patterns.

**Not references (do not emulate):**
- Notion (too playful, wrong tone for compliance)
- Retool (too utilitarian, no personality)
- ClearTax (this is the incumbent you're differentiating from — do not look like it)
- Anything with gradient backgrounds, drop shadows on cards, or emoji in the UI

---

## 4. Color system

**Full palette lives in `reference/01-tokens.css`.** Load that file. What follows is *usage guidance*, not the values.

### Neutrals — the workhorses
Every neutral is warm-tinted. There are no cool grays anywhere in this system.

- `--color-canvas` — page background. Warm paper.
- `--color-card` — surface on which content lives. Pure white in light, lifted charcoal in dark.
- `--color-subtle` — hover fill, secondary surfaces, table header row.
- `--color-hairline` — 1px borders and dividers.
- `--color-hairline-strong` — dividers that need slightly more presence (drawer edges, dialog borders).

### Text ladder — four levels
- `--color-text-primary` — headings, primary data, active states.
- `--color-text-secondary` — body copy, entity names, most cell content.
- `--color-text-tertiary` — labels, timestamps, meta, table headers.
- `--color-text-quaternary` — separators like `·`, placeholder text, disabled.

### Cobalt — the accent
- `--color-cobalt` — primary buttons, focus rings, active states, links.
- `--color-cobalt-hover` — button hover.
- `--color-cobalt-soft` — very subtle backgrounds (active nav pill, selected row).

### Semantic — status only
Each status has a solid color and a soft variant. Solid is for icons and text. Soft is for the rare pill-badge use case (§10). Never use these on borders or as decoration.

- `--color-overdue` — terracotta red. Filings past due.
- `--color-due-soon` — warm amber. Filings due within 7 days.
- `--color-upcoming` — warm slate. Filings due later. Also the "neutral" state.
- `--color-filed` — olive green. Completed filings.
- `--color-notice` — warm violet. Government notices (SCN, ITC mismatch, etc.). Not used in v1 mockups but reserved.

### Rules
- Never mix cobalt with semantic colors on the same element.
- Semantic colors never appear on backgrounds larger than a badge or a 16×16 icon.
- Cobalt never appears on more than ~5 elements per visible viewport.

---

## 5. Typography

**Fonts:**
- **UI:** Inter (`--font-sans`) — 400, 500, 600, 700. Loaded via `next/font/google` in `layout.tsx`.
- **Mono:** IBM Plex Mono (`--font-mono`) — 400, 500, 600. Same loading.

Both are loaded with `display: 'swap'` and preloaded. See `reference/02-globals.css` for the exact setup.

**When to use mono:**
- All GSTINs, PANs, TANs, form names (GSTR-1, GSTR-3B, TDS 26Q, AOC-4)
- All ₹ amounts
- All dates (e.g., "20 Jun 2026")
- All periods (e.g., "May 2026", "Q4 FY25-26")
- All counters and unit counts
- All GST/CIN/DIN codes
- Numeric KPI values

**When NOT to use mono:**
- Entity names, human names, company names — Inter
- Descriptions, help text, body copy — Inter
- Button labels, tab labels, menu items — Inter
- Headings — Inter

**Feature settings on mono:**
Always active via globals.css. Do not override. `font-feature-settings: "tnum" 1, "zero" 1, "ss04" 1`.

### Type scale (locked)

Use these exact values. Do not introduce intermediate sizes. Use Tailwind's arbitrary value syntax if needed (e.g., `text-[13px]`), but stay on this scale.

| Role | Size | Line-height | Weight | Letter-spacing |
|---|---|---|---|---|
| Display (splash / landing) | 40px | 1.1 | 500 | -0.024em |
| Page title (H1) | 24px | 1.25 | 500 | -0.014em |
| Section title (H2) | 18px | 1.35 | 500 | -0.008em |
| Card title (H3) | 15px | 1.4 | 500 | -0.004em |
| Body (default) | 14px | 1.5 | 400 | 0 |
| Small body | 13px | 1.45 | 400 | 0 |
| Meta / label | 12px | 1.4 | 400 | 0 |
| Eyebrow (uppercase) | 11px | 1.3 | 500 | 0.08em |
| Table header | 11px | 1.3 | 500 | 0.06em, `uppercase` |
| KPI number (big) | 36px | 1 | 500 | -0.024em, mono |
| KPI number (small) | 24px | 1 | 500 | -0.02em, mono |
| Cell (GSTIN, date, ₹) | 13px | 1.45 | 400 | 0, mono |

**Body sizes for prose in dialogs/drawers/help copy:** 14px is default. 13px for secondary meta lines. Do not use 15px or 16px in the app — that's landing-page territory.

---

## 6. Spacing

Base unit is 4px. Tailwind's default scale works directly.

- Common padding for cards: `p-5` (20px) or `p-6` (24px).
- Common gap in card rows/grids: `gap-3` (12px) between siblings, `gap-4` (16px) between distinct groups.
- Table row vertical padding: `py-3` (12px, produces ~48px row height with 14px text).
- Table row horizontal padding: `px-5` (20px).
- Between top-level sections on a screen: `space-y-8` (32px) or `space-y-10` (40px). Never larger.
- Between page header and first section: `mt-8` (32px).

**No `space-y-12` or larger anywhere in the app.** If you feel a screen needs it, you're either using too many sections or the section headers are the wrong size.

---

## 7. Radii, borders, shadows

**Radii (locked):**
- Cards, tables, KPI cards, drawer, dialog: `rounded-lg` (8px)
- Buttons, inputs, selects, filter chips: `rounded-md` (6px)
- Badges, small pills, dots: `rounded` (4px)
- Icon rail active pill: `rounded-md` (6px)
- Avatars, user chip: `rounded-full`

**Borders:**
- Default: `border border-hairline` (1px solid `var(--color-hairline)`)
- Emphasized: `border-hairline-strong`
- Focus: `outline outline-2 outline-offset-2 outline-cobalt`

**Shadows (only these; use them sparingly):**
- `shadow-card` — not used. Cards have borders, not shadows.
- `shadow-dropdown` — `0 6px 20px -6px rgba(27, 26, 23, 0.12), 0 2px 6px -2px rgba(27, 26, 23, 0.08)` — for dropdowns, popovers, tooltips.
- `shadow-dialog` — `0 24px 48px -12px rgba(27, 26, 23, 0.18), 0 8px 20px -6px rgba(27, 26, 23, 0.10)` — for dialogs, sheet overlays.
- Dark theme uses higher-opacity variants defined in tokens.css.

**Never** apply shadows to inline cards, buttons, or table rows.

---

## 8. Layout patterns

The Finndesk app shell is fixed across every screen except auth flows.

### App shell structure

```
┌───────────────────────────────────────────────────────────────┐
│  Top bar (56px)                                                │
├───┬───────────────────────────────────────────────────────────┤
│   │                                                            │
│ R │                                                            │
│ a │   Main content area                                        │
│ i │   (max-width: 1280px, centered, px-8 py-8)                 │
│ l │                                                            │
│   │                                                            │
│56 │                                                            │
│   │                                                            │
└───┴───────────────────────────────────────────────────────────┘
```

### Top bar (56px height)
See `reference/11-top-bar.tsx`.

- Logo (left, 24px height, cobalt wordmark or mark)
- Entity switcher chip (left-of-center, shows currently selected entity, opens dropdown)
- Global search (center, `⌘K` triggered, 480px max width, `rounded-md`, mono placeholder)
- Right cluster: Calendar button, Notifications/Action center, User chip (avatar + short name)
- Bottom border: `1px solid var(--color-hairline)`
- Background: `var(--color-card)` (not the canvas — the top bar sits on the canvas as a surface)

### Icon rail (56px width)
See `reference/12-icon-rail.tsx`.

- Fixed left side, spans below top bar to viewport bottom
- Background: `var(--color-card)` with right border `1px solid var(--color-hairline)`
- Each module is a 40×40 button, `rounded-md`, icon centered (20×20)
- Active state: `bg-cobalt-soft` fill, cobalt icon
- Inactive: `text-tertiary` icon, hover shifts to `text-secondary` with `bg-subtle`
- Tooltip on hover (right side, shadcn Tooltip primitive)
- Divider between "primary" modules (top 6) and "secondary" (bottom 4)
- Modules in order: Dashboard, Compliance, GSTIN, Cap Table, Calendar, Tasks | Notices, DSC, Vault, Licenses

### Main content area
- Width is responsive, not a fixed pixel value: `w-[min(94vw,1600px)]` for data-dense screens (dashboards, tables), centered with `mx-auto`. A hard `max-w-[1280px]` leaves dead margin on wide monitors — don't use it. Reading/form screens (settings, filing detail) cap narrower, around `max-w-[840px]`, since text shouldn't stretch that wide.
- Padding scales down at smaller breakpoints: `px-8 py-8` desktop, `px-5 py-5` tablet, `px-4 py-4` mobile (`lg:px-8 lg:py-8 sm:px-5 sm:py-5 px-4 py-4` in Tailwind, applied mobile-first)
- Table columns inside that container use `fr` units for name/description columns so the row itself fills the wider space, not just the outer container — fixed-format columns (GSTIN, dates, amounts) stay pinned to a sane width since stretching them adds nothing. See `reference/16-responsive-patterns.md` §"Pattern 2" for the mobile card conversion of the same table.
- Page header: title (24px, 500) + optional description (13px, tertiary)
- Sections separated by `space-y-8`
- Screens that need more width (cap table transaction detail) can go to `max-w-[1440px]`

### Drawer (side sheet)
Use shadcn `Sheet` primitive.
- Width: 480px default, 600px for large-form drawers (transaction detail, grant detail)
- Slide from right
- Background: `var(--color-card)`
- Left border: `1px solid var(--color-hairline-strong)`
- Shadow: `shadow-dialog` on the sheet
- Header: 24px page title, close button on far right (16px `x` icon)
- Body scrolls; header + footer are sticky

### Dialog (centered modal)
Use shadcn `Dialog` primitive.
- Width: 480px default, up to 640px for complex forms
- `rounded-lg`
- Overlay: `rgba(27, 26, 23, 0.24)` in light, `rgba(0, 0, 0, 0.6)` in dark
- Padding: `p-6`

---

## 9. Component patterns

Style shadcn primitives to match this system. `reference/` contains full-fidelity examples for the most important ones.

### Button (shadcn `Button`)
- `variant="default"` → cobalt fill, white text, `rounded-md`, `h-9` (36px), `px-3.5`, medium weight, no shadow
- `variant="secondary"` → `bg-card` with `border-hairline`, `text-primary`, same dimensions
- `variant="ghost"` → transparent, `text-secondary`, hover `bg-subtle`
- `variant="destructive"` → `bg-overdue` fill (only for irreversible actions like Delete)
- `size="sm"` → `h-8`, `text-[13px]`
- `size="icon"` → `h-9 w-9`, icon centered

**Never:**
- No `rounded-full` buttons except tiny 24×24 icon buttons in table rows
- No shadows on any button
- No gradient buttons

### Table (shadcn `Table` OR bespoke — prefer bespoke for main tables)
Use `reference/08-data-table.tsx` as the reference. See §11.

### Card (shadcn `Card`)
- `bg-card border border-hairline rounded-lg`
- Default padding: none on the card itself; use `CardHeader`/`CardContent` with `p-5`
- `CardTitle`: `text-[15px] font-medium tracking-[-0.004em]`
- `CardDescription`: `text-[13px] text-tertiary mt-1`

### Badge (shadcn `Badge`)
Custom variants overriding shadcn defaults. See `reference/10-status-badge.tsx`.

- `variant="status"` (icon-led, the default) — icon + neutral text, no background fill
- `variant="soft-overdue"` / `soft-due-soon` / etc. — soft-colored pill with colored text (used sparingly, e.g., filter chips showing active status filter)
- `variant="mono"` — for tag-like content that's a code or identifier

### Dialog / Sheet / DropdownMenu / Popover / Tooltip
Use shadcn defaults with these overrides in `components/ui/`:
- Match radii to §7
- Match shadows to §7
- Match padding to §6
- Use tokens for all colors — no hex codes

### Input / Select / Textarea (shadcn)
- `h-9`, `rounded-md`, `border-hairline`, `bg-card`, `text-[14px]`, `text-primary`
- Placeholder: `text-quaternary`
- Focus: `outline outline-2 outline-cobalt outline-offset-0` (inset feel), border stays hairline
- Error: `border-overdue text-overdue`
- Disabled: `bg-subtle text-tertiary cursor-not-allowed`

### Tabs (shadcn `Tabs`)
- List: `border-b border-hairline`, no background
- Trigger: `h-10 px-4 text-[13px] text-tertiary`, active state: `text-primary` with a 2px cobalt underline (use `data-state=active` + a `::after` pseudo-element)
- Content: `pt-6`

### Tooltip
- `bg-primary text-canvas` (inverse — dark tooltip on light canvas, and vice-versa)
- `text-[12px] py-1.5 px-2.5 rounded shadow-dropdown`

### Toast (Sonner or shadcn `Sonner`)
- Position: bottom-right
- `bg-card border border-hairline shadow-dropdown rounded-lg p-4`
- Icon (16px) + title + optional description + close
- Success uses `--color-filed` icon; error uses `--color-overdue`; info uses `--color-cobalt`

---

## 10. Status semantics — the heart of the system

Read this carefully. Get it wrong and the whole product feels off.

### The four core statuses

| Status | Meaning | Icon | Color token |
|---|---|---|---|
| Overdue | Past due date, not filed | Filled circle with `!` | `--color-overdue` |
| Due soon | Due in ≤ 7 days | Filled circle with clock hand | `--color-due-soon` |
| Upcoming | Due in > 7 days | Outlined ring with dot | `--color-upcoming` |
| Filed | Completed, on record | Filled circle with check | `--color-filed` |

### Two visual variants — when to use which

**A. Row-level icon (default, use in tables and lists).**
- 16×16 icon in the leftmost cell of a table row
- Text of the row remains in `--color-text-primary` / `--color-text-secondary` (neutral)
- The relative time under the due date (e.g., "16 days overdue") *may* pick up the status color for emphasis — see `reference/06-compliance-dashboard.tsx`

**B. Soft pill badge (use in filter chips, KPI labels, standalone status indicators).**
- 24px pill, `rounded` (4px), padded `px-2 py-0.5`, `text-[11px] font-medium`
- Background: `--color-[status]-soft`
- Text: `--color-[status]`
- Optional 6px dot on the left (same color as text)

### Rules

1. Never combine the icon variant with the pill variant on the same element.
2. Never colorize a full row background based on status. Not even overdue.
3. Never use these colors on backgrounds larger than a 24px pill.
4. The icon is always 16px in tables. Never scale it up for emphasis — if a status needs emphasis, use the pill variant.
5. Icons live in `reference/04-status-icons.tsx`. Import from there. Do not redraw them.

### Extended statuses (used sparingly, reserved slots)

- `--color-notice` (warm violet) — for government notices (SCN, ITC mismatch). Icon: filled diamond with `!`.
- `draft` — no color, uses `--color-text-tertiary` for icon (outlined circle with dashed inner). For unsaved forms, draft filings.
- `in-progress` — uses `--color-cobalt`. Icon: filled circle with animated spinner. Only during actual async operations.

---

## 11. Data table pattern (canonical)

Every table in Finndesk follows this exact pattern. See `reference/08-data-table.tsx`.

### Structure
- Container: `bg-card border border-hairline rounded-lg overflow-hidden`
- Header row: `bg-subtle`, `text-[11px] tracking-[0.06em] uppercase text-tertiary font-medium`, `py-3 px-5`
- Body rows: `py-3 px-5`, `border-b border-hairline` (last row has no border), hover state: `bg-subtle`
- Row height: ~48px with 14px body text
- Column gap: `gap-6` (24px)

### Cell hierarchy (in every row)
Each row has 5 kinds of content, prioritized left-to-right:

1. **Status icon** (16px, no header label)
2. **Primary identity** (2-line: form/action name in Inter medium, meta description in tertiary 12px)
3. **Entity or context** (Inter secondary + mono state-code in a second line)
4. **Mono identifier** (GSTIN, PAN, TAN — mono 12px secondary)
5. **Due/date + relative time** (right-aligned, mono date primary + tertiary relative)

### Sort
- Sortable columns show a 12px `↕` arrow when inactive (tertiary), `↑` or `↓` (secondary) when active
- Clicking header toggles: asc → desc → default
- Sort state is React state; no server round-trip

### Filter
- Filter chips sit *above* the table, `gap-2`
- Each active filter is a pill (`bg-cobalt-soft text-cobalt`, `rounded-md`, `text-[12px]`, `h-7`, `px-2.5`) with an `×` remove button
- Empty state after all filters: "No filings match. Clear filters to see all 47 filings." with a "Clear filters" ghost button

### Empty state
- 240px vertical padding, centered
- 32px icon (soft-tertiary), title (`text-[15px] text-secondary font-medium`), description (`text-[13px] text-tertiary mt-1`), optional CTA button below

### Loading skeleton
- Same row structure with shimmering `bg-subtle` blocks
- Never show a spinner. Use skeleton for anything > 200ms.

### Bulk actions (when checkbox column present)
- Checkbox column becomes leftmost (before status icon)
- When ≥1 row selected, a floating action bar appears below the top bar: `sticky top-14`, `bg-card border border-hairline rounded-lg shadow-dropdown`, showing count + actions
- Actions: File selected, Assign to teammate, Export, Delete (destructive)

---

## 12. KPI card pattern (canonical)

See `reference/09-kpi-card.tsx`.

### Structure
- `bg-card border border-hairline rounded-lg`
- Padding: `p-5`
- Content vertical stack: label (with dot) → number → delta context

### The three elements
1. **Label** (`text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary`) with a 7px semantic dot inline
2. **Number** (mono, 36px, weight 500, letter-spacing -0.024em) — always tabular
3. **Delta context** (`text-[12px] text-secondary mt-2`), one short sentence with an inline arrow character showing direction

### Delta arrow rules
- `↓` when the change is *good* (fewer overdue = good) → arrow color `--color-filed`
- `↑` when the change is *bad* (more overdue = bad) → arrow color `--color-overdue`
- Neutral change or context → arrow is `·` in tertiary color
- The arrow character is `↑` / `↓` / `·`, not an emoji or SVG. Wrap in a `<span>` with color class.

### KPI row layout
- Grid, `grid-cols-3 gap-3` on the compliance dashboard
- Cap table dashboard uses `grid-cols-4 gap-3`
- KPIs are equal width. Never variable-width in a row.

---

## 13. Screen inventory (~20 screens)

See `reference/13-screens-inventory.md` for the full list with layout notes. High-level tour:

**Compliance module (7 screens)**
1. Compliance Dashboard (canonical) — `reference/06-compliance-dashboard.tsx`
2. All Filings (full table view with more filters)
3. Filing Detail (drawer or dedicated page)
4. Filing Timeline (per-entity view)
5. Notices (government notice tracker)
6. Compliance Calendar (month view)
7. Empty state / onboarding

**Cap Table module (8 screens)**
8. Cap Table Dashboard (KPIs: total shareholders, total shares, options pool, dilution)
9. Shareholders (table)
10. Transfers (table + timeline)
11. ESOP Plans (list)
12. Grants (table)
13. Vesting Schedule (per-grant visualization)
14. Exercise Log (table)
15. ESOP Accounting Ledger (accounting-specific table)

**Ops modules (5 screens)**
16. GSTIN Management (list of GSTINs + entity mapping)
17. DSC Module (list of DSCs + expiry tracker)
18. Password Vault (encrypted credential store)
19. License Repository (list + expiry alerts)
20. Tasks (list + kanban toggle)

**Cross-cutting (3 screens)**
21. Global Search results
22. Settings (Account, Team, Billing, Notifications)
23. Notifications inbox / Action center

Auth flows (OTP login, entity creation) are separate and use a different layout (centered card, no rail).

---

## 14. Data patterns (frontend-only prototype)

**Everything is dummy data. Never write server components that fetch. Never mention Postgres, Prisma, or any DB.**

### Where data lives
- `data/entities.ts` — the 3 entities (Ashira Foods, Northline Freight, Kanjivaram Textiles) with GSTINs, PANs, TANs, addresses
- `data/filings.ts` — ~40 filings across statuses and periods
- `data/cap-table.ts` — shareholders, share classes, transfers
- `data/esop.ts` — plans, grants, vesting schedules, exercises
- `data/users.ts` — the logged-in user + 3-4 teammates
- `data/notices.ts` — 5-8 sample government notices
- `data/tasks.ts` — 10-12 tasks
- `data/dsc.ts`, `data/vault.ts`, `data/licenses.ts` — as needed

Load examples from `reference/05-sample-data.ts` and follow the shape.

### How interactivity works
- All actions dispatch to local React state or Zustand (create a `store/` folder with slices per module)
- "File now" → adds a filing to a mutable list, moves it to "Filed" status, shows a toast, closes drawer
- Filter change → updates URL query params via `useRouter` (Next.js 16 app router), filter derives from URL state
- Sort → same
- Search → local filter across in-memory data with `useDeferredValue`
- OTP → any 6 digits work
- Passwords/OAuth → no real auth. The user is always "Turia Kapoor" from `data/users.ts`

### Where to fake async
- Add 300-600ms delays on "File" actions, "Add shareholder", "Create grant" — via `await new Promise(r => setTimeout(r, 400))`
- Show button `Loading...` state during the delay
- Skeleton on initial page load (fake this with a 200ms delay)

### Rules
- No fetch, no axios, no server actions with actual work
- No `.env` variables for API URLs
- No Prisma imports, no `@prisma/client` in package.json
- Every screen must render on hard refresh without hydration errors

---

## 15. Dark theme

Both themes are first-class. Toggle lives in the user chip dropdown and in Settings.

### How it works
- `data-theme` attribute on `<html>` — either `light` or `dark`
- Toggle managed by `next-themes` package (add it)
- All tokens are CSS custom properties that flip based on the attribute
- No component code branches on theme — everything reads from tokens

### Dark theme character
Dark mode is a warm dark charcoal, not pure black. It preserves the "warm paper" personality of the brand — just inverted. Deep warm graphite with cobalt shifted brighter for legibility.

Full palette in `reference/01-tokens.css`. Key shifts:
- Canvas: warm `#151412`
- Card: `#1D1B18`
- Cobalt: brightens to `#5A73FF` for contrast
- Semantic colors all shift 15-20% lighter to maintain legibility on dark
- Text primary: `#F3F1EA` (warm off-white, not `#FFFFFF`)

### Rules
1. Never hardcode hex values in components. Always tokens.
2. Test every screen in both themes before considering it done.
3. Images and icons that have color must be theme-aware (SVG with `currentColor` or two versions).
4. The logo has both a light-mode and dark-mode variant.

---

## 16. Do's and don'ts

### Do
- Load `reference/06-compliance-dashboard.tsx` as your visual reference before starting a new screen. When in doubt, mirror its patterns.
- Use tokens (`bg-canvas`, `text-primary`) not hex values. Ever.
- Use `font-mono` on any span containing an identifier, date, or number.
- Test both themes.
- Match density: 48px table rows, 36px inputs, 40px icon rail buttons.
- Use shadcn primitives as the base for every interactive element.
- Add loading states for any action taking >200ms.

### Don't
- Don't use `#FFFFFF` as canvas background — that's `#FAF9F6` (light) or `#151412` (dark).
- Don't use gradients anywhere. Not on buttons, not on backgrounds.
- Don't use box shadows on cards, buttons, or table rows.
- Don't use `rounded-full` on buttons (except tiny icon buttons in table rows).
- Don't use emoji as icons. Ever. Use SVG.
- Don't invent new colors. If you need a color that isn't in the palette, ask.
- Don't use different fonts than Inter + IBM Plex Mono.
- Don't use more than 5 cobalt elements per visible viewport.
- Don't put filter chips inside the table container — they sit above it, separately.
- Don't reproduce the visual patterns of ClearTax, TaxGenie, or any incumbent Indian compliance product. Look at Linear, Mercury, Attio, Carta.
- Don't use Server Components for data — everything is Client Components with local state. This is a prototype.
- Don't ask the user to "connect" a database or auth. It's a frontend-only prototype.

---

## 17. Pre-delivery checklist

Before you tell the user a screen is done, verify every item in `QUALITY_CHECKLIST.md` at the root of this skill. Do not skip. If any item fails, fix before delivery.

The most common failures I've seen:
1. Canvas is `#FFFFFF` instead of `#FAF9F6` (forgot to set body background)
2. Numbers use Inter instead of IBM Plex Mono (forgot `font-mono` on the span)
3. Dark theme not tested (screen looks broken)
4. Row height wrong (used `py-2` = 40px instead of `py-3` = 48px)
5. Cobalt used more than 5 times on screen (as decoration, not signal)
6. Border radius wrong (used `rounded-xl` on cards)
7. Emoji in an empty state or button

If in doubt, load the canonical compliance dashboard reference and compare structure line-by-line.

---

## 18. When you're stuck

- Cannot find a token? Load `reference/01-tokens.css` and search.
- Cannot find a component pattern? Load `reference/06-compliance-dashboard.tsx` — the canonical screen uses ~80% of the system.
- Cannot decide between two options? Pick the more restrained one. This is compliance software.
- User is asking for something not in the screen inventory? Ask, don't invent.
- Something feels "off"? Compare side-by-side against Linear or Mercury. If they wouldn't ship it, you shouldn't either.
