# Finndesk Prototype — Product Requirements Document

> Frontend-only prototype. No backend, no real auth, no database yet — all data is mocked client-side. Backend (Express/Node, Postgres, Auth v5) comes in a later phase once screens are validated.

## 1. What we're building

A single-entity compliance & finance-ops tool for one company that operates under multiple GST registrations (GSTINs) — e.g. one business with GST numbers in Maharashtra, Delhi, and Karnataka. This is a scoped-down version of Finndesk's real multi-company product: **one company, many GSTINs**, instead of many companies.

Design system: **Finndesk Mercury** (`Finndesk_mercury_design_system.md`) — purple = act, teal = done, red = now. Built on Next.js 16 + React 19 + Tailwind v4 + shadcn/ui (`base-nova` style) + shadcn-studio component blocks.

## 2. User Journey (end to end)

```
Landing/Marketing  →  Signup (email + phone, OTP)  →  Dashboard  →  [Sidebar modules]
   (not built)              (mocked)
```

1. **Signup** — **business email only** (reject common personal domains: gmail.com, yahoo.com, outlook.com, hotmail.com, etc. — simple domain-blocklist check, client-side only) + phone number. No password, ever. Submitting sends an OTP (mocked — nothing actually sent). Entering the OTP (any 4-digit value works in the prototype, e.g. `1234`) signs the user up and drops them **straight into the Dashboard**.
2. **No forced onboarding step.** Company name / GSTIN entry is NOT collected during signup — the user lands on the Dashboard with default mock data and adds their company's GSTIN(s) later from inside the app (GSTIN Management screen), whenever they want.
3. **Login** — same pattern as signup: business email or phone → OTP → Dashboard. Since there's no backend yet, login and signup are functionally the same mocked flow for this phase; we don't need to distinguish "existing user" vs "new user" client-side.
4. **Dashboard** — lands here immediately after OTP verification. This is home base.
5. **Sidebar navigation** — persistent left nav lets the user move between modules at any time (see §4).

Since there's no real backend, "sessions" are just client-side state (or even no persistence at all for v1 — every reload can re-enter at login). We'll decide the exact mechanism when we build it; not a blocker for screen design.

## 3. Screen Inventory

| Area | Screen | Status this phase |
|---|---|---|
| Auth | Signup (business email + phone → OTP) | Build — mocked |
| Auth | Login (same pattern, business email/phone → OTP) | Build — mocked |
| Shell | Topbar + Sidebar (persistent frame, responsive) | Build |
| Core | Dashboard | Build |
| Core | Compliance List/Table | Build |
| Core | Compliance Calendar | Build |
| Core | GSTIN Management | Build |
| Core | Task Manager | Build |
| Placeholder | Notices | Coming-soon page |
| Placeholder | DSC Module | Coming-soon page |
| Placeholder | Cap Table & ESOP | Coming-soon page |
| Placeholder | Password Vault | Coming-soon page |
| Placeholder | License Tracking | Coming-soon page |

"Coming-soon" = the sidebar item is real and clickable, lands on a simple placeholder screen (icon + "Coming soon" + one-line description) — this shows the full product shape now without building five modules' worth of screens prematurely.

## 4. Sidebar Navigation (Information Architecture)

```
[Finndesk logo]
─────────────────
 Dashboard
 Compliance            ← Compliance List/Table
 Calendar              ← Compliance Calendar
 Tasks                 ← Task Manager
 GSTIN Management
─────────────────
 Notices          (soon)
 DSC               (soon)
 Cap Table & ESOP  (soon)
 Password Vault    (soon)
 Licenses          (soon)
─────────────────
[user avatar / settings]
```

Visual spec: navy `#162032` sidebar, 200px wide (collapses below 1100px per Mercury breakpoints), topbar 48px navy, content area canvas `#ededf3`, max content width 968px — all per the Mercury design system doc, §5 App Shell Layout.

## 5. Data Model (mock, client-side — see prior plan for full field list)

```
Company (singular)
  └── GSTIN[]  (state, label)
        └── ComplianceItem[]  (type, period, dueDate, status, filedOn)

Task[]            (title, linked ComplianceItem?, assignee, dueDate, status)
```

Task Manager items can optionally link back to a ComplianceItem (e.g. "File GSTR-3B for Delhi branch" as a task tied to that deadline) — this is what makes the "deadline → task → resolution" loop real instead of two disconnected modules.

## 6. Phased Build Order

Documentation (this doc) comes first so every phase below has a fixed target — no re-deciding scope mid-build.

| Phase | Deliverable | Depends on |
|---|---|---|
| 0 | This PRD (done) | — |
| 1 | Design tokens — Mercury colors/fonts/radius wired into `globals.css` + `layout.tsx` (see earlier plan section above) | — |
| 2 | App shell — topbar + sidebar (all 10 nav items, 5 real + 5 coming-soon) + routing skeleton, responsive (mobile + web) | Phase 1 |
| 3 | Auth flow — Signup + Login, business email/phone + OTP (mocked, no backend, no onboarding step) | Phase 2 |
| 4 | Mock data layer (`src/lib/mock-data.ts`) — Company, GSTINs, ComplianceItems, Tasks | Phase 2 |
| 5 | GSTIN Management screen | Phase 4 |
| 6 | Compliance List/Table screen | Phase 4 |
| 7 | Compliance Calendar screen | Phase 6 (reuses status-badge pattern) |
| 8 | Task Manager screen | Phase 4, loosely Phase 6 for linking |
| 9 | Dashboard (KPI cards aggregating all of the above) | Phases 5–8 |
| 10 | 5 coming-soon placeholder pages | Phase 2 |
| 11 | End-to-end review pass + deploy to Vercel for sharing | All above |

Each phase is a natural checkpoint to show you progress before moving to the next — we don't have to build all 11 phases before you see anything; Phase 3 alone already gives you a clickable signup → dashboard journey.

## 7. Explicitly Out of Scope (this prototype)

- Real authentication (Auth v5), real database (Postgres), real backend (Express), real OTP delivery — later phase
- Password-based login — this product is OTP-only by design, not just for the prototype
- Multi-user roles/permissions — single implicit user for now
- The 5 "coming-soon" modules' actual functionality
- Dark mode

Mobile responsiveness is explicitly IN scope (per Mercury's breakpoints, §9 of the design system doc) — sidebar collapses below 1100px, layouts reflow for phone-width screens.

## 8. Open Items For You / CTO

Carried over from earlier discussion, still open:
1. GitHub — personal or org account?
2. Vercel — personal or team account?
3. Real logo/favicon, or text wordmark for now?
4. Custom domain for the prototype, or default `*.vercel.app`?
