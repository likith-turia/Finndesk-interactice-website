# Finndesk — Quality Checklist

**Run this checklist before telling the user any screen or feature is done.** Every item must pass. If any item fails, fix before delivery. This is what separates a system that ships to production from a system that drifts.

Use this as a self-audit. If you can't confidently check an item, you haven't verified it.

---

## Foundation (verify once at project setup, then never again)

- [ ] `next-themes` installed and wired via `attribute="data-theme"` in root layout
- [ ] Inter loaded via `next/font/google` with `variable: '--font-inter'`
- [ ] IBM Plex Mono loaded via `next/font/google` with `variable: '--font-ibm-plex-mono'`
- [ ] `tokens.css` imported before Tailwind in `globals.css`
- [ ] `@theme` block in globals.css maps all tokens to Tailwind
- [ ] Body background renders `#FAF9F6` in light mode (NOT `#FFFFFF`)
- [ ] Body background renders `#151412` in dark mode (NOT `#000000`)
- [ ] shadcn/ui installed and CLI initialized (`components/ui/` populated)
- [ ] `cn` utility available at `@/lib/utils`
- [ ] `data/` folder contains typed sample data files matching `reference/05-sample-data.ts`

---

## Color usage (per-screen check)

- [ ] Zero hex codes in component code. Everything references CSS custom properties or Tailwind utilities backed by tokens.
- [ ] No `bg-white` used for canvas — canvas is `bg-canvas`.
- [ ] No `text-black` or `text-gray-*` anywhere — always `text-primary`, `text-secondary`, `text-tertiary`, `text-quaternary`.
- [ ] No `border-gray-*` — always `border-hairline` or `border-hairline-strong`.
- [ ] Cobalt (`text-cobalt` / `bg-cobalt`) appears on ≤5 elements per visible viewport. Count them.
- [ ] Semantic colors (overdue/due-soon/upcoming/filed/notice) never appear on backgrounds larger than a 24×24 pill or a 16×16 icon.
- [ ] No colored row backgrounds anywhere.

---

## Typography

- [ ] Every GSTIN, PAN, TAN, CIN wrapped in a `<span className="font-mono">`.
- [ ] Every ₹ amount wrapped in `font-mono`.
- [ ] Every date (in table cells or metadata) wrapped in `font-mono`.
- [ ] Every filing period (`May 2026`, `Q4 FY25-26`) wrapped in `font-mono`.
- [ ] Every KPI number uses `kpi-number` class or `font-mono` with size ≥24px.
- [ ] No font other than Inter and IBM Plex Mono anywhere in the app.
- [ ] Page titles are 24px (not 28px, not 32px).
- [ ] Section titles are 18px.
- [ ] Body copy is 14px default, 13px for secondary.
- [ ] No font sizes outside the type scale in §5 of SKILL.md.

---

## Density & spacing

- [ ] Table rows are 48px tall (achieved via `py-3` on `text-[14px]` or `text-sm` content).
- [ ] Row internal horizontal padding is `px-5` (20px).
- [ ] Cards use `p-5` (20px) or `p-6` (24px) padding — never `p-4` or `p-8`.
- [ ] Section spacing uses `space-y-8` (32px) — never larger.
- [ ] Buttons are 36px tall (`h-9`), not 40px or 32px.
- [ ] Inputs are 36px tall (`h-9`).
- [ ] Icon rail buttons are 40×40 (`h-10 w-10`).
- [ ] Top bar is 56px tall (`h-14`).

---

## Radii

- [ ] Cards, tables, drawers, dialogs use `rounded-lg` (8px).
- [ ] Buttons, inputs, selects, filter chips use `rounded-md` (6px).
- [ ] Small badges/dots use `rounded` (4px) or `rounded-sm`.
- [ ] Avatars use `rounded-full`.
- [ ] No `rounded-xl` (12px+) or `rounded-2xl` anywhere except tiny icon buttons that need `rounded-full`.

---

## Shadows

- [ ] Cards have NO shadows. They use `border border-hairline`.
- [ ] Table rows have NO shadows.
- [ ] Buttons have NO shadows.
- [ ] Dropdowns use `shadow-dropdown`.
- [ ] Dialogs and Sheets use `shadow-dialog`.
- [ ] Toasts use `shadow-toast`.
- [ ] No `shadow-2xl` or `shadow-lg` from Tailwind defaults anywhere.

---

## Status semantics

- [ ] All status displays in tables use the icon-led variant (16px icon in leftmost cell, neutral text).
- [ ] Row-level relative-time text (e.g., "16 days overdue") uses the semantic color for overdue/due-soon; upcoming stays tertiary; filed uses filed color.
- [ ] Status icons imported from `reference/04-status-icons.tsx` — none redrawn inline.
- [ ] No emoji anywhere in the app (empty states, buttons, toasts, chips — nothing).
- [ ] Filter chips for active status filter use the soft-pill variant (bg + colored text), not the icon variant.

---

## Interactivity (frontend-only prototype)

- [ ] No `fetch()` calls that go to real URLs.
- [ ] No `@prisma/client`, `pg`, or any DB library imports.
- [ ] No `.env.local` variables for API URLs.
- [ ] All data imports come from `@/data/*`.
- [ ] Forms validate but submit to local React state (or Zustand).
- [ ] OTP flow accepts any 6-digit input.
- [ ] "File now" / "Add shareholder" / "Create grant" actions have 300–600ms fake `setTimeout` delays.
- [ ] Buttons show a `Loading...` state during fake async.
- [ ] Toasts fire on successful actions (Sonner).
- [ ] Empty states show for filtered results with 0 matches.

---

## Dark mode

- [ ] Every screen renders correctly in `data-theme="dark"`.
- [ ] Theme toggle in top bar (or user chip dropdown) works.
- [ ] No `text-black` / `bg-white` that breaks on dark. Everything uses tokens.
- [ ] SVG icons use `currentColor` or theme-aware fill so they invert.
- [ ] Semantic colors are legible on dark backgrounds (they should be — tokens.css handles this).

---

## shadcn/ui usage

- [ ] Every interactive primitive uses shadcn where one exists (Button, Input, Select, Dialog, Sheet, DropdownMenu, Tooltip, Popover, Tabs, Toast).
- [ ] Custom-styled variants are added to shadcn primitives (not replaced with new components).
- [ ] `Card` component from shadcn is used for card containers.
- [ ] `Table` is either shadcn `Table` primitive or a custom table following the same accessibility patterns (`<table>`/`<thead>`/`<tbody>` semantics preserved).

---

## Responsive — desktop, tablet, mobile (all three, every screen)

- [ ] Screen tested at 1440px (desktop): rail visible, full chrome, grid table.
- [ ] Screen tested at 834px (tablet): rail hidden, hamburger visible top-left, drawer nav opens/closes cleanly with backdrop, KPI grid drops to 2 columns.
- [ ] Screen tested at 390px (mobile): every data table renders as a stacked card list, NOT a horizontally-scrolling grid and NOT truncated columns.
- [ ] Content container uses `w-[min(94vw,1600px)]` or similar responsive width — never a hard `max-w-[1280px]` that leaves dead margin on wide monitors.
- [ ] No page-level horizontal scroll at any width (internal scroll within a filter-chip row is fine).
- [ ] Search collapses to icon-only below 640px and opens a full-screen overlay on tap — not a cramped inline input.
- [ ] Sheets/drawers go full-width below 640px; dialogs become bottom sheets below 640px instead of staying centered.
- [ ] All tap targets are ≥40×40px on mobile — check rail-equivalent drawer items, icon buttons, and card row taps.
- [ ] Body scroll locks while the mobile nav drawer or mobile search overlay is open.
- [ ] KPI numbers shrink at mobile width (`text-[22px] sm:text-[28px] lg:text-[36px]`) — a 36px mono number does not fit a 2-column mobile KPI card.

## Accessibility

- [ ] Every button and link has an accessible name (visible text, aria-label, or wrapping label).
- [ ] Focus rings visible on keyboard nav (`:focus-visible` → cobalt outline).
- [ ] Every status icon has `aria-label` matching its semantic meaning ("Overdue", "Due soon", etc.).
- [ ] Sortable table headers are `<button>` elements with `aria-sort` attribute.
- [ ] Modals trap focus (shadcn Dialog does this by default).
- [ ] Color is never the only signal for status — icon shape + text label always accompany color.
- [ ] Minimum tap target 40×40 for interactive elements (except link text inline).

---

## Content & tone

- [ ] No lorem ipsum anywhere. All copy is real Finndesk content or realistic Indian company data.
- [ ] All entity names, GSTINs, PANs match the data in `reference/05-sample-data.ts`.
- [ ] Amounts in Indian numbering (lakhs, crores). Use `formatINR()` from sample-data helpers.
- [ ] Dates formatted `20 Jun 2026` (day + short month + full year).
- [ ] No mention of WhatsApp anywhere in the app (per Finndesk product memory — channels are email, Teams, Slack, Google Chat only).
- [ ] Button labels are verb-first ("Add filing", not "Filing add"). Use Title Case.
- [ ] Table column headers use SMALL CAPS with `.table-header` class.

---

## Anti-patterns to catch (common failures)

- [ ] Screen doesn't look like ClearTax, TaxGenie, or other Indian incumbents.
- [ ] No gradients anywhere (buttons, backgrounds, borders).
- [ ] No inline shadows on cards or table rows.
- [ ] No `rounded-full` on regular buttons (only tiny icon buttons in table rows).
- [ ] No colored row backgrounds based on status.
- [ ] No emoji.
- [ ] No 3rd font. No Roboto, no system-ui outside the fallback stack.
- [ ] No `text-sm` or `text-base` sprinkled outside the type scale.
- [ ] No `text-red-500` / `text-green-600` — always semantic tokens.
- [ ] No `rounded-xl` on cards.

---

## Before delivering a screen

Do one full pass through the file and answer, out loud, in the conversation:
1. "The canvas is `bg-canvas` on the body." — verify.
2. "Every numeric span is wrapped in `font-mono`." — grep the file.
3. "Every color reference is a token." — grep for `#`.
4. "The screen renders in dark mode without visual break." — toggle and inspect.
5. "The screen matches the density (48px rows, 36px inputs)." — inspect one row and one input.
6. "Every shadcn primitive uses my override styling." — spot-check one Button and one Card.
7. "No mention of WhatsApp, no emoji, no `#FFFFFF` canvas." — search the file.

If all 7 pass, deliver. If any fail, fix first.

---

## Sign-off statement

When delivering, include this in your response:

> "This screen has been audited against QUALITY_CHECKLIST.md. All items pass. Both themes render correctly. All numeric spans use font-mono. Status uses the icon-led system. Cobalt appears on N elements per viewport (where N ≤ 5)."

If you can't say this honestly, don't say the screen is done.
