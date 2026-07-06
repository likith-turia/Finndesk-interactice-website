# Finndesk — Interaction Patterns

Motion, animation, timing, loading states. What separates a UI that's *correct* from a UI that's *good*.

**Philosophy:** motion is functional, not decorative. Every animation earns its existence by clarifying a state change. Never animate for the sake of feeling alive — that's a Duolingo pattern, wrong for compliance software.

**The rules:**
1. Faster is better. All decorative motion ≤ 200ms.
2. Ease-out for entrances (things arriving toward the user). Ease-in-out for state transitions.
3. Never spring, never bounce, never elastic. Not on drawers, not on toasts, not anywhere.
4. `prefers-reduced-motion` is respected everywhere — decorative motion becomes instant.
5. Skeletons over spinners for anything > 200ms.

---

## 1. Timing tokens

Add these to `globals.css` inside `@theme`:

```css
@theme {
  --duration-instant: 0ms;
  --duration-fast: 80ms;      /* hover fades, button press */
  --duration-quick: 120ms;    /* dropdown, tooltip, small transitions */
  --duration-base: 160ms;     /* dialog, standard entrances */
  --duration-medium: 200ms;   /* drawer, sheet */
  --duration-slow: 280ms;     /* full-page swap (rare) */

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-linear: linear;
}
```

Then use as Tailwind arbitrary values: `duration-[var(--duration-fast)]`, or wire them into your motion library.

---

## 2. Component motion specs

### Sheet / Drawer (side sheet)
- **Enter:** slide from right + fade. `translate-x` from `100%` to `0`. Opacity `0 → 1`.
- **Duration:** `--duration-medium` (200ms)
- **Easing:** `--ease-out`
- **Overlay:** fade in over `--duration-quick` (120ms), separate transform
- **Exit:** reverse. Duration `--duration-base` (160ms) — slightly quicker outbound.

### Dialog (centered modal)
- **Enter:** fade + subtle scale from `0.98 → 1`. Opacity `0 → 1`.
- **Duration:** `--duration-base` (160ms)
- **Easing:** `--ease-out`
- **Overlay:** fade in over 120ms
- **Never** slide in from top or bottom for standard dialogs. Confirm-destructive dialogs (Delete X?) can use a subtle top slide of 4px.

### DropdownMenu / Popover
- **Enter:** fade + tiny translate (4px from origin). Opacity `0 → 1`.
- **Duration:** `--duration-quick` (120ms)
- **Easing:** `--ease-out`
- **Exit:** fade out in 80ms — quick, doesn't linger.

### Tooltip
- **Show:** delay 500ms (default), then fade in over 80ms
- **Hide:** immediate fade out over 60ms
- **No** translate on tooltips — they just appear.

### Toast (Sonner)
- **Enter:** slide up from bottom-right + fade. `translate-y` from `8px` to `0`. Opacity `0 → 1`.
- **Duration:** `--duration-medium` (200ms)
- **Easing:** `--ease-out`
- **Auto-dismiss:** after 4000ms for success/info, 6000ms for errors (which are dismissable but stay longer)
- **Stack:** newest at bottom, max 3 visible.

### Table row hover
- **Property:** `background-color`
- **Duration:** `--duration-fast` (80ms)
- **Easing:** linear
- **No** transform. No border color change. Just bg.

### Button hover
- **Property:** `background-color`, `border-color`
- **Duration:** `--duration-fast` (80ms)
- **Easing:** linear
- **No** transform on hover. No shadow.
- **Active/pressed state:** background darkens (`--color-cobalt-pressed`) with 0ms transition, then returns on release with 80ms.

### Focus ring
- **Zero transition.** Appears instantly on `:focus-visible`, disappears on blur.
- Never animate outline width or offset.

### Link
- **Color change on hover.** Instant. No underline animation. No transform.

### Icon rail active state
- **Property:** `background-color`, `color`
- **Duration:** `--duration-quick` (120ms)
- **Easing:** `--ease-out`
- Tooltip appears alongside per its own rules.

### Tab switch
- **Underline:** slide across using `transform: translateX()` on a persistent element (not by re-rendering).
- **Duration:** `--duration-base` (160ms)
- **Easing:** `--ease-in-out`
- Content transition: opacity `0 → 1` on the incoming panel, 120ms.

### Page navigation (Next.js soft nav)
- **No** custom page transitions in v1. Rely on Next.js `<Link>` soft navigation — content updates in place while the shell (top bar + rail) persists.
- If loading takes >200ms, show a top-of-page progress bar (`nprogress` style, cobalt) — but only if data is actually loading; in our prototype, this is rare since data is in-memory.

---

## 3. Loading state ladder

Match the loading treatment to the wait time. Never show nothing for >200ms, never show a spinner where a skeleton fits.

| Wait time | Treatment |
|---|---|
| **0–200ms** | Nothing. UI updates immediately. |
| **200–800ms** | Skeleton (see §4). Buttons show `Loading…` state if triggered by user. |
| **800–2000ms** | Skeleton + a subtle inline progress indicator (bar or shimmer). Button stays in `Loading…` state. |
| **>2000ms** | Skeleton + progress + explanatory text ("Fetching June filings — this usually takes a moment"). Almost never happens in this prototype. |

**Prototype note:** since data is in-memory, most operations are instant. Use `setTimeout(..., 300-500)` to simulate realistic delays for actions like "File now", "Add shareholder", "Create grant". Keep it under 800ms — anything longer feels sluggish.

---

## 4. Skeleton patterns

Use shadcn `Skeleton` component with these rules:

### Structure mirroring
A skeleton for a table row should have the same grid layout, same column widths, same row height. Not a generic gray bar.

```tsx
<div className="grid items-center px-5 py-3 gap-6 border-b border-hairline"
     style={{ gridTemplateColumns: '28px minmax(0, 1fr) minmax(0, 220px) 190px 180px' }}>
  <Skeleton className="h-4 w-4 rounded-full" />
  <div>
    <Skeleton className="h-4 w-32 mb-1" />
    <Skeleton className="h-3 w-24" />
  </div>
  <Skeleton className="h-4 w-28" />
  <Skeleton className="h-4 w-36" />
  <div className="text-right">
    <Skeleton className="h-4 w-16 ml-auto mb-1" />
    <Skeleton className="h-3 w-20 ml-auto" />
  </div>
</div>
```

### Shimmer
- Background gradient shifts across the skeleton.
- Duration: `1400ms`. Longer than typical (900ms). Feels calm, not urgent.
- Easing: linear.
- Color: `--color-subtle` (base) with a subtle sheen of `--color-subtle-2`.

Override shadcn's default skeleton if needed to match:
```css
.skeleton {
  background: linear-gradient(
    90deg,
    var(--color-subtle) 0%,
    var(--color-subtle-2) 50%,
    var(--color-subtle) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1400ms linear infinite;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

### Count
Render 5-8 skeleton rows on initial load. Not 3 (feels thin), not 15 (feels lazy).

---

## 5. Hover and focus behavior — specific rules

**Table rows:**
- Cursor: `pointer` if row is clickable
- Background: fade to `--color-subtle` in 80ms
- No border change, no shadow, no transform

**Buttons:**
- Cursor: `pointer`
- Background: 80ms fade to hover token
- No transform, no shadow lift
- Pressed state (mousedown): background darker, instant. On release: fade back over 80ms.

**Focus rings:**
- Only via `:focus-visible` (not `:focus`). Prevents rings on mouse click.
- Ring is 2px, `--color-cobalt`, 2px offset.
- Zero transition — instant.

**Inputs on focus:**
- Ring appears instantly.
- Border stays hairline (ring provides the emphasis).
- No inner glow, no gradient.

---

## 6. Prefers-reduced-motion

Add this to `globals.css`:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Functional motion (drawer open direction, dialog appearance) remains — just at 0.01ms. This preserves the state change signal without visual motion.

---

## 7. What NOT to animate

- **Layout shifts** — never animate grid template changes, flex reflow, or column resize. These cause reflow storms and feel janky.
- **Shadow depth changes on hover** — this whole system doesn't use shadows on cards/buttons/rows anyway.
- **Font weight or size changes on state** — creates layout jitter.
- **Progress bars filling to 100% "for effect"** — only show progress if there's real progress.
- **Icon rotations on hover** — no spinning arrows, no rotating chevrons on menu items.
- **Success checkmarks with draw-in animations** — nice on landing pages, wrong here. A filed row just becomes filed.

---

## 8. Animation library

Use **Framer Motion** if you need programmatic animations (e.g., custom drawer transitions beyond shadcn's defaults, or the vesting chart's timeline entering). Otherwise, plain CSS transitions on Tailwind utilities are sufficient for 90% of what's needed.

Install:
```bash
npm install framer-motion
```

Only reach for it when Tailwind + shadcn's built-in motion isn't enough. Do not use it for hover states or button interactions — those are CSS transitions.

---

## 9. Verification

Before saying a screen is done, verify these motion behaviors:

- [ ] Drawer opens from right in ~200ms with ease-out. Doesn't bounce.
- [ ] Dialog fades in with subtle scale in ~160ms. Doesn't slide from top.
- [ ] Dropdown appears in ~120ms with tiny translate. Doesn't drop from origin visibly.
- [ ] Row hover fades bg in 80ms. No transform, no shadow.
- [ ] Focus ring appears instantly on Tab. No animation.
- [ ] Skeleton shimmer feels calm, not urgent. 1400ms cycle.
- [ ] Toast slides up from bottom-right in ~200ms.
- [ ] `prefers-reduced-motion` reduces all timings to near-zero without breaking state changes.

If any of these fail, fix before delivery.
