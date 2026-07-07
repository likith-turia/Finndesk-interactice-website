/**
 * APP SHELL — top bar + icon rail
 * ================================
 * Adapted from finndesk-design-system-7thjuly/reference/07-app-shell.tsx.
 * Persistent across every route in the (app) route group — does not
 * remount when navigating between pages.
 */

'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { USERS, CURRENT_USER_ID } from '@/data/users';
import { ENTITIES } from '@/data/entities';

// ═══════════════════════════════════════════════════════════════
// APP SHELL
// ═══════════════════════════════════════════════════════════════

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [currentEntityId, setCurrentEntityId] = React.useState<string | 'all'>('all');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen">
        <TopBar
          currentEntityId={currentEntityId}
          onEntityChange={setCurrentEntityId}
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenMobileSearch={() => setMobileSearchOpen(true)}
        />
        <IconRail />
        <MobileNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <MobileSearchOverlay open={mobileSearchOpen} onClose={() => setMobileSearchOpen(false)} />
        <main className="pt-14 lg:pl-14 min-h-screen">
          <div className="w-[min(94vw,1600px)] mx-auto px-4 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-8">{children}</div>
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
  onOpenDrawer,
  onOpenMobileSearch,
}: {
  currentEntityId: string | 'all';
  onEntityChange: (id: string | 'all') => void;
  onOpenDrawer: () => void;
  onOpenMobileSearch: () => void;
}) {
  const activeEntity = ENTITIES.find((e) => e.id === currentEntityId);
  const user = USERS.find((u) => u.id === CURRENT_USER_ID)!;
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <header className="fixed top-0 inset-x-0 h-14 bg-card border-b border-hairline z-40 flex items-center pl-3 pr-3 sm:pr-4 lg:pl-14 lg:pr-6">
      {/* Hamburger — hidden at ≥1024px, the icon rail takes over */}
      <button
        onClick={onOpenDrawer}
        className="lg:hidden w-8 h-8 mr-1.5 rounded-md flex items-center justify-center text-secondary hover:bg-subtle transition-colors"
        aria-label="Open navigation"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Logo */}
      <Link href="/compliance" className="flex items-center gap-2 mr-3 sm:mr-6 lg:pl-4">
        <div className="w-6 h-6 rounded-md bg-cobalt flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[11px] font-semibold font-mono">F</span>
        </div>
        <span className="hidden sm:inline text-[15px] font-semibold text-primary tracking-[-0.01em]">Finndesk</span>
      </Link>

      {/* Entity switcher */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 h-8 px-2 sm:px-3 rounded-md hover:bg-subtle text-[13px] transition-colors">
            <span className="hidden sm:inline text-tertiary">Entity</span>
            <span className="text-primary font-medium truncate max-w-[90px] sm:max-w-none">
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

      {/* Global search — full bar from 640px up, icon-only below */}
      <div className="hidden sm:block flex-1 max-w-[480px] mx-auto">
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
      <button
        onClick={onOpenMobileSearch}
        className="sm:hidden h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors ml-auto"
        aria-label="Search"
      >
        <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>

      {/* Right cluster */}
      <div className="flex items-center gap-0.5 sm:gap-1 ml-auto sm:ml-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors"
              aria-label="Toggle theme"
            >
              {mounted && theme === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.4" />
                  <path
                    d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.4 3.6l-1.4 1.4M5 9.6l-1.4 1.4M12.4 12.4l-1.4-1.4M5 6.4L3.6 5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M13.5 9.8A5.8 5.8 0 116.2 2.5a4.6 4.6 0 007.3 7.3z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>

        {/* Calendar quick-glance — hidden on mobile, the Calendar module lives in the drawer nav instead */}
        <div className="hidden sm:block">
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
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="h-8 w-8 rounded-md hover:bg-subtle text-tertiary hover:text-secondary flex items-center justify-center transition-colors relative">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 6a5 5 0 0110 0v3l1 2H2l1-2V6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-overdue" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Action center · 2 new</TooltipContent>
        </Tooltip>

        <div className="hidden sm:block w-px h-6 bg-hairline mx-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 h-8 pl-1.5 pr-1.5 sm:pr-2.5 rounded-md hover:bg-subtle transition-colors">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium flex-shrink-0"
                style={{ background: user.avatarColor }}
              >
                {user.avatarInitials}
              </div>
              <span className="hidden lg:inline text-[13px] text-primary font-medium">{user.shortName}</span>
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
            <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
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

const icons = {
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
  { id: 'compliance', label: 'Compliance', href: '/compliance', icon: icons.compliance },
  { id: 'gstin', label: 'GSTIN', href: '/gstin', icon: icons.gstin },
  { id: 'cap-table', label: 'Cap Table', href: '/cap-table/shareholders', icon: icons.capTable },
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
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-14 bg-card border-r border-hairline z-50 flex-col items-center pt-3 pb-4">
      <div className="h-11" />

      {PRIMARY_MODULES.map((m) => (
        <RailButton key={m.id} module={m} isActive={pathname.startsWith(m.href.split('/').slice(0, 2).join('/'))} />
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
            isActive ? 'bg-cobalt-soft text-cobalt' : 'text-tertiary hover:bg-subtle hover:text-secondary'
          )}
        >
          {module.icon}
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{module.label}</TooltipContent>
    </Tooltip>
  );
}

// ═══════════════════════════════════════════════════════════════
// MOBILE NAV DRAWER — replaces the icon rail below 1024px
// (reference/16-responsive-patterns.md, Pattern 1)
// ═══════════════════════════════════════════════════════════════

function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  React.useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <div
        className={cn(
          'lg:hidden fixed inset-0 bg-black/35 z-[70] transition-opacity duration-200',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden
      />
      <nav
        className={cn(
          'lg:hidden fixed top-0 left-0 bottom-0 w-60 bg-card border-r border-hairline-strong shadow-dialog z-[80]',
          'flex flex-col p-2.5 transition-transform duration-[280ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Main navigation"
      >
        <div className="flex items-center gap-2 h-11 px-3 mb-1">
          <div className="w-6 h-6 rounded-md bg-cobalt flex items-center justify-center flex-shrink-0">
            <span className="text-white text-[11px] font-semibold font-mono">F</span>
          </div>
          <span className="text-[15px] font-semibold text-primary tracking-[-0.01em]">Finndesk</span>
        </div>

        {PRIMARY_MODULES.map((m) => (
          <DrawerLink key={m.id} module={m} active={pathname.startsWith(m.href.split('/').slice(0, 2).join('/'))} onClose={onClose} />
        ))}

        <div className="h-px bg-hairline mx-3 my-2" />

        {SECONDARY_MODULES.map((m) => (
          <DrawerLink key={m.id} module={m} active={pathname.startsWith(m.href)} onClose={onClose} />
        ))}
      </nav>
    </>
  );
}

function DrawerLink({ module, active, onClose }: { module: Module; active: boolean; onClose: () => void }) {
  return (
    <Link
      href={module.href}
      onClick={onClose}
      className={cn(
        'flex items-center gap-3 h-11 px-3 rounded-md text-[14px] font-medium transition-colors',
        active ? 'bg-cobalt-soft text-cobalt' : 'text-secondary hover:bg-subtle'
      )}
    >
      <span className="w-5 h-5 flex items-center justify-center flex-shrink-0 [&_svg]:w-[18px] [&_svg]:h-[18px]">
        {module.icon}
      </span>
      {module.label}
    </Link>
  );
}

// ═══════════════════════════════════════════════════════════════
// MOBILE SEARCH OVERLAY — full-screen below 640px
// (reference/16-responsive-patterns.md, Pattern 4)
// ═══════════════════════════════════════════════════════════════

function MobileSearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="sm:hidden fixed inset-0 bg-canvas z-[90] flex flex-col">
      <div className="h-14 flex items-center gap-3 px-4 border-b border-hairline">
        <svg width="16" height="16" viewBox="0 0 14 14" fill="none" className="text-tertiary flex-shrink-0">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          autoFocus
          className="flex-1 h-10 text-[15px] bg-transparent outline-none text-primary placeholder:text-quaternary"
          placeholder="Search filings, entities, GSTINs…"
        />
        <button onClick={onClose} className="text-cobalt text-[13px] font-medium">
          Cancel
        </button>
      </div>
      <div className="flex-1 overflow-y-auto" />
    </div>
  );
}
