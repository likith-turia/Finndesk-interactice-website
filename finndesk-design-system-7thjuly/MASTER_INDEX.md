# Finndesk Design System — Master Index

**One place to see everything.** What's in the package, what shadcn primitives back every component, what the full tech stack is.

---

## Contents of this package

```
finndesk-design-system/
│
├── SKILL.md                              # The brain — Claude Code loads this first
├── HANDOFF_TO_CLAUDE_CODE.md             # Your instructions: how to hand off
├── QUALITY_CHECKLIST.md                  # Pre-delivery gate every screen must pass
├── MASTER_INDEX.md                       # This file
│
└── reference/
    ├── 01-tokens.css                     # Design tokens (CSS custom properties) — light + dark
    ├── 02-globals.css                    # Tailwind v4 @theme + globals + base styles
    ├── 03-fonts.ts                       # Inter + IBM Plex Mono setup for next/font
    ├── 04-status-icons.tsx               # 7 semantic icon components (Overdue, Due soon, etc.)
    ├── 05-sample-data.ts                 # Realistic Indian dummy data + helper functions
    ├── 06-compliance-dashboard.tsx       # CANONICAL SCREEN 1 — the compliance dashboard
    ├── 07-app-shell.tsx                  # Persistent top bar + icon rail (56×56 grid)
    ├── 08-data-table.tsx                 # Reusable DataTable component
    ├── 09-kpi-card.tsx                   # Reusable KPICard component
    ├── 10-status-badge.tsx               # Soft-pill status variant (filter chips, etc.)
    ├── 11-cap-table-shareholders.tsx     # CANONICAL SCREEN 2 — numeric-heavy screen
    ├── 12-interaction-patterns.md        # Motion, timing, easing, loading states
    ├── 13-screens-inventory.md           # All ~20 screens spec'd out
    ├── 14-form-patterns.tsx              # Canonical drawer form (Add Filing)
    └── 15-nextjs-conventions.md          # Next.js 16 / React 19 setup rules
```

---

## The tech stack Claude Code will use

Everything in the skill assumes and only assumes these dependencies. No hidden requirements.

### Runtime
| Package | Version | Purpose |
|---|---|---|
| `next` | `^16` | React framework, App Router |
| `react` | `^19` | UI library |
| `react-dom` | `^19` | |
| `typescript` | `^5.5` | Types |

### Styling
| Package | Version | Purpose |
|---|---|---|
| `tailwindcss` | `^4` | CSS-first utility framework |
| `@tailwindcss/postcss` | `^4` | PostCSS plugin for Tailwind v4 |
| `postcss` | `^8` | PostCSS runtime |

### UI system
| Package | Version | Purpose |
|---|---|---|
| `shadcn` (CLI) | latest | Component installer |
| `@radix-ui/*` | latest | Primitives that shadcn wraps |
| `class-variance-authority` | `^0.7` | Variant management (shadcn dep) |
| `clsx` | `^2` | Class merging |
| `tailwind-merge` | `^2` | Conflict resolution for class names |
| `lucide-react` | latest | (Optional) icon library. We use custom SVG for status icons — see `04-status-icons.tsx` |

### App-level
| Package | Version | Purpose |
|---|---|---|
| `next-themes` | `^0.3` | Light/dark theme switcher |
| `zustand` | `^5` | Global state for entity switcher, notifications |
| `sonner` | `^1.5` | Toast notifications (shadcn recommends this) |
| `recharts` | `^2.12` | Ownership pie, vesting timeline, KPI charts |
| `@dnd-kit/core` | `^6` | Kanban drag-and-drop on tasks screen |
| `@dnd-kit/sortable` | `^8` | |
| `@dnd-kit/utilities` | `^3` | |
| `framer-motion` | `^11` | (Only when Tailwind transitions aren't enough — sparingly) |

### Fonts (via `next/font/google`)
| Font | Where |
|---|---|
| Inter (400, 500, 600, 700) | UI, body copy, headings |
| IBM Plex Mono (400, 500, 600) | All identifiers, dates, ₹ amounts, numeric spans |

### Not used (explicitly not in the stack)
- No CSS-in-JS libraries (Emotion, styled-components, etc.)
- No component libraries besides shadcn/ui (no MUI, no Chakra, no Ant Design)
- No date libraries in v1 (native Date + custom `formatDate` helper is enough — add `date-fns` later if the timeline chart needs it)
- No form libraries in v1 (native state + validation is enough — add `react-hook-form` + `zod` when forms get complex)
- No API/data-fetching (SWR, TanStack Query, Apollo) — this is a frontend-only prototype
- No auth libraries — OTP is fake
- No analytics — PostHog is on the marketing site, not the app

---

## shadcn/ui traceability — every component mapped

Every interactive element in Finndesk is either a shadcn primitive or a custom component built ON a shadcn primitive. Nothing invented from scratch when shadcn has it.

### shadcn primitives you install via `npx shadcn@latest add <name>`

| Primitive | Used for | Custom styling? |
|---|---|---|
| `button` | Every button in the app | Yes — variants remapped to cobalt/secondary/ghost/destructive |
| `input` | All text inputs, search, form fields | Yes — height 36px, border-hairline, focus cobalt ring |
| `select` | Filing type, entity, assignee dropdowns | Yes — matches input styling |
| `dropdown-menu` | Entity switcher, filter dropdowns, user chip menu | Yes — shadow-dropdown, hairline border |
| `dialog` | Confirmation modals, small forms | Yes — shadow-dialog, 8px radius |
| `sheet` | Filing detail drawer, Add filing drawer | Yes — 480px width, hairline-strong left border |
| `tooltip` | Icon rail labels, action tooltips, help hints | Yes — inverse (dark bg on light theme) |
| `popover` | Notifications popover, date picker container | Yes — matches dropdown styling |
| `tabs` | Filing detail (Overview / Documents / Timeline / Comments), Settings | Yes — cobalt underline on active, hairline border-b |
| `card` | KPI cards, cap table cards, plan cards | Yes — border-hairline, no shadow, `rounded-lg` |
| `badge` | Status pills, share class chips, role labels | Yes — soft-pill variants added per status |
| `table` | (Optional) — we use a bespoke `DataTable` component but the accessibility semantics mirror shadcn's Table | Custom, matches semantics |
| `checkbox` | Bulk selection in tables, form fields | Yes — cobalt fill when checked |
| `switch` | Notification preferences | Yes — cobalt when on |
| `label` | Every form field label | Yes — 12px, medium, text-secondary |
| `textarea` | Notes fields | Yes — matches input, no resize |
| `command` | ⌘K global search palette | Yes — used inside Dialog with our styling |
| `separator` | Dividers in menus and settings | Yes — uses `--color-hairline` |
| `scroll-area` | Long lists in drawers, notification popover | Default styling fine |
| `alert-dialog` | Destructive confirmations (Delete filing?) | Yes — overdue action button |
| `progress` | Vesting progress, KPI utilization bars, ESOP pool utilization | Yes — cobalt fill, hairline track |
| `skeleton` | All loading states | Yes — override shimmer to 1400ms + warm gradient |
| `form` | Wraps react-hook-form + zod resolver (add later) | Yes — matches Field pattern in `14-form-patterns.tsx` |
| `calendar` | Compliance calendar month view, date picker | Yes — cobalt today marker, semantic dots for filings |
| `avatar` | User chip, team member cells | Yes — colored circle with initials (per user color) |
| `sonner` | Toast notifications | Yes — bg-card, hairline border, shadow-toast |
| `radio-group` | Filing frequency selector (monthly/quarterly/annual) | Yes — cobalt indicator |
| `input-otp` | 6-digit OTP verify screen | Yes — 6 boxes, mono font, cobalt focus |

**Install command (all at once):**
```bash
npx shadcn@latest add button input select dropdown-menu dialog sheet tooltip popover tabs card badge table checkbox switch label textarea command separator scroll-area alert-dialog progress skeleton form calendar avatar sonner radio-group input-otp
```

### Custom components built ON shadcn primitives

These live in `components/` (not `components/ui/`) and are shipped in the reference folder:

| Custom component | Wraps / uses | Reference file |
|---|---|---|
| `StatusIcon` (7 variants) | Pure SVG — no shadcn | `04-status-icons.tsx` |
| `AppShell` (top bar + rail) | Uses `DropdownMenu`, `Tooltip` | `07-app-shell.tsx` |
| `DataTable` | Semantic-mirrors shadcn `Table` | `08-data-table.tsx` |
| `EmptyState` | Pure presentational | `08-data-table.tsx` |
| `KPICard` | Pure presentational (uses `Card` styling) | `09-kpi-card.tsx` |
| `StatusBadge` | Custom pill — uses `Badge` primitives conceptually | `10-status-badge.tsx` |
| `FilterChip` | Custom button styling | (Inline in `11-cap-table-shareholders.tsx`) |
| `AddFilingDrawer` | Composes `Sheet` + `Select` + `Input` + `RadioGroup` + `Textarea` + `Button` + `Label` | `14-form-patterns.tsx` |
| `Field` (form field wrapper) | Wraps `Label` + children + error/helper text | `14-form-patterns.tsx` |
| `FormSection` | Group wrapper — no shadcn | `14-form-patterns.tsx` |

### What's NOT built on shadcn

The following are pure implementations we own:
- **Status icons** (7 SVG components) — custom SVG. Not from Lucide, not from shadcn.
- **Ownership stacked bar** (in cap table) — pure CSS/HTML.
- **Vesting timeline chart** (grant detail) — Recharts, not shadcn.
- **Ownership pie chart** (cap table overview) — Recharts.

**Everything else has shadcn under it.** Nothing invented from scratch that shadcn already provides.

---

## Everything Claude Code will do — reviewed

At the end of the build, Claude Code will have produced:
- ~20 screens across 4 phases
- Both light and dark themes on every screen
- Realistic Indian dummy data (3 entities, 17 filings, cap table with 7 shareholders, 6 ESOP grants, 3 notices, 6 tasks, 3 DSCs, 4 licenses)
- Full app shell (top bar + rail) persistent across routes
- Interactive filters, sorting, drawers, dialogs
- ⌘K global search with results across sections
- OTP auth flow (accepts any 6 digits)
- Kanban drag-and-drop on the tasks screen
- Vesting timeline chart on grant detail
- Ownership pie chart on cap table
- Full accessibility (focus rings, ARIA labels, keyboard nav, screen reader labels)
- Zero backend, zero database, all in-memory state

---

## Sanity check — before you hand this off

Confirm you have downloaded:
- [ ] `finndesk-design-system.zip` (the whole package)

Verify the zip contains:
- [ ] `SKILL.md` at root
- [ ] `HANDOFF_TO_CLAUDE_CODE.md` at root
- [ ] `QUALITY_CHECKLIST.md` at root
- [ ] `MASTER_INDEX.md` at root (this file)
- [ ] 14 files in `reference/`

Confirm the tech stack matches your dev team's expectations:
- [ ] They're OK with Next.js 16 (or willing to run 15 if 16 isn't ready — the design system doesn't require 16-only features)
- [ ] They're OK with Tailwind v4 (or 3.4 — SKILL.md's tokens work in both; the `@theme` syntax is v4-specific, v3 uses `tailwind.config.ts` with the same values)
- [ ] They have the shadcn/ui license enabled

---

## Final note

This skill is designed to be self-sufficient. You should not need to explain anything about the design to Claude Code beyond what's in these files. If Claude Code asks a question the skill doesn't answer, that's a gap in the skill — tell me, and I'll patch it.
