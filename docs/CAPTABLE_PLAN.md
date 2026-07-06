# Captable Module — Full Build Reference & Phase Plan

> Source: the reference `FinnDesk.html` prototype (Turia Practice captable app) you shared. This doc breaks that single 4,000+ line file into discrete sub-modules, describes what each one actually does, and sequences them into buildable phases. Use this as the checklist we work through — nothing here gets built silently; each phase ends with something you can click through.

## Already built (Phase 1 — done)

| Sub-module | What it does |
|---|---|
| **Shareholders** | List + KPIs (count, total shares, classes) + add/edit/delete, avatar chips, holding % |
| **Share Classes** | List + add (name, type, face value, issue price, voting rights) |
| **Issuances** | Flat allotment history + add single-allottee issuance, KPIs (issuances, shares, amount raised) |

Design pass applied: reusable `KpiCard` (colored accent bar + icon chip + DM Mono numerals) and `AvatarChip` (deterministic brand-palette initials) components — now used across Dashboard, Shareholders, and Issuances, so the "basic shadcn" look is replaced with a consistent, branded data-display language everywhere numbers and people show up.

## Remaining sub-modules (from the reference)

### Phase 2 — Transfers
The reference's most complex equity workflow: a 3-step wizard.
1. **Select Certificate** — search/pick an existing allotment (certificate) to transfer.
2. **Create Splits** — optionally split the certificate into multiple pieces (e.g., transfer half, keep half) with a running "allocated / remaining" balance check.
3. **Resolve & Transfer** — for each resulting piece, either "keep with current holder" or "transfer to" an existing shareholder / a brand-new one (inline creation), attach SH-4 form + share certificate, set transfer value/date/remarks.
On completion: old certificate is removed, new certificates are created on the correct holder(s), all holding percentages recompute, and a **Transfer History** tab logs every completed transfer (from/to/certs/shares/value).

**Build approach:** a stepper component (not a modal — full-width like the reference) reusing the existing `useCaptable` context so completed transfers immediately update Shareholders/Issuances too.

### Phase 3 — ESOP Plan
Company-level option pool configuration: plan name/code, underlying share class, pool size, vesting duration/cliff/frequency, option expiry (years), post-termination exercise (PTE) window, plan document upload. Dashboard shows pool utilization (granted vs. available) as a step-chart and department grant-mix as a donut.

### Phase 4 — Employees
Simple roster feeding ESOP grants: name, employee ID, designation, department (both with inline "add new" master lists), email, date of joining, optional termination date. List + detail page showing all grants issued to that employee with their computed vesting schedule inline.

### Phase 5 — Grants
Issue options to an employee against a plan: grant number, grant date, options granted, exercise price, fair market value (FMV) on grant date, vesting terms (usually inherited from the plan but editable per-grant), option expiry/PTE, status (Draft/Issued/Accepted/Declined/Cancelled). This is the record that everything downstream (vesting, exercise, ledger) computes from.

### Phase 6 — Vesting
Not manually entered — **computed** from each grant's vest start/duration/cliff/frequency: generates a tranche schedule (date, options vested, cumulative %, status). Status logic:
- `Upcoming` — vest date in the future
- `Vested` — date has passed, not yet exercised
- `Exercised` — matched against an exercise event
- `Expired` — past the exercise deadline
- `Lapsed` — employee terminated before this tranche vested
A dedicated Vesting page lists all tranches across all employees/grants, filterable and groupable, plus quick-filter KPI tiles (total tranches, vested, exercised, upcoming in 30 days).

### Phase 7 — Exercise
Employees exercise vested-and-unexercised options: exercise date, options exercised, exercise price, FMV on exercise date (for perquisite tax calc), payment mode (Bank Transfer / Cashless / Net Settlement). Includes a lightweight approval queue (Pending/Approved/Rejected exercise **requests** separate from already-processed exercise **events**). Validates exercised quantity against vested balance.

### Phase 8 — ESOP Ledger (the compliance/accounting layer)
The most "CS/CA-specific" piece — four tabs, all derived, none manually entered, scoped to a selected financial year (Apr–Mar):
1. **Grant tab** — monthly compensation-expense journal entries (Dr. Employee Compensation Expense / Cr. ESOP Outstanding), spread over each grant's vesting period.
2. **Vesting tab** — a timeline of vesting milestones (informational — no separate journal entry, expense is already recognized).
3. **Exercise tab** — journal entries per exercise event (Dr. Bank or Net Settlement, Dr. ESOP Outstanding, Cr. Share Capital, Cr. Securities Premium) plus a **compliance actionable checklist** per exercise: TDS on perquisite computation + deposit due dates (with startup Sec 192(1C) deferral logic), Form 16/130, board resolution, PAS-3 filing, stamp duty, share certificate issuance — each with due dates and a "sync to captable" action that actually creates the shareholder/allotment record.
4. **Declaration tab** — the standard note-to-accounts disclosure: opening/granted/vested/exercised/forfeited/lapsed/closing option movement, expense recognized, ESOP Outstanding equity roll-forward, unrecognized compensation cost, fair value of options granted — formatted for direct inclusion in financial statements, with a PDF export.

**This phase is genuinely the hardest** — it's real accounting logic (FIFO-style exercise-to-vesting matching, reserve-balance tie-outs, FY-boundary math), not just CRUD. Budget the most time here.

## Suggested build order

```
Phase 2: Transfers        ← extends Equity side, most-requested workflow after issuances
Phase 3: ESOP Plan        ← unblocks the rest of ESOP
Phase 4: Employees        ← unblocks Grants
Phase 5: Grants
Phase 6: Vesting          ← pure computation over Grants, no new user input
Phase 7: Exercise
Phase 8: ESOP Ledger      ← the accounting layer, depends on everything above
```

Each phase = its own reviewable slice; we don't need to finish ESOP before you can use Transfers, and Vesting has nothing to show until Grants exist.

## Also flagged (not part of Captable, from the same reference file)

The reference file is actually a bigger app than just captable — Notice Management, Corporate Actions (MCA filings: MGT/AOC/DIR/SH/CHG series), Board Meetings (with an AI-document-generation flow), Registers (Members/Directors/Charges/Contracts/Related Parties), Passwords vault, Licenses, DSC, and **Settings** (Firm details, Users & roles, Compliance Master, Email/SMTP config) all exist there too. You mentioned wanting profile/settings next — that maps directly to the reference's Settings module. Recommend: finish Captable phases above first (it's the module you specifically called out), then do Settings as its own plan, then revisit which of Notices/Corporate Actions/Registers/Board Meetings should fold into or replace the simpler versions already stubbed in our nav.
