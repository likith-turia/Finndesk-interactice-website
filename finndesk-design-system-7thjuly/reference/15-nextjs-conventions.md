# Finndesk — Next.js 16 / React 19 Conventions

Where to draw client/server boundaries, how the layout hierarchy works, how theming survives hydration, and the pitfalls that will silently break the design system if you get them wrong.

**This is a frontend-only prototype.** These conventions are still important because Next.js 16's App Router has hydration semantics that will burn you regardless of whether you have a backend.

---

## 1. The `'use client'` boundary rule

**Default in this prototype: every leaf component that touches state is a client component.** Layouts can stay server components. The rule:

| Component type | Directive | Reason |
|---|---|---|
| Root `app/layout.tsx` | Server (default) | Wraps `<html>` and `<body>` — needs to be server. |
| `app/(app)/layout.tsx` (AppShell) | `'use client'` | Uses `usePathname`, `useState`, `next-themes`. |
| `app/(auth)/layout.tsx` | Server | Static centered card wrapper. No state. |
| `app/(app)/dashboard/page.tsx` | `'use client'` | Uses `useState` for filter/sort, `useMemo`, event handlers. |
| Any `components/ui/*` (shadcn) | Already includes `'use client'` where needed | Don't touch. |
| `components/status-icons.tsx` | Server-safe (pure SVG) | No state, no hooks. Do not add `'use client'`. |
| `components/data-table.tsx` | `'use client'` | Interactive, receives event handlers. |
| `components/kpi-card.tsx` | Server-safe | Pure presentation. |
| `data/*.ts` | Neither — just modules | Import from anywhere. |

**Rule of thumb:** if a component imports `React.useState`, `useEffect`, `useRef`, `useReducer`, `useContext`, `usePathname`, `useRouter`, `useSearchParams`, or uses event handlers as props, it needs `'use client'`.

**Anti-pattern:** slapping `'use client'` on every layout. This defeats React 19's server component optimizations for the parts of your tree that could stay server.

---

## 2. Route groups & layouts

Use route groups (parentheses in folder names) to apply different layouts to different parts of the app without affecting the URL.

```
app/
├── layout.tsx                # Root: <html><body>, ThemeProvider, fonts
├── (auth)/
│   ├── layout.tsx            # Auth layout: centered card, no rail
│   ├── login/page.tsx        # /login
│   └── verify/page.tsx       # /verify
└── (app)/
    ├── layout.tsx            # App layout: AppShell wraps children
    ├── dashboard/page.tsx    # /dashboard
    ├── compliance/page.tsx   # /compliance
    ...
```

**Key point:** `(auth)` and `(app)` don't appear in the URL. `/login` really is `/login`, not `/auth/login`. But they get different layouts.

**Layout persistence:** when navigating from `/dashboard` to `/compliance`, the `(app)/layout.tsx` (AppShell — top bar + rail) does NOT remount. Only the `page.tsx` swaps. This is core to how the app feels responsive.

---

## 3. Root layout — the correct setup

```tsx
// app/layout.tsx
import type { Metadata } from 'next';
import { inter, ibmPlexMono } from '@/lib/fonts';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

export const metadata: Metadata = {
  title: 'Finndesk',
  description: 'Compliance and equity operations for Indian companies.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'bg-card border border-hairline shadow-toast',
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Critical items:**
- `suppressHydrationWarning` on `<html>` — required because `next-themes` writes to the DOM before React hydration. Without this, you get a mismatch warning on every load.
- `className={${inter.variable} ${ibmPlexMono.variable}}` — this is what makes `--font-inter` and `--font-ibm-plex-mono` available in CSS. Miss this and everything falls back to system fonts silently.
- `disableTransitionOnChange` on ThemeProvider — prevents color transitions when the theme flips (which would cause a bright flash across the entire UI). Important.
- `defaultTheme="light"` + `enableSystem={false}` — we control the default. Don't respect OS system preference for v1 — this keeps the demo predictable.

---

## 4. ThemeProvider — the wrapper

```tsx
// components/theme-provider.tsx
'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps } from 'next-themes';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

Wrap `next-themes` in a client component. Use it in the server-side root layout. This is the standard pattern; don't try to be clever.

---

## 5. The (app) layout — where AppShell lives

```tsx
// app/(app)/layout.tsx
import AppShell from '@/components/app-shell';

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
```

Notice: this file does NOT have `'use client'`. It's a server component that renders a client component (`AppShell`). That's fine and correct. The client boundary is inside `AppShell`.

---

## 6. Zustand store — global state

For state that spans routes (current entity, notifications, filter presets), use Zustand:

```tsx
// store/entity-store.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Entity } from '@/data/entities';

type EntityStore = {
  currentEntityId: string | 'all';
  setCurrentEntityId: (id: string | 'all') => void;
};

export const useEntityStore = create<EntityStore>()(
  persist(
    (set) => ({
      currentEntityId: 'all',
      setCurrentEntityId: (id) => set({ currentEntityId: id }),
    }),
    { name: 'finndesk-entity' }
  )
);
```

**Zustand + Next.js gotcha:** always add `'use client'` at the top of the store file. Persist middleware writes to localStorage, which is client-only.

Import and use like any hook:
```tsx
const currentEntityId = useEntityStore((s) => s.currentEntityId);
```

---

## 7. URL as source of truth for filters

Filter state on tables should live in URL query params, not React state alone. This makes filtered views shareable and preserves state on refresh.

Pattern:
```tsx
'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

export function useFilterState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const entity = searchParams.get('entity') ?? 'all';
  const status = searchParams.get('status') ?? 'all';

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') params.delete(key);
    else params.set(key, value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return { entity, status, updateFilter };
}
```

Use `router.replace` (not `push`) for filter changes — otherwise every filter click adds to browser history.

---

## 8. Fake async — the pattern

For actions like "File filing", "Add shareholder", "Create grant":

```tsx
async function handleFile(id: string) {
  setSubmitting(true);
  await new Promise((r) => setTimeout(r, 450));
  setSubmitting(false);
  toast.success('Filing recorded');
  // update local state or Zustand
}
```

**Range:** 300–600ms. Under 300ms and it feels like it didn't happen. Over 800ms and it feels slow.

Always show a `Loading…` button state during the fake delay. Never leave the button idle-looking while pretending to be async.

---

## 9. Common hydration pitfalls

### Pitfall 1: `Date.now()` / `new Date()` in render
Never render dates computed at render time — server and client will get different values.

**Wrong:**
```tsx
<div>{new Date().toLocaleDateString()}</div>
```

**Right:** use a fixed reference (like `TODAY_ISO` in sample-data.ts) or move to `useEffect`:
```tsx
const [now, setNow] = useState<string>('');
useEffect(() => setNow(new Date().toLocaleDateString()), []);
```

### Pitfall 2: Reading from `localStorage` in render
Same issue — server has no localStorage. Wrap in `useEffect` or use Zustand's `persist` middleware.

### Pitfall 3: Theme flicker on first paint
Even with `suppressHydrationWarning`, if you compute anything from theme in render, you can get a flash. `next-themes` handles this via a blocking script that sets `data-theme` before React hydrates. Trust it. Don't try to render theme-conditional content on the server.

### Pitfall 4: `useSearchParams` without Suspense
In Next.js 16, `useSearchParams` should be wrapped in `<Suspense>` at the route level. Add a Suspense boundary in your page:

```tsx
import { Suspense } from 'react';

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}
```

### Pitfall 5: Client component importing server-only code
If you import a data fetching helper into a `'use client'` component, it'll bundle the whole thing to the client. In this prototype we don't fetch, so this is mostly a non-issue — but stay disciplined.

---

## 10. Metadata

Even for a prototype, set proper metadata per route:

```tsx
// app/(app)/compliance/page.tsx
export const metadata = {
  title: 'Compliance — Finndesk',
};
```

Titles help when you have multiple tabs open during demo.

---

## 11. Configuration files you need

**`next.config.ts`** — minimal:
```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // enable if using cutting-edge React 19 features
  },
};

export default nextConfig;
```

**`components.json`** (shadcn) — will be generated by `shadcn init`. Verify:
- `tailwind.config` points to your setup
- `tailwind.css` is `app/globals.css`
- `tailwind.baseColor` is `neutral` (we override with our tokens anyway)
- `rsc` is `true`
- `cssVariables` is `true`

**`tailwind.config.ts`** — in Tailwind v4 this is largely optional. You can have a minimal one that just includes the content globs:

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
};

export default config;
```

All theming happens in globals.css via `@theme`. This is the Tailwind v4 way.

---

## 12. `cn` utility

shadcn init creates `lib/utils.ts` with:

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Every component uses `cn()` to combine className with variants. This is standard — don't reinvent.

---

## 13. Common Next.js 16 mistakes to avoid

1. **Not using `Link`** — using `<a href>` for internal navigation causes full page reloads. Always `<Link>` from `next/link`.
2. **Layout re-rendering** — putting state that lives in a layout inside `useState` on that layout means it resets on navigation. Use Zustand for persistent state.
3. **Server Actions used to mimic form submits** — this is a prototype. Don't use server actions. Use client-side event handlers with local state updates.
4. **Reading `cookies()` or `headers()`** — server-only APIs. This prototype has no auth logic that needs them.
5. **`revalidatePath` / `revalidateTag`** — these are for caching real data. Not applicable here.
6. **Ignoring the `error.tsx` boundary** — add one per major route group:

```tsx
// app/(app)/error.tsx
'use client';

export default function AppError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="max-w-md mx-auto py-20 text-center">
      <div className="text-[24px] font-medium text-primary mb-2">Something went wrong</div>
      <div className="text-[13px] text-tertiary mb-6">{error.message}</div>
      <button
        onClick={reset}
        className="text-cobalt hover:text-cobalt-hover font-medium text-[13px]"
      >
        Try again
      </button>
    </div>
  );
}
```

7. **No `not-found.tsx`** — add one per route group for graceful 404s.

---

## 14. Verification

Before considering the foundation complete:

- [ ] Root layout has `suppressHydrationWarning` on `<html>`
- [ ] Font variables are on `<html>` className, not `<body>`
- [ ] ThemeProvider is a `'use client'` wrapper around `next-themes`
- [ ] Theme flips without a color flash (verify by toggling several times)
- [ ] Navigating from /dashboard to /compliance does NOT remount top bar or rail
- [ ] Filters on the compliance dashboard survive a page refresh (URL params)
- [ ] Zustand store for current entity persists to localStorage
- [ ] No hydration warnings in the console on any route
- [ ] `error.tsx` and `not-found.tsx` exist for (app) route group
- [ ] `useSearchParams` is wrapped in Suspense wherever used
