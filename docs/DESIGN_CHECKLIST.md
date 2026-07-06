# Design Consistency Checklist

> `tsc --noEmit` and route smoke tests catch *functional* breakage. They don't catch a page quietly reverting to a plain bordered `<div>`, a hardcoded hex color, or a missing hover state. This checklist is the second, design-specific pass — run it against every page you touch, not just once at the end.

## Per-page checklist

Run through this for any page you create or edit:

- [ ] **Uses shared components, not one-offs.** KPI numbers use `KpiCard`, not a hand-rolled bordered div. Tables use the shared `Table`/`TableRow`/`TableCell` primitives. Person/entity references use `AvatarChip`. Status uses `Badge` with a semantic variant (`success`/`warning`/`error`/`secondary`), not an inline color className.
- [ ] **No hardcoded colors.** Every color is a CSS variable (`var(--fd-*)` / `var(--ds-*)`) or a Tailwind token that resolves to one — never a raw hex/`rgb()` in a `className` or inline `style`. Check with: `grep -n "#[0-9a-fA-F]\{3,6\}" src/app/\(app\)/<page>/**/*.tsx` (should only match inside token *definitions* in `globals.css`, never in a page/component file).
- [ ] **Elevation is a token, not ad hoc.** Cards/panels use `var(--fd-elevation-rest)` (or `-raised`/`-floating`), not a one-off `shadow-sm` or a hand-tuned `box-shadow`.
- [ ] **Interactive elements have hover *and* focus states.** Buttons, links, and rows need both — focus state matters for keyboard users, not just mouse hover.
- [ ] **Motion is present where the page has state changes.** Anything that appears/disappears (dialogs, sheets, dropdown menus) or responds to interaction (KPI cards, primary buttons) should use the `motion` tokens (`--fd-ease`, `--fd-duration-micro`/`-panel`) via the `motion/react` library — not a static snap.
- [ ] **Empty states are designed, not a bare sentence.** "No X yet." with nothing else reads as unfinished — pair it with a short instruction on what creates the first item.
- [ ] **Responsive at mobile width.** Load the page at a ~375px viewport (or resize the browser) and confirm no horizontal overflow, and that any side panel/tab-bar has a sane mobile fallback (sheet/drawer, not a squeezed sidebar).
- [ ] **Typography follows the scale, not ad hoc sizes.** Page title `text-2xl font-semibold`, section headers `text-sm font-semibold`, body `text-sm`, captions `text-xs` — don't introduce a new one-off size without a reason.

## Whole-app checklist (run after a shell-level change)

- [ ] Every route in `src/lib/nav-items.ts` still resolves (loop + `curl` + expect 200 — see any prior phase's smoke test command for the exact loop).
- [ ] `npx tsc --noEmit` is clean.
- [ ] No orphaned files: `grep -rln "<deleted-component-name>" src/` returns nothing after removing an old component.
- [ ] `docs/PROJECT_STATUS.md` reflects the change (what's done, what's still pending) — this file is the thing a fresh session reads first, so it must stay accurate or the next session re-derives wrong assumptions.

## Why this exists

Prior to this doc, verification only covered functional correctness (type-check + route-200 smoke tests) — real bugs like `useCaptable()` throwing from a missing provider would have been caught, but a page quietly using a hardcoded color or losing its hover state would not have been. This checklist is the explicit, repeatable second pass that closes that gap.
