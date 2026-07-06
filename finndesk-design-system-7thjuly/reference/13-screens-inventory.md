# Finndesk — Screens Inventory

Complete list of screens to build. Each includes purpose, layout, key components, data sources, and key interactions.

**Build order recommendation:** Build in phases. Start with Phase 1 (foundation + compliance), get it to a polished state, then move on. Do not build all 20 screens in parallel — you'll drift.

---

## Route structure

```
app/
├── layout.tsx                     # Root — ThemeProvider, fonts, tokens
├── (auth)/
│   ├── layout.tsx                 # Centered card layout, no rail
│   ├── login/page.tsx             # OTP entry
│   └── verify/page.tsx            # 6-digit OTP verify
└── (app)/
    ├── layout.tsx                 # Uses AppShell (top bar + rail)
    ├── dashboard/page.tsx         # Compliance dashboard (canonical)
    ├── compliance/
    │   ├── page.tsx               # All filings (extended table)
    │   ├── [id]/page.tsx          # Filing detail (or drawer)
    │   └── timeline/page.tsx      # Timeline view per entity
    ├── gstin/page.tsx             # GSTIN management
    ├── cap-table/
    │   ├── page.tsx               # Cap table overview
    │   ├── shareholders/page.tsx  # Shareholders table
    │   ├── transfers/page.tsx     # Transfer history
    │   ├── esop/
    │   │   ├── page.tsx           # ESOP plans list
    │   │   ├── plans/[id]/page.tsx # Plan detail
    │   │   ├── grants/page.tsx    # All grants
    │   │   ├── grants/[id]/page.tsx # Grant detail w/ vesting
    │   │   └── ledger/page.tsx    # Accounting ledger
    │   └── exercises/page.tsx     # Exercise log
    ├── calendar/page.tsx          # Compliance calendar
    ├── tasks/page.tsx             # Tasks (list + kanban toggle)
    ├── notices/
    │   ├── page.tsx               # All notices
    │   └── [id]/page.tsx          # Notice detail
    ├── dsc/page.tsx               # DSC tracker
    ├── vault/page.tsx             # Password vault
    ├── licenses/page.tsx          # Licenses
    ├── search/page.tsx            # Global search results
    └── settings/
        ├── account/page.tsx
        ├── team/page.tsx
        ├── billing/page.tsx
        └── notifications/page.tsx
```

---

## PHASE 1 — Foundation & Compliance (build first, polish before moving on)

### 1.1 Root layout + AppShell
- **File:** `app/layout.tsx` + `app/(app)/layout.tsx`
- Setup: Load fonts (Inter + IBM Plex Mono), ThemeProvider, global styles
- Wrap authenticated routes with AppShell from reference/07-app-shell.tsx
- Test: theme toggle works, rail highlights active route, entity switcher opens

### 1.2 Compliance Dashboard (CANONICAL)
- **Route:** `/dashboard`
- **Reference:** `reference/06-compliance-dashboard.tsx` — clone this exactly
- **Contents:**
  - Page header with eyebrow, title, actions (Export, Add filing)
  - 3-column KPI row (Overdue, Due this week, Filed this month)
  - Filter bar (Entity dropdown, Status dropdown, Clear filters, result count)
  - Filings table with 5 columns (status, filing+period, entity, gstin, due)
- **Data:** `FILINGS`, `ENTITIES`, `getComplianceKPIs()`
- **Interactions:** Sort by column (asc/desc), filter by entity and status, row hover, row click opens detail drawer

### 1.3 All Filings (extended)
- **Route:** `/compliance`
- **Layout:** Like dashboard but wider table, more filters (date range, assignee, filing type)
- **Additional filters:** Assignee dropdown, Filing type dropdown, Date range picker
- **Additional columns:** Assignee (with avatar), Amount (if applicable)
- **Bulk actions:** Checkbox column + floating action bar

### 1.4 Filing Detail (drawer)
- **Trigger:** Row click on any filing
- **Component:** shadcn `Sheet`, side="right", width 600px
- **Sections:**
  - Header: status icon + filing name + period + entity
  - Metadata grid: Due date, Assignee, Filing type, GSTIN, Amount
  - Tabs: Overview | Documents | Timeline | Comments
  - Overview tab: description, next steps, related filings
  - Documents tab: list of uploaded/attached documents
  - Timeline tab: audit log (created, assigned, edited, filed)
  - Comments tab: threaded comments with mentions
- **Actions in footer:** File now (primary), Mark as filed (secondary), Reassign, Delete (destructive)

### 1.5 Compliance Calendar
- **Route:** `/calendar`
- **Layout:** Month view (default), Week view toggle
- **Structure:** Standard calendar grid, each day cell shows count of filings due (colored dot per status)
- **Interactions:** Click day → drawer shows filings for that day
- **Filters:** Same as compliance dashboard

### 1.6 Notices
- **Route:** `/notices`
- **Layout:** Same table pattern as compliance dashboard
- **Columns:** Notice icon (violet), Reference (mono), Type, Entity, Issued date, Deadline, Amount involved (₹), Status
- **Status system:** open (violet), responded (amber-ish), closed (olive)
- **Row click:** opens notice detail drawer with full text and response history

---

## PHASE 2 — Cap Table & ESOP

### 2.1 Cap Table Overview
- **Route:** `/cap-table`
- **KPI row (4 cards):** Total shareholders, Total shares issued, Options pool remaining, Diluted ownership
- **Sections:**
  - Ownership pie chart (Recharts) — segments per share class
  - Recent activity list (last 5 transfers/grants) — same row pattern as filings table
  - Top shareholders table (top 5) with columns: name, type, shares, ownership %

### 2.2 Shareholders
- **Route:** `/cap-table/shareholders`
- **Table columns:** Type icon, Name + email, Type (Founder/Investor/etc), Share class (chip), Shares held (mono), Ownership % (mono, right-aligned), Entry date (mono)
- **Filters:** Type, Share class
- **Actions:** Add shareholder (drawer form), Export cap table (Excel)
- **Type icons:** Founder (star), Investor (building), Employee (person), Advisor (lightbulb), ESOP Pool (people)

### 2.3 Transfers
- **Route:** `/cap-table/transfers`
- **Table columns:** From, →, To, Share class chip, Quantity (mono), Price per share (₹, mono), Total value (mono), Reason, Date (mono)
- **Filters:** Reason, Date range, Share class
- **Actions:** Record transfer

### 2.4 ESOP Plans
- **Route:** `/cap-table/esop`
- **Layout:** List of plans (card grid, 1-2 per row)
- **Each plan card:** Name, approval date, board resolution ref, KPIs (total pool, granted, exercised, available), progress bar showing pool utilization
- **Actions:** Create new plan

### 2.5 ESOP Grants
- **Route:** `/cap-table/esop/grants`
- **Table columns:** Status icon (active/exercised/lapsed/forfeited), Grantee + email, Plan, Grant date, Total quantity (mono), Vested (mono + %), Exercised (mono), Exercise price (mono), Actions
- **Filters:** Plan, Status
- **Row click:** grant detail with vesting visualization

### 2.6 Grant Detail (page, not drawer — needs space for vesting chart)
- **Route:** `/cap-table/esop/grants/[id]`
- **Header:** Grantee + plan + status
- **Vesting section:** Horizontal timeline showing cliff, monthly vests, total. Recharts area chart. Vertical line marks "today" (6 Jul 2026).
- **Grant details grid:** Grant date, cliff, total months, exercise price, current vested %, exercisable now, next vest date
- **Exercise history:** table of exercises
- **Actions:** Record exercise, Modify grant, Forfeit

### 2.7 ESOP Accounting Ledger
- **Route:** `/cap-table/esop/ledger`
- **Table columns:** Date, Grant reference, Grantee, Debit account, Credit account, Amount, Journal reference
- **This is a finance-first view** — dense, numeric, mono-heavy
- **Filters:** Date range, Account, Journal reference
- **Actions:** Export to Tally/QuickBooks format

---

## PHASE 3 — Ops modules

### 3.1 GSTIN Management
- **Route:** `/gstin`
- **Layout:** Cards grouped by entity — each entity card lists its GSTINs
- **Each GSTIN card:** GSTIN (mono), State, Registration type, Filing frequency, Last filed, Status (active/cancelled)
- **Actions:** Add GSTIN, Verify GSTIN (fake API delay + success)

### 3.2 DSC Tracker
- **Route:** `/dsc`
- **Table columns:** Status (active/expiring/expired), Holder name, Entity, Class, Issuer, Serial (mono), Issued date, Expiry date, Days remaining
- **Tiered alerts:** 60 days, 30 days, 15 days — shown as pills in the row when applicable
- **Actions:** Add DSC, Renew (fake)

### 3.3 Password Vault
- **Route:** `/vault`
- **Layout:** Grouped by category (Government portals, Banking, Accounting software)
- **Each item:** Site name, username (mono), password (hidden by default, click to reveal briefly), role-based access indicator
- **Actions:** Add credential, Copy (fake clipboard)
- **Do not implement real encryption** — this is UI only. Show a "🔒 Encrypted client-side" badge on the page.

### 3.4 License Repository
- **Route:** `/licenses`
- **Table:** Status, License name, Authority, Entity, License number (mono), Issued, Expires, Days remaining
- **Row click:** detail drawer with document upload, reminder settings

### 3.5 Tasks
- **Route:** `/tasks`
- **Toggle:** List view (default) / Kanban view
- **List columns:** Priority pill, Status icon, Title + linked item (filing/notice), Assignee (avatar + name), Due date, Actions
- **Kanban:** Columns Todo / In Progress / Done with drag-and-drop (use `@dnd-kit`)
- **Actions:** Create task, Assign, Complete

---

## PHASE 4 — Cross-cutting

### 4.1 Global Search
- **Route:** `/search?q=<query>`
- **Trigger:** ⌘K opens a command palette (shadcn `Command`)
- **Sections:** Filings, Entities, Notices, People, Grants, Shareholders — each shows up to 3 results
- **Row structure:** Icon (matching type), Primary text, Meta (mono identifier)
- **Fallback route** if user hits Enter: full search results page with filters

### 4.2 Notifications / Action Center
- **Trigger:** Bell icon in top bar
- **Component:** Popover (shadcn), 400px wide
- **Sections:** New (unread), Earlier
- **Item structure:** Icon (status-colored), Title, Meta (timestamp), CTA link
- **Actions:** Mark all read, See all → dedicated page `/notifications`

### 4.3 Settings — Account
- **Route:** `/settings/account`
- **Form:** Name, email (readonly), phone, timezone, language
- **Section:** Change photo (upload placeholder)
- **Section:** Delete account (dangerous, red)

### 4.4 Settings — Team
- **Route:** `/settings/team`
- **Table:** Avatar, Name + email, Role, Last active, Actions (Change role, Remove)
- **Actions:** Invite member (email + role dropdown in dialog)

### 4.5 Settings — Billing
- **Route:** `/settings/billing`
- **Sections:** Current plan card (with usage bar), Payment method, Invoices table
- **Plan card:** Plan name, price, renewal date, "Manage plan" CTA
- **Invoices table:** Date, Amount (mono), Status (paid/pending), Download PDF (fake)

### 4.6 Settings — Notifications
- **Route:** `/settings/notifications`
- **Sections:** Email, In-app, Slack, Google Chat, Microsoft Teams (per memory: not WhatsApp)
- **Per section:** Toggle switches for each event type (filing due, filing filed, notice received, task assigned, etc.)

---

## Auth flows (separate layout)

### AUTH.1 Login (OTP entry)
- **Route:** `/login`
- **Layout:** Centered card, ~440px wide, no rail
- **Fields:** Email or phone (radio toggle), input field, "Send OTP" button
- **On submit:** 400ms fake delay, redirect to `/verify?target=<email/phone>`

### AUTH.2 OTP Verify
- **Route:** `/verify`
- **Layout:** Same centered card
- **Fields:** 6-digit OTP input (6 separate input squares, auto-advance)
- **Any 6 digits are accepted.** On submit: 400ms delay, redirect to `/dashboard`
- **Below:** "Didn't receive it? Resend in 30s" countdown

### AUTH.3 First-time entity setup
- **Route:** `/onboarding`
- **Layout:** Multi-step wizard
- **Steps:** Company name → GSTIN entry (with fake auto-fetch of PAN, state, address) → Invite team → Done

---

## Component library expected in `components/ui/`

Standard shadcn/ui primitives, styled to match tokens. Install via `npx shadcn@latest add`:

- alert, alert-dialog, avatar, badge, button, calendar, card, checkbox, command, dialog, dropdown-menu, form, input, label, popover, progress, radio-group, scroll-area, select, separator, sheet, skeleton, slider, sonner, switch, table, tabs, textarea, toast, toggle, tooltip

Custom components in `components/`:
- `status-icons.tsx` (reference file 04)
- `data-table.tsx` (extracted from compliance-dashboard patterns)
- `kpi-card.tsx` (extracted)
- `status-badge.tsx` (soft-pill variant)
- `entity-chip.tsx` (used in top bar and filters)
- `user-avatar.tsx` (colored circle with initials)
- `filing-row.tsx` (reusable row pattern)
- `empty-state.tsx`
- `page-header.tsx`
- `filter-bar.tsx`

---

## Do NOT build

- Real authentication (OTP is fake — any 6 digits)
- Real payment processing
- Real GSTIN/PAN verification against government portals
- Any actual data persistence (all state is in-memory)
- Server components with data fetching (use client components + local state)
- WhatsApp integration or mentions (per Finndesk product memory)
- ClearTax/TaxGenie-style visual patterns

If in doubt about whether a screen belongs in the prototype: ask first. Do not invent.
