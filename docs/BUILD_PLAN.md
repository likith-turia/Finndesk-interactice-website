# Finndesk v1 — Phase Build Plan

> Source spec: `docs/PRD_v2_TRD.md` (the multi-entity PRD/TRD, supersedes `docs/PRD.md`). Design system: `finndesk-design-system-7thjuly/` (v4, locked), already wired into `app/tokens.css` + `app/globals.css`, proven on two screens (Compliance Dashboard, Cap Table → Shareholders — both responsive, both themes).
>
> This is a **roadmap**, not a granular task-by-task implementation plan. Each phase below gets its own detailed task breakdown (files, exact fields, step-by-step) written immediately before that phase starts — per how we've worked so far (write the plan slice, build it, check in, move on). Don't build ahead of the current phase.

---

## The one thing that changes everything: reusable logic from the old build

Before this design-system-v4 pass, a full v3 prototype existed (Mercury design, single-company/multi-GSTIN model) and — per `docs/CAPTABLE_PLAN.md` and `docs/PROJECT_STATUS.md` — **all 8 Cap Table/ESOP phases were fully built**, not just scaffolded: Shareholders, Share Classes, Issuances, a 3-step Transfers wizard, ESOP Plans, Employees, Grants, a computed Vesting engine (cliff-merging, FIFO exercise matching, lapse/expiry logic), Exercise + approval queue, and a 4-tab ESOP Ledger (accounting journal entries, FY-scoped, compliance checklist, cap-table sync). Compliance + GSTIN also had a real data model and working pages. A field-completeness audit against the reference `FinnDesk.html` was already done and is captured in `docs/PROJECT_STATUS.md` §"Captable/ESOP field-completeness audit."

That old `src/` tree is currently off-disk (cleared to make room for the new root-level `app/` router structure) but **fully intact in git** at commit `a104039`. This means for Cap Table and ESOP specifically, the work is **port + adapt**, not **design from scratch**:
- Business logic (vesting math, exercise validation, ledger journal entries, transfer cert-splitting) can be lifted from `src/lib/captable-context.tsx` / `captable-data.ts` (via `git show a104039:src/lib/captable-data.ts` etc.) and adapted to the new multi-entity data shape.
- Visual layer is a full rebuild on the new `DataTable`/`KPICard`/`StatusBadge`/app-shell components (already proven responsive + dual-theme).
- The known simplifications from that build (single-recipient transfers, intrinsic-value ESOP fair-value proxy, print-to-PDF export) are still the right scope for this pass — the new PRD doesn't ask for more than that, it asks for the *entity/credential/role* model to change underneath it.

Compliance/GSTIN, by contrast, needs a bigger model change, not just a skin change: the old model was "one company, many GSTINs"; the new PRD is "many entities, each with its own PAN/TAN/GSTINs, credentials with independent sync frequency, roles gating visibility." That's closer to a rebuild than a port.

---

## Data model foundation (blocks almost everything — do first)

Current `data/` types (`Entity`, `Shareholder`, `Filing`, `User`) were built for the two sample screens only and don't yet match the PRD's model. Before any module phase below, extend/replace:

- **`Entity`** (`data/entities.ts`) — already close (has `cin`, `pan`, `tan`, `gstins[]`). Needs: `status`, and PAN/TAN promoted from plain strings to `Credential` records (see below) so they carry username/password/sync-frequency/status/lastSyncedAt like GSTINs do.
- **`Credential`** (new `data/credentials.ts`) — id, entityId, type (`'GSTIN' | 'PAN' | 'TAN'`), identifierValue, username, password (masked in UI), syncFrequencyDays (1/3/5/10/15/20), status (Active/Inactive), lastSyncedAt. GSTINs currently live inline on `Entity.gstins[]` — migrate them to this table so Vault/Settings can be one shared read/write surface over all three types (§7.2–7.3 of the PRD).
- **`User`** (`data/users.ts`) — has job-title `role` already (Founder/CFO/etc.) but not the PRD's permission role. Add `permissionRole: 'Admin' | 'Member'` and `capTableEsopAccess: boolean` (the one granular flag, §4). Keep the existing job-title field for display, it's a different axis.
- **`Notice`** (new `data/notices.ts`), **`DSC`** (new `data/dsc.ts`), **`License`** (new `data/licenses.ts`) — net-new per §9's shapes.
- **Cap Table / ESOP types** — port from the old `src/lib/captable-data.ts` (git history), re-keyed to `entityId` since the new model is genuinely multi-entity (old model was implicitly single-company).

A lightweight `usePermission()`/`can()` helper (Zustand or context, mirroring how `CURRENT_USER_ID` already works in `data/users.ts`) should gate nav items and page access per role — this is UI-only gating (no real backend), but it's the thing that makes Settings/Vault/Cap Table/ESOP "feel" access-controlled per §4.

---

## Phase order

Each phase ends with something clickable. Sequenced so nothing is built against a data shape that changes under it later.

| # | Phase | Depends on | Reuses from old build |
|---|---|---|---|
| 0 | **Data model foundation** (above) — Entity/Credential/User/role types, `usePermission()` | — | Entity/User shapes partially |
| 1 | **Auth + Onboarding** — Signup (company name/email/phone) → email OTP → onboarding wizard (Add Entity → GSTIN(s) → PAN → TAN → Invite users, skippable/resumable) + bulk-upload flow (template → upload → preview → confirm) | Phase 0 | Old OTP auth shell (`src/components/auth/`) — visual port only, flow itself is new (old had no onboarding wizard) |
| 2 | **Settings + Password Vault** — Entity/Credential CRUD screens (sync-frequency dropdown, status, last-synced), Vault as a shared read view grouped by entity with masked/reveal | Phase 0, 1 | Net new — old build had no Settings/Vault module |
| 3 | **Notices Tracker** — list (filter/group by entity/portal/status/assignee) + detail drawer (countdown, assignment, notes, attachments, convert-to-task), manual "Sync Now" | Phase 0 | Net new (old build had Notices as coming-soon stub) |
| 4 | **Compliance Calendar / Filing Tracker** — new module: Grid view (entity × month) + Calendar view (month grid, portal-colored chips). **Decided:** the existing `/compliance` screen is repurposed as the Home Dashboard's filings widget (Phase 5), not the Filing Tracker itself — this phase builds the Grid+Calendar module fresh at its own route. | Phase 0 | Old `src/lib/compliance-data.ts`/`compliance-context.tsx` (real GSTIN+filing model) — port and re-key to multi-entity |
| 5 | **Home / Dashboard** — cross-entity summary (notices needing attention, filings due/overdue, task summary, DSC/license expiries). The existing `/compliance` sample screen's filtered-list pattern becomes this dashboard's filings widget (decided above), not a standalone module | Phases 3, 4, 6, 7 (aggregates them) | Old Dashboard KPI-card pattern, conceptually — rebuild on new `KPICard`; current `/compliance` page as the filings-widget starting point |
| 6 | **DSC Tracker** — list + detail (all DSCs for entity + history), stat bar, expiry heads-up (dashboard alert + calendar entry) | Phase 0 | Net new |
| 7 | **Licenses** — same 3-pane pattern as DSC, free-text license type, expiry heads-up | Phase 0 | Net new |
| 8 | **User Management** — invite by email, assign role, pending invites, remove/deactivate | Phase 0 | Net new |
| 9 | **Cap Table** — Shareholders (full KYC per the field-completeness audit — folio/PAN/DOB/nationality/bank/nominee/lock-in/documents), Share Classes, Issuances, **Transfers** (single-recipient, per the reviewed proposal in PRD §8.6), Masters | Phase 0 | **Port** old `captable-context.tsx`/`captable-data.ts` logic (Transfers wizard, holding-% recompute) re-keyed to `entityId`; rebuild UI on new `DataTable`/`KPICard`. Current `/cap-table/shareholders` sample screen is the UI starting point but needs the ~40 KYC fields added |
| 10 | **ESOP Management** — Plans, Employees, Grants, Vesting (computed), Exercise + approval queue, ESOP Ledger (4 tabs) | Phase 9 (shares its entities/shareholders) | **Port** old vesting-computation engine, FIFO exercise matching, ledger journal-entry logic, ESOP↔Cap Table sync — same "port logic, rebuild UI" pattern as Phase 9 |
| 11 | **Task Manager** — blocked on Turia's separate spec (§8.8). Until it lands: stub nav entry + placeholder page only, same treatment as Action Center | Turia's spec | — |
| 12 | **Action Center** — stub nav entry + empty page only, per PRD §8.10 (no functional spec yet) | — | — |
| 13 | **Unified Calendar** — cross-module (Notices, Tasks, Filings, DSC/License expiries, Cap Table/ESOP vesting+exercise-window dates), color/icon per category, click-through deep-links into each module's detail view | Phases 3, 4, 6, 7, 9, 10 (aggregates all of them) | — |

Phases 6–8 (DSC, Licenses, User Management) have no cross-dependencies on each other or on Cap Table/ESOP — they can be reordered or interleaved freely if you want to prioritize differently (e.g., User Management earlier so role-gating is visibly testable sooner).

---

## Open items from the PRD that affect specific phases

Flagging these here so they're decided before (or early in) the phase they block, not discovered mid-build:

| # | Open item | Blocks |
|---|---|---|
| 1 | Vault strictly Admin-only, no override flag? | Phase 2 |
| 2 | Review the proposed Transfers field/logic design (§8.6) — it's original work filling a gap in the reference, not a validated port | Phase 9 |
| 3 | ESOP fully admin-managed, no employee self-service? | Phase 10 |
| 4 | ESOP exercise checklist — auto-linked Task Manager entries, or manual? | Phase 10 (and 11 once Task Manager exists) |
| 5 | Task Manager full spec | Phase 11 (hard blocker) |
| 6 | Which Cap Table/ESOP events belong on Unified Calendar | Phase 13 |
| 7 | Failed-sync notification behavior (badge + log only, vs. active alert) | Phase 2 / 3 |
| 8 | Exact sync-frequency dropdown steps within the locked 1–20 day range | Phase 2 |

None of these block *starting* — they block finishing the specific phase cleanly, so worth a quick decision when we reach it rather than guessing and re-doing.

---

## Suggested order to actually work through this

1. Phase 0 (data model) — mechanical, unblocks everything, no design decisions.
2. Phase 1 (Auth/Onboarding) — first thing a real user sees; also the natural place to shake out the new Entity/Credential UI patterns Settings will reuse.
3. Phase 2 (Settings/Vault) — same components as onboarding, so cheap right after.
4. Phases 3–4 (Notices, Compliance Calendar) — the stated core JTBD, do these before anything else gets attention.
5. Phase 5 (Dashboard) — now has real data from 3+4 to aggregate.
6. Phases 6–8 (DSC, Licenses, User Mgmt) — straightforward, any order.
7. Phases 9–10 (Cap Table, ESOP) — biggest phases, but de-risked by porting old logic; do together since ESOP depends on Cap Table's shareholders.
8. Phase 11 (Task Manager) — whenever Turia's spec lands, can slot in anytime after Phase 0.
9. Phase 12 (Action Center stub) — trivial, do whenever, doesn't need to wait.
10. Phase 13 (Unified Calendar) — last, since it aggregates almost everything else.

---

## Status tracking

Phase status lives in `docs/PROJECT_STATUS.md`, updated after each phase completes — not duplicated here.
