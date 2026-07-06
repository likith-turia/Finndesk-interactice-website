/**
 * APP SHELL — top bar + icon rail
 * ================================
 *
 * This lives at app/(app)/layout.tsx in the actual app.
 * It wraps every authenticated screen. The rail and top bar are
 * PERSISTENT — they do not remount when navigating between routes.
 *
 * Structure:
 *   <html>
 *     <body>
 *       <ThemeProvider>          <-- next-themes, at root layout
 *         <AppShell>              <-- this file
 *           {children}            <-- page content
 *         </AppShell>
 *       </ThemeProvider>
 *     </body>
 *   </html>
 */

'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { USERS, CURRENT_USER_ID, ENTITIES } from '@/data/sample-data';

// ═══════════════════════════════════════════════════════════════
// APP SHELL
// ═══════════════════════════════════════════════════════════════

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [currentEntityId, setCurrentEntityId] = React.useState<string | 'all'>('all');

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen">
        <TopBar
          currentEntityId={currentEntityId}
          onEntityChange={setCurrentEntityId}
        />
        <IconRail />
        <main className="pl-14 pt-14 min-h-screen">
          <div className="max-w-[1280px] mx-auto px-8 py-8">{children}</div>
        </main>
      </div>
    </TooltipProvider>
  );
}

// ═══════════════════════════════════════════════════════════════
// TOP BAR — 56px, fixed to top
// ═══════════════════════════════════════════════════════════════

function TopBar({
  currentEntityId,
  onEntityChange,
}: {
  currentEntityId: string | 'all';
  onEntityChange: (id: string | 'all') => void;
}) {
  const activeEntity = ENTITIES.find((e) => e.id === currentEntityId);
  const user = USERS.find((u) => u.id === CURRENT_USER_ID)!;
  const { theme, setTheme } = useTheme();

  return (
    <header className="fixed top-0 inset-x-0 h-14 bg-card border-b border-hairline z-40 flex items-center pl-14 pr-6">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2 mr-6 pl-4">
        <div className="w-6 h-6 rounded-md bg-cobalt flex items-center justify-center">
          <span className="text-white text-[11px] font-semibold font-mono">F</span>
        </div>
        <span className="text-[15px] font-semibold text-primary tracking-[-0.01em]">
          Finndesk
        </span>
      </Link>

      {/* Entity switcher */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 h-8 px-3 rounded-md hover:bg-subtle text-[13px] transition-colors">
            <span className="text-tertiary">Entity</span>
            <span className="text-primary font-medium">
              {activeEntity?.displayName ?? 'All entities'}
            </span>
            <span className="text-quaternary text-[10px]">▾</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.08em] text-tertiary">
            Switch entity
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEntityChange('all')}>
            <span className="flex items-center gap-2 py-0.5">
              <span className="w-6 h-6 rounded bg-subtle flex items-center justify-center text-[10px] font-medium text-tertiary">
                All
              </span>
              All entities
            </span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {ENTITIES.map((e) => (
            <DropdownMenuItem key={e.id} onClick={() => onEntityChange(e.id)}>
              <span className="flex items-center gap-2 py-0.5">
                <span className="w-6 h-6 rounded bg-subtle flex items-center justify-center text-[10px] font-medium text-secondary">
                  {e.logoInitials}
                </span>
                <span className="flex flex-col">
                  <span>{e.displayName}</span>
                  <span className="text-[10px] text-tertiary font-mono">
                    {e.entityType} · {e.addressCity}
                  </span>
                </span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Global search */}
      <div className="flex-1 max-w-[480px] mx-auto">
        <button className="w-full flex items-center gap-2 h-8 px-3 rounded-md bg-subtle hover:bg-subtle-2 text-[13px] text-tertiary transition-colors">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="flex-1 text-left">Search filings, entities, GSTINs…</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-card border border-hairline text-quaternary">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right cluster */}
      <div className="flex items-center gap-1 ml-auto">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </TooltipTrigger>
          <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M5 1.5v3M11 1.5v3M2 6.5h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          </TooltipTrigger>
          <TooltipContent>Calendar</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors relative">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 6a5 5 0 0110 0v3l1 2H2l1-2V6z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-overdue" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Action center · 2 new</TooltipContent>
        </Tooltip>

        <div className="w-px h-6 bg-hairline mx-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-md hover:bg-subtle transition-colors">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium"
                style={{ background: user.avatarColor }}
              >
                {user.avatarInitials}
              </div>
              <span className="text-[13px] text-primary font-medium">{user.shortName}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="flex flex-col gap-0.5 pb-2">
              <span className="text-[13px] text-primary font-medium">{user.name}</span>
              <span className="text-[11px] text-tertiary font-normal">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Team members</DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-overdue">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════
// ICON RAIL — 56px width, fixed to left
// ═══════════════════════════════════════════════════════════════

type Module = {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
};

// Icons — simple 20px line icons. Feel free to replace with lucide-react.
const icons = {
  dashboard: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="3" width="6" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="13" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="9" width="6" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  compliance: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M5 3h7l3 3v11a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M11 3v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 11l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  gstin: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="4" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 8h14M7 4v12" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  capTable: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 3v7l5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  calendar: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="4" width="14" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 2v3M14 2v3M3 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  tasks: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 5h12M4 10h12M4 15h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  notices: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 2l7 7-7 7-7-7 7-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 6.5v4M10 13v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  dsc: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 2l6 3v5c0 4-2.5 6.5-6 8-3.5-1.5-6-4-6-8V5l6-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7.5 10l2 2 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  vault: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="4" y="9" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 9V6a3 3 0 016 0v3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="13" r="1" fill="currentColor" />
    </svg>
  ),
  licenses: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="4" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 8h3M12 11h3M6 13h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

const PRIMARY_MODULES: Module[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: icons.dashboard },
  { id: 'compliance', label: 'Compliance', href: '/compliance', icon: icons.compliance },
  { id: 'gstin', label: 'GSTIN', href: '/gstin', icon: icons.gstin },
  { id: 'cap-table', label: 'Cap Table', href: '/cap-table', icon: icons.capTable },
  { id: 'calendar', label: 'Calendar', href: '/calendar', icon: icons.calendar },
  { id: 'tasks', label: 'Tasks', href: '/tasks', icon: icons.tasks },
];

const SECONDARY_MODULES: Module[] = [
  { id: 'notices', label: 'Notices', href: '/notices', icon: icons.notices },
  { id: 'dsc', label: 'DSC', href: '/dsc', icon: icons.dsc },
  { id: 'vault', label: 'Vault', href: '/vault', icon: icons.vault },
  { id: 'licenses', label: 'Licenses', href: '/licenses', icon: icons.licenses },
];

function IconRail() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-14 bg-card border-r border-hairline z-50 flex flex-col items-center pt-3 pb-4">
      {/* Spacer for logo area at top */}
      <div className="h-11" />

      {PRIMARY_MODULES.map((m) => (
        <RailButton key={m.id} module={m} isActive={pathname.startsWith(m.href)} />
      ))}

      <div className="w-6 h-px bg-hairline my-2" />

      {SECONDARY_MODULES.map((m) => (
        <RailButton key={m.id} module={m} isActive={pathname.startsWith(m.href)} />
      ))}
    </aside>
  );
}

function RailButton({ module, isActive }: { module: Module; isActive: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={module.href}
          className={cn(
            'w-10 h-10 rounded-md flex items-center justify-center mb-0.5 transition-colors',
            isActive
              ? 'bg-cobalt-soft text-cobalt'
              : 'text-tertiary hover:bg-subtle hover:text-secondary'
          )}
        >
          {module.icon}
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{module.label}</TooltipContent>
    </Tooltip>
  );
}
