# Finndesk Prototype — Product & Build Status

> Living doc. Update this whenever a phase completes or scope changes. This is the single source of truth for "what's done, what's next, how to proceed" — read this before resuming work in a new session.

## ⚠ 2026-07-07 — design system v4 + PRD v2 supersede everything below this line

Everything from "What this is" through "Open items (non-blocking)" below describes the **v3 build**: single-company/multi-GSTIN model, Mercury design system (purple/teal, DM Sans + DM Mono), `src/` directory. That model and visual system are retired. Kept in this file (not deleted) because the **business logic is still valuable and reusable** — see below.

**Current state (read this first):**
- **Design system v4** (`finndesk-design-system-7thjuly/`) is locked and wired in: warm paper canvas `#FAF9F6`, cobalt `#2540DE` single accent, icon-led status, Inter + IBM Plex Mono, tokens in `app/tokens.css`/`app/globals.css`. Fully responsive (desktop/tablet/mobile, `w-[min(94vw,1600px)]` container, table→card conversion on mobile) — proven on two screens: Compliance Dashboard (`app/(app)/compliance/`) and Cap Table → Shareholders (`app/(app)/cap-table/shareholders/`).
- **New PRD**: `docs/PRD_v2_TRD.md` replaces `docs/PRD.md` — moves from "one company, many GSTINs" to a true **multi-entity model** (Entity → Credentials with independent sync frequency, Admin/Member roles with a Cap-Table/ESOP access flag).
- **Full phase roadmap**: `docs/BUILD_PLAN.md` — data model foundation, then 14 phases (Auth/Onboarding → Settings/Vault → Notices → Compliance Calendar → Dashboard → DSC → Licenses → User Mgmt → Cap Table → ESOP → Task Manager (blocked on spec) → Action Center stub → Unified Calendar).
- **The old `src/` tree is off-disk right now** (cleared to make room for the new root-level `app/` router) but **fully intact in git at commit `a104039`** — the CAPTABLE_PLAN.md phases described below (all 8, done) and the field-completeness audit are real, reusable business logic for the new Cap Table/ESOP phases. Port, don't re-derive.

Read `docs/BUILD_PLAN.md` for the actual current plan. The rest of this file is historical reference for what logic already exists to port.

**Phase 0 — data model foundation: done (2026-07-07).**
- `data/entities.ts` — `Entity.status: 'Active' | 'Inactive'` added.
- `data/credentials.ts` (new) — `Credential` type (entityId, type GSTIN/PAN/TAN, identifierValue, username, password, syncFrequencyDays 1/3/5/10/15/20, status, lastSyncedAt) + seed data derived from existing entities' GSTINs/PAN/TAN. `Entity.gstins`/`.pan`/`.tan` stay as-is for identifier display (non-breaking for the two existing screens); `Credential` is the new source of truth for the auth/sync layer that Settings/Vault (Phase 2) will read and write.
- `data/users.ts` — `User.permissionRole: 'Admin' | 'Member'` + `User.capTableEsopAccess: boolean` added, seeded per persona (Founder/CFO → Admin; Finance Controller/Company Secretary → Member with the Cap Table/ESOP flag on, matching their described persona needs).
- `lib/permissions.ts` (new) — `getCurrentUser()` + `canAccessModule(user, module)` gating helper (`'settings' | 'userManagement' | 'capTable' | 'esop' | 'vault'`); Vault is hard-coded Admin-only per the open item in the PRD.
- Verified: `tsc --noEmit` clean, `npm run build` clean, both existing screens (`/compliance`, `/cap-table/shareholders`) still 200 — no regressions from the data model change.

**Phase 1 — Auth + Onboarding: done (2026-07-07), rebuilt to design system v4 (2026-07-07).**

*Original build (2026-07-07):*
- Restyled 9 shadcn primitives (`Input`, `Textarea`, `Select`, `InputOTP`, `RadioGroup`, `Checkbox`, `Switch`, `Card`) to match SKILL.md §9 — hairline borders, cobalt focus rings, no shadows except dropdown/dialog.
- `components/form-field.tsx` — canonical `Field` wrapper (label + input + error/helper text), reused across all forms.
- `store/directory-store.ts` — Zustand + `persist` store for entities/credentials/users. Phase 2 (Settings) reads/writes the same store.
- `app/page.tsx` redirects to `/login`.

*Rebuilt to design system v4 (2026-07-07) — 5 files replaced:*
- **Auth layout** (`app/(auth)/layout.tsx`): tagline "India's compliance stack, finally worth using." above card, social proof ("Trusted by founders, CFOs and finance teams at 120+ companies.") below.
- **Login** (`app/(auth)/login/page.tsx`): cobalt eyebrow, 22px title, segmented email/phone toggle (styled pill, `aria-pressed`), `+91` prefix on phone field.
- **Signup** (`app/(auth)/signup/page.tsx`): cobalt eyebrow, three fields, `+91` prefix.
- **Verify** (`app/(auth)/verify/page.tsx`): cobalt eyebrow, target shown in `font-mono`, resend countdown right-aligned.
- **Onboarding** (`app/onboarding/page.tsx`): split-panel wizard — 220px left rail with step dots (done/active/skipped/pending states, connecting lines, credentials progress bar) + right content panel. Mobile collapses to horizontal scrollable step strip. GSTIN step: inline repeatable cards with GSTIN + sync frequency + portal username + portal password (state auto-derived from prefix). PAN/TAN steps: identifier + username + password + sync frequency. All business logic (store writes, GSTIN derivation, bulk upload, sessionStorage prefill) unchanged.

*Quality checklist pass (2026-07-07):*
- Zero hex codes in component styling ✓
- No `bg-white`, `text-black`, `text-gray-*`, `border-gray-*` ✓
- No `rounded-xl`, `shadow-lg`, gradients, emoji ✓
- `aria-pressed` on segmented toggle ✓
- `aria-label` on step rail dots ✓
- SSR-safe `useState` initializer (no `Math.random()`) ✓
- `tsc --noEmit` clean ✓
- Dark mode: all values via tokens — visually verify on first run
- Responsive: auth card max-w-[420px] stacks naturally; onboarding mobile strip verified

**Known scope simplification:** mid-step progress does not persist across a hard reload — only committed entities/credentials/users do (localStorage-backed store). Full resume is Settings' job (Phase 2).

**Next up: Phase 2 — Settings + Password Vault** (per `docs/BUILD_PLAN.md`).

---

## What this was (v3, superseded)

Frontend-only prototype of Finndesk, scoped down from the real multi-company product to **one company, multiple GSTINs**. Stack: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript + Tailwind v4 + shadcn/ui (`base-nova` style, Base UI primitives, pulled from shadcn-studio). Auth v5 + Postgres + Express deferred — everything today is mock data in React state/localStorage.

Design system: Finndesk Mercury Design System v3.0 tokens (purple `#5266eb` primary, teal `#0D9488`, navy `#162032` shell, DM Sans + DM Mono) wired into shadcn's semantic CSS variables in `src/app/globals.css`.

Auth: OTP-only, no passwords, business-email only (personal domains blocked), dummy 4-digit OTP, mock session in localStorage. No forced onboarding — user lands straight in the dashboard and can add GSTINs whenever.

Full detail docs:
- [PRD.md](./PRD.md) — product requirements, phase list, sidebar IA (superseded by [PRD_v2_TRD.md](./PRD_v2_TRD.md))
- [CAPTABLE_PLAN.md](./CAPTABLE_PLAN.md) — Captable module phase-by-phase reference (source: reference `FinnDesk.html` file) — **still the reference for porting Cap Table/ESOP logic in the new build**

## Done

- **App shell**: topbar + sidebar (desktop) / drawer (mobile), 10 nav items (5 real, 5 coming-soon), Mercury tokens throughout.
- **Auth**: signup/login pages, Finndesk-branded split-screen (real marketing copy from finndesk.com), OTP form (email+phone → 4-digit OTP → mock session).
- **Dashboard**: KPI cards (overdue/due this week/filed this month), empty state pointing to GSTIN add.
- **Design system components**: `KpiCard` (accent bar + icon chip + DM Mono numerals, 5 tones) and `AvatarChip` (deterministic brand-palette initials) — applied across Dashboard, Shareholders, Issuances.
- **Captable Phase 1** (`src/app/(app)/cap-table/`): Shareholders (list/add/edit/delete, holding %), Share Classes (list/add), Issuances (flat allotment history/add). State lives in `CaptableProvider` (`src/lib/captable-context.tsx`) so it persists across tab navigation within the module.
- **Captable Phase 2 — Transfers**: 3-step wizard (select certificate → transfer details → review/confirm) at `/cap-table/transfers`, plus a Transfer History table. Scoped down from the reference's arbitrary N-way certificate splitting to a single-recipient-per-transfer flow (still supports partial transfer — remainder stays with the original holder on a new certificate) — full N-way splitting can be added later if needed. `addTransfer()` in `captable-context.tsx` handles cert splitting, new-holder creation, and holding % recompute (via existing `holdingPct`).
- **Captable Phase 3 — ESOP Plan**: `/cap-table/esop-plan` — create/list option pool plans (name, code, underlying class, pool size, vesting duration/cliff/frequency, expiry, PTE window) with per-plan utilization bar. Granted/available figures show 0/full-pool until Grants (Phase 5) exists to feed real numbers — flagged in the UI (`sub="from Grants (Phase 5)"`), not hidden.
- **Captable Phase 4 — Employees**: `/cap-table/employees` — roster (name, employee ID, designation, department, email, DOJ) with inline "add new" for designation/department masters (derived from existing employee records, no separate master-list table yet — simplest thing that works for a prototype). Active/Exited status derived from optional termination date.
- **Captable Phase 5 — Grants**: `/cap-table/grants` — issue options to an employee against an ESOP plan (grant date, options, exercise price, FMV, status). Vesting terms (duration/cliff/frequency) are copied from the plan at grant time. ESOP Plan page's "Options Granted"/utilization bar now reads real numbers from grants instead of the Phase-3 placeholder zero.
- **Captable Phase 6 — Vesting**: `/cap-table/vesting` — fully computed (not stored) tranche schedule via `generateVestingSchedule()` in `captable-data.ts`. Merges pre-cliff periods into a single cliff-date tranche, then splits remaining options evenly across the plan's frequency until the vesting duration ends. Status per tranche: Upcoming/Vested/Exercised/Expired/Lapsed (Lapsed if employee terminated before vest date, Expired if past grant+plan-expiry, Exercised computed FIFO against approved exercise events). KPI tiles + employee/status filters.
- **Captable Phase 7 — Exercise**: `/cap-table/exercise` — employees submit exercise requests against a grant (date, options, FMV, payment mode); validated against live vested-and-unexercised balance (`vestedUnexercisedBalance()`), blocked client-side if it would exceed the balance. Simple approval queue: Pending → Approve/Reject inline. Approved exercises feed back into the Vesting page's FIFO exercised-tranche calculation.
- **Captable Phase 8 — ESOP Ledger**: `/cap-table/esop-ledger` — 4 tabs (Grant/Vesting/Exercise/Declaration), all derived, FY-scoped (Apr–Mar) via `fyLabel()`/`fyBounds()`/`inFY()` in `captable-data.ts`. Grant tab spreads compensation expense monthly over each grant's vesting period; fair value uses **intrinsic value (FMV − exercise price) at grant date as a prototype proxy** — flagged in the UI — a real system needs a proper option-pricing model (Black-Scholes/binomial). Exercise tab shows per-event journal entries (Bank/ESOP Outstanding/Share Capital/Securities Premium) plus a compliance checklist (TDS, PAS-3, stamp duty, share certificate) and a working **"Sync to Captable"** button that actually creates/updates a Shareholder + Issuance record (`syncExerciseToCaptable()` in context) — not just a label. Declaration tab shows FY option movement (opening/granted/exercised/lapsed/closing) and expense/reserve figures. PDF export is `window.print()` for now — a dedicated PDF renderer would replace this later, noted in the UI.

**All 8 Captable phases are now complete.**
- **Compliance + GSTIN Management now have real data models and pages (2026-07-05)** — previously plain stub cards with zero seed data, which is why the app read as empty/unfinished next to fully-populated reference screenshots (PetPooja, Mercury). New: `src/lib/compliance-data.ts` (types `Gstin`/`ComplianceItem`, 3 seeded GSTINs across Maharashtra/Delhi/Karnataka, 17 seeded filings spanning GSTR-1/GSTR-3B/TDS 26Q/TDS 24Q/Income Tax/MCA AOC-4/MCA MGT-7 across overdue/due-soon/upcoming/filed statuses) + `src/lib/compliance-context.tsx` (`ComplianceProvider`, mounted at the app-wide layout alongside `CaptableProvider`). `/compliance` — KPI row + GSTIN/status filters + full filing table. `/gstin` — KPI row + GSTIN table + add-GSTIN dialog (auto-derives state from the GSTIN state code). Dashboard's actionable feed now pulls real overdue/due-soon compliance items instead of hardcoded placeholder rows.
- **Stub pages remaining**: Calendar, Tasks (placeholder cards); Notices, DSC, Vault, Licenses (`ComingSoon` component) — same gap, not yet built.

## UX refinement pass (2026-07-05, per user's live testing feedback)

User tested the app directly (not just screenshots) and found: no collapsible nav, flat/gradient-less background, DM Mono reading as a "code font" not a "fintech font," and forms that silently do nothing when submitted empty. Full plan: `docs/superpowers/plans/2026-07-05-shell-rebuild.md` (updated) — implemented directly, no separate spec doc for this pass given how targeted the four asks were.

- **Collapsible navigation (done)**: `IconRail` now takes a `collapsed` prop (width-animated to 0, not unmounted) toggled by a `PanelLeft` button in the topbar, persisted to `localStorage` (`fd:railCollapsed`) so the preference survives a reload. `ContextPanel` (Captable's Equity/ESOP Management sub-nav) now manages its **own** desktop collapse state internally, toggled by a small chevron button at its edge — kept independent from the mobile sheet's `open`/`onClose` (which still works exactly as before) specifically to avoid a regression where the panel would default to hidden on desktop.
- **Gradient/background retune (done)**: added `--ds-background-canvas-gradient` (two very subtle radial washes in purple/teal, reusing existing alpha tokens — no new colors) applied to the main content area via `bg-fixed`, plus a recurring 2px purple→teal gradient hairline (`--ds-gradient-signature`) under the topbar and as the `IconRail` active-item indicator — a signature motif rather than a one-off, addressing "the HTML reference has gradients we don't."
- **Numeric font split (done for high-visibility spots, not yet everywhere)**: `IBM_Plex_Mono` added as a new `--font-numeric` token (separate from `--font-mono`, which now exists solely for ID-code strings like folio/cert/grant numbers and the logo glyph) — sharper, squarer terminals than DM Mono's soft rounding, reads more "ledger/statement" than "code editor." Applied to `KpiCard`'s value, `Money`, Dashboard's hero numbers, and every currency amount in the ESOP Ledger (the explicit complaint target). **Not yet applied** to the remaining ~40 `font-mono` occurrences across Shareholders/Grants/Vesting/Exercise/Transfers/Issuances table cells — those still render financial figures in the old mono font pending a full sweep.
- **Form validation pattern established (done for 2 of 8 forms)**: new `useFormErrors` hook (`src/hooks/use-form-errors.ts`) + `FieldError` component (`src/components/ui/field-error.tsx`) — a `validate({field: () => errorOrNull})` call replaces the old silent `if (!x) return;` guards, sets `aria-invalid` on the shadcn `Input`/`Select`, and shows inline red text under the invalid field; errors clear the instant the user edits that field, and reset when the dialog closes or a create succeeds. **Proven on** the ESOP Plan and GSTIN "Add" dialogs (the exact form the user tested and found gave no feedback). **Not yet applied** to the other 6: `shareholder-dialog.tsx`, `grants/page.tsx`, `employees/page.tsx`, `share-classes/page.tsx` (whose old guard only checked `name`, missing the numeric fields), `issuances/page.tsx`, `transfers/transfer-wizard.tsx` (whose old guard only checked `cert`/`fromHolder`, missing `toShareholderId`/`shares`/`date`) — same mechanical pattern, just needs repeating per form.
- **Verified**: `tsc --noEmit` clean, all 19 routes return 200, no server errors.
- **Known limitation flagged to the user**: this session has no way to render or screenshot the app visually — all visual QA depends entirely on the user's own screenshots. This explains why visual misses (background color, font choice) took multiple rounds to catch; it is not something a future session can self-correct without the same screenshot feedback loop.

## Design language v3 (in progress)

v2 (dark navy "command center" shell) was superseded after the user shared a concrete reference — screenshots of a Carta-grade cap table product ("Turiabooks Tech") — showing the actual bar: calm, white, information-dense but airy, not dark/urgent. Full spec: `docs/superpowers/specs/2026-07-05-design-language-v3-design.md`. Plan: `docs/superpowers/plans/2026-07-05-shell-rebuild.md`.

- **Shell rebuilt (done)**: white two-level navigation — `IconRail` (`src/components/shell/icon-rail.tsx`, always-visible icon-over-label rail) + `ContextPanel` (`src/components/shell/context-panel.tsx`, grouped sub-nav that appears for modules with sub-sections, e.g. Captable's Equity Management / ESOP Management groups; renders as a persistent side panel on desktop and a full-screen sheet on mobile). `AppShell` rebuilt with real topbar chrome (Finndesk mark, Calendar/Action Center buttons, search box, logout) — all white, purple as the only accent. `src/lib/nav-items.ts` restructured around a `railItems: RailItem[]` export with optional `groups`. Old `sidebar-nav.tsx` deleted; Captable's redundant horizontal tab bar removed from `cap-table/layout.tsx` since `ContextPanel` now owns that navigation. Verified: `tsc --noEmit` clean, all 19 app routes return 200.
- **Reference recalibrated to Linear (light theme)** after user feedback that the shell still read as dated/bland. Root causes diagnosed: no elevation system (one flat shadow used everywhere), zero motion, no committed signature visual moment, generic un-tuned type scale. Fixes landed so far:
  - `--fd-elevation-rest/-raised/-floating` — a real 3-level soft-shadow scale in `globals.css`, replacing the single flat `--ds-shadow-sm` used everywhere.
  - `--fd-ease`/`--fd-duration-micro`/`--fd-duration-panel` motion tokens, backed by the `motion` package (React successor to Framer Motion, approved by user).
  - `KpiCard` rewritten: dropped the colored left accent bar and colored value text (v2 leftovers) — value is now always dark ink per the Linear-light direction, color lives only in the icon chip; card fades/rises in on mount and lifts 2px on hover via `motion.div`.
  - `ContextPanel`'s mobile sheet now slides in from the left (`AnimatePresence` + `motion.div`) instead of snapping open.
  - `docs/DESIGN_CHECKLIST.md` — new process doc addressing "how do you know it's actually built right": a per-page checklist (shared components only, no hardcoded colors, elevation tokens not ad hoc shadows, hover+focus states, motion on state changes, designed empty states, responsive check, type-scale discipline) plus a whole-app checklist, to run *in addition to* the existing `tsc`+route-200 functional verification, not instead of it.
- **Mercury design system formally retired** (user decision 2026-07-05): no longer bound to the original Mercury doc's exact tokens — free to redesign colors/spacing/finish as needed. Direction: disciplined close-clone of the user's Turiabooks Tech reference screenshots specifically (not loose Linear/Ramp-inspired reinterpretation), keep DM Sans/DM Mono but tune weight/size/tracking discipline rather than replace the family, aim for a density "somewhere between a fintech dashboard and a Bloomberg terminal."
- **Color/badge/table retune against the reference (done)**: canvas lightened/cooled `#ededf3` → `#f6f6fb` for a cleaner canvas-vs-card contrast; ink darkened (`--ds-text-title`/`-emphasized` `#1e1e2a` → `#101318`, `-default` → `#2b2d36`) for a more serious, less soft-gray feel; borders darkened slightly (`#7073931a` → `#70739324`) for crisper card edges. New saturated badge-background tokens (`--ds-background-{purple,teal,orange,red,blue,neutral}-badge`, ~15% opacity vs. the old ~10%) so status pills read with real color instead of washed-out tint. `Badge` component gets matching `purple`/`blue`/`neutral` variants plus resaturated `success`/`warning`/`error`, and radius softened from full-pill to a 6px rounded-rect (reference uses label-style pills, not stadium bubbles). Fixed a design-checklist violation while at it: Shareholders' category badges were a hardcoded inline-className map (`CATEGORY_BADGE`) instead of the shared `Badge` component — now uses `Badge variant="purple"/"blue"/"warning"/"neutral"`. Table header background-fill removed (was reading as a gray admin-template band); header letter-tracking widened slightly.
- **Badge audit swept across all of Captable (done)**: Grants/Vesting/Exercise/ESOP Ledger status badges were using generic shadcn `default`/`secondary`/`destructive` variants with no semantic mapping — remapped to the new `purple`/`success`/`warning`/`error`/`neutral` variants consistently (e.g. Grants: Draft=neutral, Issued=purple, Accepted=success, Declined/Cancelled=error; Exercise: Pending=warning, Approved=success, Rejected=error). Two remaining inline-`<span>` badges (ESOP Plan's class-name chip, Share Classes' voting-rights "Yes" chip) converted to the shared `Badge` component.
- **Real charts added to ESOP Plan (done)**: installed `recharts`; new `src/app/(app)/cap-table/esop-plan/esop-plan-charts.tsx` exports `PoolUtilizationChart` (area chart, pool-remaining % derived from real grant events sorted by date — no synthetic data) and `GrantMixDonut` (options-by-employee-department, derived from real grants+employees). Both render an honest empty state when there's no data yet instead of a fake chart.
- **Two new polish primitives (done)**, pattern-matched from the user's PetPooja/Mercury reference screenshots: `src/components/shell/money.tsx` (`<Money amount={...}/>` renders currency with the decimal portion smaller/raised — Mercury's "$4,601,751.**02**" detail — applied to Issuances' amount/price cells and KPI so far, not yet everywhere money is shown) and `src/components/shell/sync-pill.tsx` (dot + label "synced N ago" indicator, matches PetPooja's "POS synced 1 Day ago" pattern, used on the Compliance page header). `KpiCard` also gained an optional `trend` prop rendering a subtle sparkline (recharts `AreaChart`) behind the caption, matching the reference dashboards' embedded mini-charts.
- **Verified**: `tsc --noEmit` clean, all 19 app routes return 200, no server errors.
- **Still to do**: apply `Money` everywhere currency is displayed (Transfers, ESOP Ledger, ESOP Plan pool numbers aren't currency so N/A there) and `trend` sparklines to more KPI cards where a real historical series exists; build real data for Calendar/Tasks (same gap just closed for Compliance/GSTIN); a full visual pass re-applying elevation+motion to remaining shared components (`Table` rows, dialogs, buttons) and every already-built Captable page individually — overlaps with the field-completeness fixes below, so do them together per page.
- Superseded from v2: `src/components/shell/action-row.tsx` and the Dashboard "Today" hero strip/actionable-feed pattern are still in place and functionally fine (real cross-module actionables, not just KPI counts) — kept as-is, just needs the same white/calm re-skin as everything else rather than a rebuild.

## Captable/ESOP field-completeness audit (2026-07-05)

An audit against the reference `~/Downloads/FinnDesk.html` found real gaps, not just "nice to have" polish — these are queued as fixes, not closed:

1. **Shareholders — biggest gap.** Missing ~40 fields: nominee details, bank details, full address, mode of holding (Demat/Physical), lock-in/pledge/litigation-hold status, document uploads (PAN/address proof/signature/photo). No shareholder detail page.
2. **Transfers** — built version is single-recipient-only; reference does true N-way certificate splitting (split into arbitrary pieces, resolve each as keep/transfer independently).
3. **Issuances** — built version is single-allottee per issuance; reference distributes one issuance across multiple shareholders in one grid.
4. **Grants** — no Draft/Issued/Accepted/Declined/Cancelled lifecycle or edit flow (hardcoded to "Issued" on creation); no per-grant override of vesting terms or grant-letter attachment.
5. **Exercise/Ledger** — missing ties-out-to-recognized-expense validation, stale-valuation (>180 day) warning, and the Sec 192(1C) startup TDS-deferral nuance in the compliance checklist.
6. **No detail/profile pages** for Shareholder, Employee, or Grant (reference uses these to show history in context instead of flat-table cross-referencing).

Full audit detail available in the session transcript if needed; not yet written to its own doc.

## In progress / next up

Captable Phases 2–8 (per [CAPTABLE_PLAN.md](./CAPTABLE_PLAN.md)) are all complete as of 2026-07-05:

| Phase | Module | Status |
|---|---|---|
| 2 | Transfers (3-step wizard + history) | ✅ done |
| 3 | ESOP Plan | ✅ done |
| 4 | Employees | ✅ done |
| 5 | Grants | ✅ done |
| 6 | Vesting (computed) | ✅ done |
| 7 | Exercise | ✅ done |
| 8 | ESOP Ledger (accounting/compliance) | ✅ done |

**Next up** (per 2026-07-05 direction change): finish rolling out the design language v2 to remaining modules, then close the captable field-completeness gaps above (Shareholders fields first — biggest gap), then Settings/Profile, then revisit Notices/Corporate Actions/Board Meetings/Registers/Passwords/Licenses/DSC against the richer reference versions.

Known simplifications made across the Captable build (all noted inline in the UI or code comments, not hidden):
- Transfers: single-recipient-per-transfer (not arbitrary N-way splitting in one transaction)
- Employees: designation/department are derived from existing records, no separate master-list CRUD screen
- ESOP Ledger fair value: intrinsic value (FMV − exercise price) proxy, not a full option-pricing model
- ESOP Ledger export: browser print dialog, not a real PDF renderer

## How to proceed (for a fresh session)

1. Read this file + `CAPTABLE_PLAN.md` for the current phase's spec.
2. Extend `src/lib/captable-data.ts` types/seed data and `captable-context.tsx` state for the new entity.
3. Build the page(s) under `src/app/(app)/cap-table/<module>/`, reusing `KpiCard`/`AvatarChip`/existing table & dialog patterns for visual consistency.
4. Add a tab to `src/app/(app)/cap-table/layout.tsx` if it's a new top-level Captable section.
5. Verify: `npx tsc --noEmit` clean, then `npm run dev` + click through the new screen.
6. Update the phase status table above and commit only when the user asks.

## Open items (non-blocking)

GitHub org vs personal account, Vercel account, real logo/favicon, custom domain — flagged to user, not yet decided, don't block current build work.
