# Finndesk — Responsive Patterns (Non-negotiable)

Every screen ships at three breakpoints. There is no "desktop-only for now" — mobile and tablet are part of the definition of done, not a follow-up task.

## The three breakpoints

```css
/* Add to globals.css @theme block or as plain custom properties */
--bp-mobile: 640px;   /* phones */
--bp-tablet: 1024px;  /* tablets, small laptops, split-screen */
/* desktop = everything above 1024px, no explicit variable needed */
```

| Breakpoint | Range | Rail | Top bar | KPI grid | Table |
|---|---|---|---|---|---|
| Desktop | ≥1024px | Visible, 56px icon rail | Full search bar, entity label, user name | 3–4 columns | Grid rows |
| Tablet | 640–1023px | **Hidden** — hamburger + drawer instead | Full search bar, entity label may hide | 2 columns | Grid rows (tighter gaps) |
| Mobile | <640px | Hidden — hamburger + drawer | Search icon only, no labels, no user name | 2 columns, smaller numbers | **Stacked cards**, not a table |

**Why the rail disappears below 1024px, not just shrinks:** a 56px icon-only rail works on desktop because mouse-hover tooltips disambiguate the icons. On touch devices there's no hover — an icon-only rail becomes a guessing game. Below 1024px it's replaced entirely by a hamburger-triggered drawer with icon + label pairs.

**Why tables become cards below 640px, not a horizontally-scrolling table:** horizontal scroll on a data table hides columns behind a swipe gesture users don't know exists, and it breaks the "everything visible at a glance" promise of a compliance tool. Converting to a card list keeps every field visible without truncation or hidden scroll.

---

## Pattern 1 — Rail → Drawer

### Desktop (≥1024px): render the existing icon rail
See `reference/07-app-shell.tsx`. No changes needed above 1024px.

### Tablet/Mobile (<1024px): hamburger + slide-in drawer

```tsx
// components/mobile-nav-drawer.tsx
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const MODULES = [
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: '▦' },
  { id: 'compliance', label: 'Compliance', href: '/compliance', icon: '▤' },
  { id: 'gstin', label: 'GSTIN', href: '/gstin', icon: '⊞' },
  { id: 'cap-table', label: 'Cap Table', href: '/cap-table', icon: '◐' },
  { id: 'calendar', label: 'Calendar', href: '/calendar', icon: '📅' },
  { id: 'tasks', label: 'Tasks', href: '/tasks', icon: '☰' },
  { id: 'notices', label: 'Notices', href: '/notices', icon: '◈', divider: true },
  { id: 'dsc', label: 'DSC', href: '/dsc', icon: '🛡' },
  { id: 'vault', label: 'Vault', href: '/vault', icon: '🔒' },
  { id: 'licenses', label: 'Licenses', href: '/licenses', icon: '🪪' },
];

export function MobileNavDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  // Lock body scroll while drawer is open
  React.useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/35 z-[70] transition-opacity duration-200',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden
      />
      {/* Drawer */}
      <nav
        className={cn(
          'fixed top-0 left-0 bottom-0 w-60 bg-card border-r border-hairline-strong shadow-dialog z-[80]',
          'flex flex-col p-2.5 transition-transform duration-[280ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Main navigation"
      >
        {MODULES.map((m) => (
          <React.Fragment key={m.id}>
            {m.divider && <div className="h-px bg-hairline mx-3 my-2" />}
            <Link
              href={m.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 h-11 px-3 rounded-md text-[14px] font-medium transition-colors',
                pathname.startsWith(m.href)
                  ? 'bg-cobalt-soft text-cobalt'
                  : 'text-secondary hover:bg-subtle'
              )}
            >
              <span className="w-5 text-center flex-shrink-0">{m.icon}</span>
              {m.label}
            </Link>
          </React.Fragment>
        ))}
      </nav>
    </>
  );
}
```

### Hamburger trigger in the top bar

```tsx
// Add to TopBar component, only rendered/visible <1024px via Tailwind's lg: prefix
<button
  className="lg:hidden w-8 h-8 rounded-md flex items-center justify-center text-secondary hover:bg-subtle"
  onClick={() => setDrawerOpen(true)}
  aria-label="Open navigation"
>
  <MenuIcon size={18} /> {/* lucide-react "menu" icon */}
</button>
```

The rail itself gets `hidden lg:flex` instead of `flex` — Tailwind's `lg:` breakpoint is 1024px by default, which matches our tablet cutoff exactly.

---

## Pattern 2 — Table → Card list

### The rule
Every data table needs TWO render paths: a grid-based table (desktop/tablet) and a stacked card list (mobile). This is not automatic — you write both, and CSS/Tailwind decides which one is visible.

### Implementation — extend `DataTable` from `reference/08-data-table.tsx`

```tsx
// components/data-table.tsx — add a mobileCard renderer prop
export type Column<T> = {
  // ...existing fields from 08-data-table.tsx
};

export type DataTableProps<T> = {
  data: T[];
  columns: Array<Column<T>>;
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  /** Renders one item as a mobile card. Required — every table needs a mobile view. */
  renderMobileCard: (row: T) => React.ReactNode;
  // ...existing props
};

export function DataTable<T>({ data, columns, rowKey, onRowClick, renderMobileCard, ...rest }: DataTableProps<T>) {
  return (
    <>
      {/* Desktop/tablet: grid table, hidden below 640px */}
      <div className="hidden sm:block bg-card border border-hairline rounded-lg overflow-hidden">
        {/* ...existing grid table rendering from 08-data-table.tsx */}
      </div>

      {/* Mobile: card list, hidden 640px and up */}
      <div className="flex sm:hidden flex-col gap-2.5">
        {data.map((row) => (
          <div key={rowKey(row)} onClick={onRowClick ? () => onRowClick(row) : undefined}>
            {renderMobileCard(row)}
          </div>
        ))}
      </div>
    </>
  );
}
```

Tailwind's `sm:` breakpoint (640px) is the mobile cutoff — matches our spec exactly.

### Example mobile card (shareholder row)

```tsx
function ShareholderMobileCard({ row }: { row: ShareholderRow }) {
  const cls = SHARE_CLASSES.find((c) => c.id === row.shares[0].classId);
  return (
    <div className="bg-card border border-hairline rounded-lg p-3.5">
      <div className="flex items-center gap-2.5 mb-3">
        <TypeIcon type={row.type} />
        <div>
          <div className="text-[14px] font-medium text-primary">{row.name}</div>
          <div className="text-[11.5px] text-tertiary">{row.type}</div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-[11.5px] text-secondary mb-3">
        <span className="w-1.5 h-1.5 rounded-sm" style={{ background: cls?.color }} />
        {cls?.name}
      </div>
      <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-hairline">
        <MobileField label="Shares" value={row.totalShares.toLocaleString('en-IN')} />
        <MobileField label="Ownership" value={`${row.ownershipPct.toFixed(2)}%`} bold />
        <MobileField label="Entry" value={formatDate(row.entryDate)} />
      </div>
    </div>
  );
}

function MobileField({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div>
      <label className="block text-[9.5px] uppercase tracking-[0.05em] text-tertiary mb-0.5">{label}</label>
      <div className={cn('font-mono text-[12px] text-primary', bold && 'font-semibold')}>{value}</div>
    </div>
  );
}
```

### Rule for what goes in the card header vs. the field grid
- **Header** (always visible, top of card): the row's identity — name, primary label, status icon, type icon. Whatever you'd put in the leftmost columns of the desktop table.
- **Field grid** (2–3 columns below a divider): the remaining numeric/data columns. Cap at 3 columns per row inside the card — if there are more than 6 total fields, consider a 2-column grid spanning 2 rows instead of cramming.

---

## Pattern 3 — KPI grid collapse

```tsx
// Was: grid-cols-3 or grid-cols-4 fixed
<div className="grid grid-cols-3 gap-3">

// Now: responsive at all three breakpoints
<div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3">
// four-KPI screens (cap table):
<div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-3">
```

At mobile width, also shrink the KPI number itself — 36px is too large for a 2-column card at 180px wide:

```tsx
<div className="kpi-number text-[22px] sm:text-[28px] lg:text-[36px]">{value}</div>
```

---

## Pattern 4 — Top bar chrome collapse

| Element | ≥1024px | 640–1023px | <640px |
|---|---|---|---|
| Logo | Icon + wordmark | Icon + wordmark | Icon only |
| Entity switcher | Icon + label + value | Icon + label + value | Icon + value only (no "Entity" label) |
| Search | Full width, placeholder + ⌘K | Full width, placeholder + ⌘K | Icon button only, opens full-screen search overlay on tap |
| Calendar/notification icons | Visible | Visible | Notification bell only; calendar moves into drawer nav |
| User chip | Avatar + name | Avatar + name | Avatar only |

```tsx
<span className="hidden lg:inline">{entity.displayName}</span>
<span className="lg:hidden">{entity.logoInitials}</span>
```

### Mobile search overlay
Below 640px, tapping the search icon opens a full-screen overlay (not a dropdown) with a large input and recent searches — there isn't room for an inline expanding search bar at that width.

```tsx
{mobileSearchOpen && (
  <div className="fixed inset-0 bg-canvas z-[90] flex flex-col">
    <div className="h-14 flex items-center gap-3 px-4 border-b border-hairline">
      <input autoFocus className="flex-1 h-10 text-[15px] bg-transparent outline-none" placeholder="Search filings, entities, GSTINs…" />
      <button onClick={() => setMobileSearchOpen(false)} className="text-cobalt text-[13px] font-medium">Cancel</button>
    </div>
    {/* results list */}
  </div>
)}
```

---

## Pattern 5 — Drawer/Dialog on mobile

Desktop sheets are 480–600px fixed width sliding from the right. On mobile that's most of the screen anyway, so:

```tsx
<SheetContent
  side="right"
  className="w-full sm:w-[480px] sm:max-w-[480px]"
>
```

Below 640px the sheet becomes full-width (effectively full-screen), which is correct — don't fight it with a fixed narrow width that leaves dead margin on a phone.

Dialogs (centered modals) should become bottom sheets on mobile rather than staying centered — centered small modals feel awkward on a phone:

```tsx
<DialogContent className="
  sm:max-w-[480px] sm:rounded-lg
  max-sm:fixed max-sm:bottom-0 max-sm:left-0 max-sm:right-0 max-sm:top-auto
  max-sm:rounded-t-xl max-sm:rounded-b-none max-sm:w-full
">
```

---

## Pattern 6 — Filter chips on mobile

Filter chip rows that wrap on desktop should horizontally scroll on mobile instead — wrapping to 3 lines of chips eats too much vertical space on a phone.

```tsx
<div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
  {/* chips */}
</div>
```

Add to `globals.css`:
```css
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { scrollbar-width: none; }
```

---

## Verification — every screen, every breakpoint

Before marking a screen done, resize the browser (or use responsive dev tools) through:

- [ ] **1440px** (desktop) — rail visible, full chrome, grid table
- [ ] **834px** (tablet/iPad) — rail hidden, hamburger visible, drawer opens/closes cleanly, KPI grid is 2-column, table still grid-based
- [ ] **390px** (mobile/iPhone) — hamburger + drawer, search collapses to icon, table is a card list with zero horizontal scroll, no text truncation that hides meaningful data, all tap targets ≥40×40px
- [ ] Drawer backdrop click closes the drawer
- [ ] Body scroll locks while drawer or mobile search overlay is open
- [ ] No element requires horizontal scrolling on the page itself at any width (internal scroll within a filter-chip row is fine; page-level horizontal scroll is not)
- [ ] Dialogs become bottom sheets below 640px; sheets become full-width below 640px

If any of these fail, the screen is not done — mobile is not a phase 2 cleanup pass.
