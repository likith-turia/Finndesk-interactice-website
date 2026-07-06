# Handoff to Claude Code — Finndesk Frontend Prototype

**This document tells you (Turia) exactly how to give this skill package to Claude Code.** Follow the steps in order. Do not skip.

---

## What Claude Code is being asked to do

Build the complete frontend prototype for Finndesk — a compliance and equity management SaaS for Indian companies. Roughly 20 screens. Fully functional UI with dummy data. No backend, no database.

Tech stack:
- **Next.js 16** (App Router)
- **React 19**
- **Tailwind v4** (CSS-first `@theme` config)
- **shadcn/ui** for all interactive primitives (paid license — use heavily)
- **next-themes** for light/dark toggle
- **Zustand** for global state (auth, entity switcher, notifications)
- **@dnd-kit** for kanban drag-and-drop
- **Recharts** for charts (ownership pie, vesting timeline)
- **Sonner** for toasts

---

## Step 1 — Set up the project

Run these commands in the Claude Code terminal (or ask Claude Code to run them):

```bash
# Create the Next.js 16 app
npx create-next-app@latest finndesk --typescript --tailwind --app --src-dir=false --import-alias="@/*"
cd finndesk

# Install dependencies
npm install next-themes zustand recharts sonner @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# Initialize shadcn/ui (v4-compatible)
npx shadcn@latest init

# Install all shadcn primitives we need
npx shadcn@latest add button input select dropdown-menu dialog sheet tooltip popover tabs card badge table checkbox switch label textarea toast avatar separator command scroll-area alert-dialog progress skeleton form calendar
```

---

## Step 2 — Install the skill

Skills in Claude Code live in `.claude/skills/` at the root of the project (or in `~/.claude/skills/` globally).

```bash
# From inside your finndesk project directory:
mkdir -p .claude/skills
# Then unzip or copy the finndesk-design-system folder into .claude/skills/
```

Your project structure should look like:
```
finndesk/
├── .claude/
│   └── skills/
│       └── finndesk-design-system/
│           ├── SKILL.md
│           ├── HANDOFF_TO_CLAUDE_CODE.md   (this file)
│           ├── QUALITY_CHECKLIST.md
│           └── reference/
│               ├── 01-tokens.css
│               ├── 02-globals.css
│               ├── 03-fonts.ts
│               ├── 04-status-icons.tsx
│               ├── 05-sample-data.ts
│               ├── 06-compliance-dashboard.tsx
│               ├── 07-app-shell.tsx
│               └── 13-screens-inventory.md
├── app/
├── components/
└── package.json
```

---

## Step 3 — Copy the foundation files

These files aren't reference — they need to actually go into the app. Copy them:

| From skill | To app | Modify? |
|---|---|---|
| `reference/01-tokens.css` | `app/tokens.css` | No |
| `reference/02-globals.css` | `app/globals.css` (replace existing) | Ensure `@import './tokens.css'` path is correct |
| `reference/03-fonts.ts` | `lib/fonts.ts` | No — just place |
| `reference/04-status-icons.tsx` | `components/status-icons.tsx` | No |
| `reference/05-sample-data.ts` | Split into `data/entities.ts`, `data/filings.ts`, `data/users.ts`, `data/cap-table.ts`, `data/esop.ts`, `data/notices.ts`, `data/tasks.ts`, `data/dsc.ts`, `data/licenses.ts` | Yes — split by domain |
| `reference/07-app-shell.tsx` | `app/(app)/layout.tsx` | Yes — wrap children in AppShell component |

The other reference files (`06-compliance-dashboard.tsx`, `13-screens-inventory.md`, `QUALITY_CHECKLIST.md`) stay in the skill folder as reference material. Claude Code will read them when needed.

---

## Step 4 — The prompt to paste into Claude Code

Open Claude Code in your project and paste this as your first message:

```
Load and follow the finndesk-design-system skill for this entire session. It's at .claude/skills/finndesk-design-system/SKILL.md.

We're building the Finndesk frontend prototype. The skill contains everything: design tokens, color system, typography, component patterns, sample data structure, and a screen inventory. The reference folder contains a canonical dashboard implementation (06-compliance-dashboard.tsx) and an app shell (07-app-shell.tsx) — use these as visual and structural references for every other screen.

Rules for this build:
1. Frontend only. No backend, no database, no real API calls. All data lives in TypeScript files under data/. State is React useState or Zustand.
2. Both light and dark themes must work on every screen. Test both before saying anything is done.
3. Use shadcn/ui primitives for every interactive element. Style them with the tokens in the skill — do not invent new components when shadcn has one.
4. Every screen must pass QUALITY_CHECKLIST.md before delivery. Include the sign-off statement from that file at the end of each screen you complete.

Build order:
- Phase 1: Foundation (root layout, AppShell, tokens, fonts) → Compliance Dashboard → All Filings → Filing Detail Drawer → Notices → Calendar
- Phase 2: Cap Table module (overview, shareholders, transfers, ESOP plans, grants, grant detail, ledger)
- Phase 3: Ops (GSTIN, DSC, Vault, Licenses, Tasks)
- Phase 4: Cross-cutting (Global search, Settings, Auth flows)

Start with Phase 1.1 — set up the root layout with next-themes, load the fonts, wire up globals.css. Then build the AppShell using reference/07-app-shell.tsx as the template. When that's done, show me a screenshot of the compliance dashboard (Phase 1.2) in both light and dark themes.

If anything in the skill is ambiguous, ask before inventing.
```

---

## Step 5 — How to work with Claude Code from here

**Iteration pattern:**
1. Ask Claude Code to build one screen at a time. Don't ask for "all 20 screens."
2. After each screen, ask for a screenshot or dev server preview. Verify visually.
3. Toggle between light and dark themes. Both must look correct.
4. Run through QUALITY_CHECKLIST.md items yourself (or ask Claude Code to self-audit).

**When Claude Code drifts:**
Common drift patterns and how to correct them:
- **"Cards feel too rounded"** → Claude Code used `rounded-xl`. Ask them to check §7 of SKILL.md and use `rounded-lg`.
- **"Numbers look wrong / not aligned"** → forgot `font-mono` on numeric spans. Point to §5 of SKILL.md.
- **"The canvas is bright white"** → Claude Code used `bg-white`. Point to non-negotiable rule #4 in SKILL.md.
- **"Dark mode looks broken"** → hardcoded a hex color somewhere. Grep the file for `#` and fix.
- **"Screen looks generic"** → typography setup didn't complete. Verify `--font-inter` and `--font-ibm-plex-mono` are set on `<html>` element.

**When to reset:**
If Claude Code has drifted significantly (>3 corrections in a row on the same file), delete the file and rebuild. Do not accumulate debt.

---

## Step 6 — Verification before showing the team

Before you show any of this to your dev team or founding customers, run through this list:

- [ ] Every screen renders on hard refresh with no console errors
- [ ] Every screen looks correct in both themes
- [ ] Global search opens via ⌘K and lists results across sections
- [ ] Filing detail drawer opens and closes cleanly
- [ ] Sort/filter on the compliance dashboard updates the table without flicker
- [ ] Vesting chart on a grant detail page renders correctly
- [ ] Kanban board on tasks page supports drag-and-drop
- [ ] Adding a filing / shareholder / grant shows a toast and updates the list
- [ ] Theme toggle persists across page navigation (next-themes handles this)
- [ ] The app shell (top bar + rail) doesn't remount when navigating (uses App Router layouts correctly)

---

## What the dev team gets when this is done

- A pixel-accurate, fully-navigable frontend prototype in Next.js 16 / React 19 / Tailwind v4 / shadcn/ui
- All 20 screens with realistic Indian dummy data
- Both themes working
- The design system SKILL.md as their reference for future work
- A working codebase they can wire to a real backend when it's built

---

## FAQ

**Q: What if Claude Code asks about backend or database?**
A: Remind it: frontend-only prototype. No Postgres, no Prisma, no API routes. Everything in `data/*.ts`.

**Q: What if Claude Code wants to add a new color or component?**
A: Reject. Point to SKILL.md §4 (colors) or §9 (components). If it's genuinely needed, propose to me first before adding.

**Q: What if a screen isn't in the inventory?**
A: Do not build it without asking me. Follow SKILL.md §18.

**Q: How do I get updated skill files?**
A: Update the files in `.claude/skills/finndesk-design-system/` and start a new Claude Code session — it will reload the skill.

**Q: The frontend prototype works. What's next?**
A: Hand it to your dev team along with this skill folder. They'll wire it to the real backend using the Prisma schema and API endpoints from `finndesk_build_plan.md`. The skill continues to be the design reference for any UI work they do after.

---

That's it. Follow the steps, use the prompt in Step 4, and Claude Code will build you the app. If it goes wrong, come back to this file and check the drift patterns above.
