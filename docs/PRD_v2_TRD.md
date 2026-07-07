# Finndesk — Product & Technical Requirements Document (v2)
### Frontend Handoff Document — Dummy/Prototype Build
**Prepared for:** Dev team / build agent
**Launch target:** August 30 (web app, frontend-only, no backend, no real API calls)
**Companion reference:** Finndesk Design System skill package (`finndesk-design-system-7thjuly/`), Turia Task Module HTML skill

> This supersedes `docs/PRD.md` (v1, single-company/multi-GSTIN model, Mercury design system). This version moves to a true multi-entity model with roles/permissions, and pairs with the new design-system-v4 tokens already wired into the app (`app/tokens.css`, `app/globals.css`). See `docs/BUILD_PLAN.md` for how this maps to phases and what's reusable from the old build.

---

## 1. How to use this document

This is a **frontend build spec**, not a business requirements doc. Everything here should be built as a fully working, realistic-looking UI with **mock/seed data living in TypeScript files under `data/`** — no backend, no real GST/MCA/IT portal calls, no real auth. The goal is a pixel-accurate, interaction-complete prototype that the dev team will later use as the frontend reference when they build the real product with backend integration.

Wherever a requirement is genuinely undecided or was inferred rather than explicitly confirmed, it is marked:

> **[ASSUMPTION — confirm]:** ...

These are safe defaults, not blockers — build against them, but treat them as easy to override if Turia corrects them.

---

## 2. Product overview

**Finndesk** is a compliance and equity management SaaS built **directly for Indian businesses** (not for CA/CS firms managing external clients — this distinction matters throughout, see §3).

**Core job-to-be-done:** A finance leader (CFO, Finance Controller, or founder) at a multi-entity company should be able to log in and immediately answer two questions:
1. *Has my company or any of its subsidiaries received a government notice?*
2. *What's the filing/compliance status across all our entities — what's due, what's overdue, what's filed?*

Everything else in the product (Cap Table, ESOP, Tasks, Licenses, DSC, Vault) supports that core loop or handles adjacent statutory/equity admin work the same buyer is responsible for.

**ICP:** CFOs, Finance Controllers, Company Secretaries, and founders at growth-stage Indian companies (~50–500 employees) managing 2+ group entities.

**Anti-pattern:** ClearTax — never emulate its visual style or UX tone. Visual peers: Linear, Mercury, Attio, Carta.

---

## 3. Critical model shift from reference files

The reference prototypes (DSC, Licenses, Compliance Calendar grid, Notice Management) were originally built for a **CA/CS practice** managing many **external client businesses** via portal-credential sync. Finndesk inverts this:

| Reference concept | Finndesk equivalent |
|---|---|
| CA firm user | The company's own finance team (no external practitioner layer) |
| "Client" (external business) | **Entity** (the company itself, or one of its subsidiaries) |
| CA logs into client's GST/IT portal | The company's own team enters its own entity's credentials |
| Credits / pay-per-sync billing | **Not used** — Finndesk is a flat/modular subscription, not credit-metered |
| WhatsApp / Email quick-action buttons on records | **Removed everywhere** — Finndesk never surfaces WhatsApp in-product, and ad-hoc WhatsApp/Email buttons on DSC/License records are dropped per product convention |

---

## 4. Personas

- **Founder / CEO** — full access, typically the person who signs up.
- **CFO / Finance Controller** — primary daily user; full access to compliance, notices, cap table.
- **Company Secretary (CS)** — heavy user of Cap Table, ESOP, statutory registers (if in scope), DSC.
- **Finance Executive / Accountant** — edit access to day-to-day modules (Notices, Tasks, Calendar), likely restricted from Cap Table/ESOP/Vault.
- **Auditor (external, occasional)** — read-only, time-boxed access.

**Roles & permissions model — locked, kept deliberately simple:**

Two base roles, plus one granular access flag layered on top — not a full custom permission grid.

- **Admin** — full access to every module, including Settings (entity/credential management), User Management, and the sensitive modules (Cap Table, ESOP, Password Vault). The signup user is Admin by default. There can be more than one Admin.
- **Member** — access to Notices, Compliance Calendar, Licenses, DSC Tracker, Task Manager. **Cannot** see Settings/credentials, User Management, Cap Table, ESOP, or Password Vault by default.
- **Sensitive-module access flag** — when inviting or editing a Member, Admin can toggle on a single switch: **"Grant access to Cap Table & ESOP."** This is the only granular permission in the system — everything else is all-or-nothing by role. (Password Vault stays Admin-only regardless of this flag, since it holds live portal credentials.)

This gives finance leadership the control they want over Cap Table/ESOP visibility (the thing specifically called out as needing restriction) without building a full role-matrix — one role dropdown + one checkbox per user.

> **[ASSUMPTION — confirm]:** Vault stays strictly Admin-only with no override flag. Confirm this is right, or if there's a scenario where a Member (e.g., a CS handling filings) should see Vault without full Admin rights.

---

## 5. Information architecture — modules in v1

Primary navigation (left rail, per design system):

1. **Home / Dashboard** — cross-entity summary (notices needing attention, filings due soon, tasks due, DSC/license expiries)
2. **Notices Tracker**
3. **Compliance Calendar** (a.k.a. Filing Tracker)
4. **DSC Tracker** *(optional per entity — not mandatory to populate)*
5. **Licenses**
6. **Password Vault** *(standalone page; single source of truth shared with Settings credentials)*
7. **Cap Table** (+ Masters)
8. **ESOP Management**
9. **Task Manager** *(renamed from "To-Do"; spec detailed separately once Turia provides it)*
10. **User Management**
11. **Settings** (Entity/GSTIN/PAN/TAN credential management, sync frequency, org preferences)

Also in v1: **Unified Calendar** (§8.11, cross-module — notices, tasks, filings, DSC/license expiries).

**Deferred / design pending, not built in this pass:**
- **Action Center** — kept as a stub nav entry + empty page only; full design to follow later (§8.10)
- **MCA sync** — explicitly deferred; not built into Settings or Notices in this version (see §7.4)

---

## 6. Signup & onboarding flow

### 6.1 Signup
- Fields: **Company name**, **company email**, **phone number**.
- OTP sent to **email** (not phone) — OTP-only auth, no password, no SSO for v1.
- On OTP verification → account created → redirected into onboarding.

### 6.2 Onboarding
- **Skippable and resumable** at any point — user can exit onboarding and land on the dashboard in a partially-configured state, then return via Settings to finish.
- Conceptually, onboarding *is* a guided first pass through Settings — there is no separate onboarding data model, it's the same Entity/Credential/User screens presented as a wizard the first time.
- Steps:
  1. **Add Entity** — create the first legal entity (name, and other core identifiers — see §7.1).
  2. **Add GSTIN(s)** — unlimited GSTINs per entity, each with its own username/password + sync frequency.
  3. **Add PAN** (for Income Tax tracking) — exactly one per entity, with username/password + sync frequency.
  4. **Add TAN** (for TDS tracking) — exactly one per entity, with username/password + sync frequency.
  5. **Invite users** — add team members (email + role).
- Credential entry is **not mandatory** to complete onboarding — user can skip individual credentials (or all of them) and finish later, though the UI should nudge toward completing it in one sitting (e.g., a "3 of 6 credentials added" progress indicator, not a hard gate).

### 6.3 Bulk vs. manual entity/credential entry
Two paths should both exist in the UI:
- **Manual, one-by-one** forms (primary path) — add entity, then add each GSTIN/PAN/TAN individually.
- **Bulk upload** — a "Download sample template" link (CSV/XLSX) — user fills it offline — uploads — sees a preview table to confirm before committing. This should be built as a real-feeling UI flow (upload, parse, preview, confirm) even though for v1 the "processing" is mocked against seed data.

> **[ASSUMPTION — confirm]:** Bulk upload template covers GSTIN/PAN/TAN *identifiers* (numbers) but not credentials (username/password) — credentials still added manually per row after bulk import, for security-flow realism. Flag if you want credentials in the bulk template too.

---

## 7. Settings — Entity & Credential Management

### 7.1 Entity
One entity = one legal company. Fields (minimum): Entity name, CIN (if applicable), entity type, registered address, state.

- **1 Entity = exactly 1 PAN, exactly 1 TAN, unlimited GSTINs.**
- Multiple entities under one Finndesk account represent a group structure (parent + subsidiaries) — each entity's data (Notices, Filings, Cap Table, etc.) is scoped independently; no cross-entity data merges except at dashboard/summary level.

### 7.2 Credentials (GSTIN / PAN / TAN)
Each credential record (a GSTIN, or the entity's PAN, or the entity's TAN) stores:
- Portal username
- Portal password
- **Sync frequency** — dropdown, default **3 days**, options should span roughly **1 / 3 / 5 / 10 / 15 / 20 days** (exact increments: confirm final list, but this range is locked)
- Status (Active/Inactive) — needed for UI state even though no deactivation *workflow* is being built
- Last synced timestamp (mocked)

Frequency is set **independently per credential** — a company could have GSTIN-Karnataka syncing daily and GSTIN-Maharashtra syncing every 10 days. There is no single global frequency toggle.

Each credential's sync frequency drives **two downstream things**: (1) refreshing the Compliance Calendar/Filing Tracker for that portal, and (2) fetching new Notices against that portal. Same schedule, two consumers.

### 7.3 Password Vault (standalone module)
- Vault is a **read/reference view** of every credential stored across every entity in the account — GSTIN, PAN, TAN (and MCA, once built).
- **Single source of truth**: editing a credential in Settings updates what's shown in Vault, and vice versa — these are not two separate data stores, just two views onto the same credential records.
- Vault view groups by entity, shows masked passwords by default with a reveal toggle, and should support the same "who holds this / staff turnover" framing already established in product positioning (per earlier notes: password vault pain point is about **staff turnover and lost portal access**, not WhatsApp-based sharing).

### 7.4 MCA — explicitly deferred
MCA integration (notices + filing status from the MCA21 portal) is **out of scope for this build.** Do not add an MCA credential type to Settings, Notices, or the Compliance Calendar in this pass.

> **Flag for later ideation (not a build task now):** MCA authentication is fundamentally different from GST/IT/TDS — it typically requires an **OTP at login time**, which can't be stored and reused like a static username/password. A "store once, auto-sync every N days" model doesn't map cleanly onto MCA without a session/token mechanism on the real backend. When this comes back into scope, the sync-frequency pattern used for GST/PAN/TAN will likely need a different mechanism for MCA — worth a dedicated design session rather than bolting it onto the existing credential UI.

---

## 8. Module specs

### 8.1 Notices Tracker
Rebuilt from the CA-practice reference, not copied as-is. Pulls from **GST, TDS, and IT** (MCA excluded per §7.4).

**No credit system. No WhatsApp/Email quick-action buttons** — both explicitly removed from the reference pattern.

Per-notice fields (from reference, retained):
- Entity, portal (GST/IT/TDS), section/notice type (e.g., DRC-01, ASMT-10 for GST; Sec 143(1)/148 for IT; Sec 201/234E for TDS), notice date, due date, status (Open → In Review → Responded → Closed, or Overdue), demand amount, assigned team member, tax period, notes thread, attachments, "Convert to Task" action linking to Task Manager.

List view: filterable/groupable by entity, portal, status, assignee. Detail drawer: response countdown, assignment, notes/activity timeline, attachments, convert-to-task.

Sync behavior: driven by each credential's frequency setting (§7.2); a manual "Sync Now" override should still exist per entity/portal for on-demand refresh, in addition to the scheduled auto-sync.

> **[ASSUMPTION — confirm]:** Failed sync (e.g., mocked "auth error") should show a red status badge and appear in a sync log, but does not (yet) trigger a notification — surfacing on next login is sufficient for v1. Confirm if you want an active alert instead.

### 8.2 Compliance Calendar / Filing Tracker
Two views, per the reference pattern:
- **Grid view** — entities × months, one row per return/filing type (GSTR-1, GSTR-3B, GSTR-6, CMP-08, GSTR-9, TDS returns, IT filings), Filed/Missed status badges, filter by Monthly/Quarterly/Half-Yearly/Yearly, FY navigator, export.
- **Calendar view** — month grid, each date shows a filed-count summary + event chips color-coded by portal, distinguishing system-defined statutory filings from custom/firm-defined reminders.

No credits counter (dropped, per §3). Sync/refresh driven by credential frequency, same as Notices.

### 8.3 DSC Tracker (optional per entity)
Standalone module; **not mandatory** for an entity to have DSC records populated.

Fields (from reference, adapted — no WhatsApp button): DSC ID, entity/business name, legal name, holder name, DSC type (**Client DSC** — individual holder — vs. **Organisational DSC** — issued in company name, no individual holder), issued date, expiry date, location/custody (e.g., held internally vs. with CS), status (Active/Expired), vendor, class, bin/box number (physical token tracking), linked email/password (if the DSC itself has portal login use).

Stat bar: Total DSC, Active, Expiring in 30d/15d, Expired, custody breakdown, Missing.

Add-DSC flow: select entity → DSC type → details form. Detail page: DSC details + all DSCs for this entity + activity/renewal history.

**Confirmed:** DSC can be uploaded as either an **Organisational DSC** or a **Director's/Partner's DSC** (individual-linked) — same two-type distinction as the reference. Core fields kept simple: entity, DSC type, holder name (if individual), start/issued date, expiry date, and a **document upload** for the DSC certificate/token proof.

**Expiry heads-up notification is a real feature, not just a status badge** — when a DSC is nearing expiry, the system proactively surfaces this to the user (dashboard alert + calendar entry, see §8.10), not just a color change in the table.

### 8.4 Licenses
Same 3-pane pattern as DSC (List | Detail + all licenses for entity | Activity history).

**Confirmed — kept deliberately simple, no fixed license-type list:** License type is a **free-text/open field** — the user can add any type of license they hold (Trade License, FSSAI, Shop & Establishment, or anything else specific to their business), not a constrained dropdown. Core fields: entity, license type (free text), start date, end date, document upload.

**Expiry heads-up notification** — same pattern as DSC: proactive alert as expiry nears (dashboard + calendar), not just a status color in the table.

### 8.5 User Management
Invite team members by email, assign role (Admin/Member per §4), view pending invites, remove/deactivate users.

### 8.6 Cap Table
Per FinnDesk.html reference — full structure:
- **Equity Management**: Shareholders (full KYC — folio, PAN, DOB, nationality, occupation, bank details, nominee details, address, lock-in/pledge status, document uploads, multiple allotments per shareholder), Share Classes (Equity/Preference/Debenture — face value, issue price, voting rights), Issuances (issuance number, date, class, multiple allottees), **Transfers**.
- **Masters**: Class of Shares, Shareholder Category, Shareholder Type, Designation, Department (configurable lists).

**Confirmed: Transfers will be built as a fully functional module for this handoff** — the reference file had this as a "Coming soon" placeholder with no real logic or seed data, so this is original design work, not a port. Proposed structure, flagging for your review since nothing here was in the source file:

- **Transfer record fields**: transfer number, date, share class, transferor (existing shareholder), transferee (existing shareholder **or** a new shareholder created inline via the same form used in Issuances), number of shares, price per share, consideration type (e.g., Sale/Gift/Inheritance/Inter-se), supporting document upload (e.g., transfer deed/Form SH-4).
- **Effect on cap table**: transferor's holding decreases by the transferred shares (and is removed from the class entirely if it hits zero); transferee's holding increases by the same amount (creating a new shareholder record if they didn't already hold shares). This should read directly off the same `shares`/`holding %` fields already used by Issuances, so the shareholder list and diluted-shareholding views stay consistent regardless of whether shares arrived via issuance or transfer.
- **List view**: transfer number, date, transferor → transferee, shares, class, price, status (Draft/Completed), same table treatment as Issuances.
- **Validation to build in**: transferor cannot transfer more shares than they currently hold in that class (a real constraint, not just a UI nicety, since it protects the integrity of the mock data model too).

> **[ASSUMPTION — confirm]:** This proposed structure is my best design given the gap in the reference file — please review it specifically, since it's the one part of Cap Table that isn't a direct port of something you've already validated.

**Confirmed: Buyback, capital reduction, and bonus issue are out of scope** — only Issuances + Transfers are built in this pass.

Multi-entity: each entity has its own independent cap table; no cross-entity roll-up view.

### 8.7 ESOP Management
Per FinnDesk.html reference:
- ESOP Plans (pool size, % fully diluted, vesting duration/cliff/frequency, expiry, PTE window)
- Employees (ID, designation, department, DOJ, termination date)
- Grants (grant no, plan, options granted, exercise price, FMV, vesting terms, status, ESOP agreement doc, startup deferral eligibility flag)
- Vesting schedules (computed view from grant parameters)
- Exercise (exercise events with compliance checklist — board resolution, TDS deposit, PAS-3, stamp duty, share cert — and cap table sync flag)
- Exercise Requests (employee-initiated request — Pending/Approved/Rejected)
- ESOP Ledger (consolidated transaction history)

> **[ASSUMPTION — carried forward, still open]:** Building this as **fully admin-managed** for v1 — no employee-facing self-service login/portal. Exercise Requests exist as admin-entered records rather than a real employee login flow. Not yet explicitly confirmed — please weigh in when convenient, it doesn't block the build since admin-managed is the safe default either way.

> **[ASSUMPTION — carried forward, still open]:** The exercise compliance checklist (board resolution/TDS/PAS-3/etc.) stays as a **manual checklist** in this build — no auto-generated linked Task Manager entries. Flag if you want that linkage built now.

### 8.8 Task Manager (formerly To-Do)
Spec to follow separately per Turia (referencing the existing Task Module HTML skill package for exact field/interaction detail — Task List, Task Detail Drawer, Sub Tasks, Recurring Schedule, KPI stat bar, filter toolbar, kanban view). This document will be updated once that spec is provided; not detailed further here to avoid conflicting with the dedicated skill file.

### 8.9 Home / Dashboard
Cross-entity summary landing page — the direct expression of the core JTBD (§2): notices needing attention across all entities, filings due/overdue across all entities, upcoming DSC/license expiries, task summary. Built as a real, populated dashboard (not a placeholder), pulling from the same seed data as each module.

### 8.10 Action Center (open — placeholder only)
Build a navigation entry and an empty/stub page only — no functional spec yet. Turia will design this later; do not infer scope or invent content for it.

### 8.11 Unified Calendar (scope confirmed — build this)
Distinct from the Compliance Calendar (§8.2, which is filing-specific). This is a **cross-module calendar view** aggregating everything with a date attached, so a finance lead can see their whole workload in one place:

- **Notices** — shown by due date (response deadline)
- **Tasks** — shown by due date (from Task Manager, once that spec lands)
- **Filings** — shown by due date, with filed/not-filed status visible on the entry itself (not just "due" — the calendar should reflect whether it's already been filed)
- **DSC expiries** — surfaced as they approach (ties to the heads-up notification in §8.3)
- **License expiries** — same treatment (ties to §8.4)
- **Cap Table / ESOP triggers, where relevant** — e.g., an upcoming vesting date or an exercise window closing, if there's a natural date-driven event worth surfacing here

Each entry type should be visually distinguishable (color/icon per category, consistent with how the Compliance Calendar already distinguishes portals). Clicking an entry should deep-link into the relevant module's detail view (a notice entry opens the Notice drawer, a task entry opens the Task detail, etc.) rather than just displaying static text.

> **[ASSUMPTION — confirm]:** Which specific Cap Table/ESOP events qualify as calendar-worthy — I've proposed vesting dates and exercise-window closures as the natural candidates since they're the clearest date-driven triggers in that module; confirm or adjust.

---

## 9. Data model (frontend seed-data shape)

High-level entities to represent in `data/*.ts`:

- **Entity** — id, name, CIN, PAN (1:1), TAN (1:1), GSTINs (1:many), address/state, status
- **Credential** — id, entityId, type (GSTIN/PAN/TAN), identifierValue, username, password, syncFrequencyDays, status, lastSyncedAt
- **User** — id, name, email, role (Admin/Member), invitedAt, status
- **Notice** — id, entityId, portal, section/type, noticeDate, dueDate, status, assignedUserId, amount, refNo, taxPeriod, notes[], attachments[], linkedTaskId
- **Filing** — entityId, portal, returnType, period, status (Filed/Missed/Pending), filedDate
- **DSC** — id, entityId, holderName, type (Client/Organisational), issuedDate, expiryDate, custodyLocation, status, vendor, class, binBoxNumber
- **License** — id, entityId, name, regIdNo, type, status, url, attachments[], issuedDate, expiryDate
- **Shareholder, ShareClass, Issuance, Transfer** — per §8.6, mirroring FinnDesk.html seed shapes
- **ESOPPlan, Employee, Grant, VestingSchedule, ExerciseEvent, ExerciseRequest** — per §8.7, mirroring FinnDesk.html seed shapes
- **Task** — per Task Manager spec (pending)

---

## 10. Non-functional requirements

- **Frontend-only build**: Next.js 16, React 19, Tailwind v4, shadcn/ui, Zustand, next-themes — no backend, no real API calls, no real OTP delivery (mock OTP acceptance, e.g. accept any 6-digit code or a fixed dummy code).
- All data lives in TypeScript seed files under `data/`; no persistence beyond in-memory/Zustand state during a session (matches the design system's existing constraint).
- Every screen ships at all three breakpoints (desktop/tablet/mobile) per the locked responsive system — no exceptions, including Cap Table/ESOP tables which must convert to stacked cards on mobile.
- Design system v2 (locked) governs all typography, color, spacing, icons — see the 16-file skill package. Numeric font is under review by Turia directly with the build agent — not addressed in this document.
- Follow the established Claude Code proof-of-read protocol before any build task begins (quote back canvas color, fonts, row height).

---

## 11. Out of scope for this build

- MCA integration (Notices, Filings, Settings credential)
- Action Center
- Unified cross-module Calendar view
- Employee-facing ESOP self-service login
- Real backend, real portal API integration, real OTP delivery, real file storage
- Buyback / capital reduction / bonus issue in Cap Table
- Credential deactivation/relinking workflows

---

## 12. Open items still pending Turia's input

**Resolved as of this revision:** roles/permissions model (§4), license type field (§8.4 — free text, no fixed list), DSC type/expiry-alert behavior (§8.3), Cap Table Transfers scope (§8.6 — building it, design flagged for review), Action Center scope (§8.10 — stub only), Unified Calendar scope (§8.11 — now specified).

**Still open:**
1. Vault access — strictly Admin-only, no override flag? (§4)
2. Cap Table Transfers proposed field/logic design — this is original work filling a gap in the reference file, needs a direct review pass (§8.6)
3. ESOP: fully admin-managed with no employee self-service — confirm (§8.7)
4. ESOP exercise checklist — auto-linked Task Manager entries, or stays manual? (§8.7)
5. Task Manager full spec (§8.8) — pending separate handoff from Turia
6. Which Cap Table/ESOP events belong on the Unified Calendar (§8.11)
7. Failed-sync notification behavior (§8.1)
8. Exact sync-frequency dropdown increments (locked range 1–20 days, exact steps TBD)

---

*End of document. Update this file as open items are resolved rather than maintaining a separate changelog — treat it as the living source of truth for handoff.*
