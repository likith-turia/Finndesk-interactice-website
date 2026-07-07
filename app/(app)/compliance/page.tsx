/**
 * COMPLIANCE DASHBOARD
 * Adapted from finndesk-design-system-7thjuly/reference/06-compliance-dashboard.tsx
 * Route: /compliance
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StatusIcon, type ComplianceStatus } from '@/components/status-icons';
import { ENTITIES } from '@/data/entities';
import { formatDate } from '@/data/entities';
import { FILINGS, getComplianceKPIs, relativeDueTime, type Filing } from '@/data/filings';

// ═══════════════════════════════════════════════════════════════
// PAGE — Compliance Dashboard
// ═══════════════════════════════════════════════════════════════

export default function ComplianceDashboardPage() {
  const [entityFilter, setEntityFilter] = React.useState<string | 'all'>('all');
  const [statusFilter, setStatusFilter] = React.useState<ComplianceStatus | 'all'>('all');
  const [sortBy, setSortBy] = React.useState<'due' | 'entity' | 'type'>('due');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('asc');

  const filings = React.useMemo(() => {
    let list = FILINGS.slice();
    if (entityFilter !== 'all') list = list.filter((f) => f.entityId === entityFilter);
    if (statusFilter !== 'all') list = list.filter((f) => f.status === statusFilter);
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'due') return dir * a.dueDate.localeCompare(b.dueDate);
      if (sortBy === 'entity') return dir * a.entityId.localeCompare(b.entityId);
      return dir * a.type.localeCompare(b.type);
    });
    return list;
  }, [entityFilter, statusFilter, sortBy, sortDir]);

  return (
    <div>
      {/* ─── Page header ─────────────────────────────────────── */}
      <header className="mb-8">
        <div className="eyebrow mb-2">Compliance · All entities</div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
          <div>
            <h1 className="text-[24px] font-medium tracking-[-0.014em] text-primary">
              Compliance dashboard
            </h1>
            <p className="text-[13px] text-tertiary mt-1">
              Filings across your 3 entities. Sorted by due date.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm">
              Export
            </Button>
            <Button size="sm">Add filing</Button>
          </div>
        </div>
      </header>

      {/* ─── KPI row ─────────────────────────────────────────── */}
      <ComplianceKPIRow />

      {/* ─── Filter bar ──────────────────────────────────────── */}
      <FilterBar
        entityFilter={entityFilter}
        onEntityChange={setEntityFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        resultCount={filings.length}
        totalCount={FILINGS.length}
      />

      {/* ─── Filings table ───────────────────────────────────── */}
      <FilingsTable
        filings={filings}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={(col) => {
          if (col === sortBy) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
          else {
            setSortBy(col);
            setSortDir('asc');
          }
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// KPI ROW
// ═══════════════════════════════════════════════════════════════

function ComplianceKPIRow() {
  const kpis = getComplianceKPIs();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3 mb-8">
      <KPICard
        label="Overdue"
        dotColor="overdue"
        value={kpis.overdue}
        delta={{
          direction: 'down',
          text: `${Math.abs(kpis.overdueDelta)} fewer than last week`,
          isGood: true,
        }}
      />
      <KPICard
        label="Due this week"
        dotColor="due-soon"
        value={kpis.dueThisWeek}
        delta={{
          direction: 'up',
          text: `${kpis.dueThisWeekDelta} more than last week`,
          isGood: false,
        }}
      />
      <KPICard
        label="Filed this month"
        dotColor="filed"
        value={kpis.filedThisMonth}
        delta={{ direction: 'neutral', text: '0 rejections, 6 on time', isGood: true }}
      />
    </div>
  );
}

type KPICardProps = {
  label: string;
  dotColor: 'overdue' | 'due-soon' | 'filed';
  value: number;
  delta: {
    direction: 'up' | 'down' | 'neutral';
    text: string;
    isGood: boolean;
  };
};

function KPICard({ label, dotColor, value, delta }: KPICardProps) {
  const dotColorClass = {
    overdue: 'bg-overdue',
    'due-soon': 'bg-due-soon',
    filed: 'bg-filed',
  }[dotColor];

  const arrowChar = delta.direction === 'up' ? '↑' : delta.direction === 'down' ? '↓' : '·';
  const arrowColor = delta.isGood
    ? 'text-filed'
    : delta.direction === 'neutral'
    ? 'text-tertiary'
    : 'text-overdue';

  return (
    <div className="bg-card border border-hairline rounded-lg p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className={cn('h-1.5 w-1.5 rounded-full', dotColorClass)} aria-hidden />
        <span className="eyebrow">{label}</span>
      </div>
      <div className="kpi-number text-[22px] sm:text-[28px] lg:text-[36px] text-primary">{value}</div>
      <div className="text-[12px] text-secondary mt-2 flex items-center gap-1.5">
        <span className={cn('font-mono', arrowColor)}>{arrowChar}</span>
        <span>{delta.text}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FILTER BAR
// ═══════════════════════════════════════════════════════════════

type FilterBarProps = {
  entityFilter: string | 'all';
  onEntityChange: (v: string | 'all') => void;
  statusFilter: ComplianceStatus | 'all';
  onStatusChange: (v: ComplianceStatus | 'all') => void;
  resultCount: number;
  totalCount: number;
};

function FilterBar({
  entityFilter,
  onEntityChange,
  statusFilter,
  onStatusChange,
  resultCount,
  totalCount,
}: FilterBarProps) {
  const activeEntity = ENTITIES.find((e) => e.id === entityFilter);
  const activeStatusLabel = statusFilter === 'all' ? null : formatStatusLabel(statusFilter);
  const hasActiveFilters = entityFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-4">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {/* Entity filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className="h-8 gap-2">
              <span className="text-tertiary">Entity</span>
              <span className="text-primary font-medium">
                {activeEntity?.displayName ?? 'All'}
              </span>
              <span className="text-quaternary">▾</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={() => onEntityChange('all')}>All entities</DropdownMenuItem>
            <DropdownMenuSeparator />
            {ENTITIES.map((e) => (
              <DropdownMenuItem key={e.id} onClick={() => onEntityChange(e.id)}>
                <span className="flex items-center gap-2">
                  <span className="text-[10px] font-medium text-tertiary font-mono">
                    {e.gstins[0].stateCode}
                  </span>
                  {e.displayName}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className="h-8 gap-2">
              <span className="text-tertiary">Status</span>
              <span className="text-primary font-medium">{activeStatusLabel ?? 'All'}</span>
              <span className="text-quaternary">▾</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onStatusChange('all')}>All statuses</DropdownMenuItem>
            <DropdownMenuSeparator />
            {(['overdue', 'due-soon', 'upcoming', 'filed'] as ComplianceStatus[]).map((s) => (
              <DropdownMenuItem key={s} onClick={() => onStatusChange(s)}>
                <span className="flex items-center gap-2">
                  <StatusIcon status={s} size={14} />
                  {formatStatusLabel(s)}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {hasActiveFilters && (
          <button
            onClick={() => {
              onEntityChange('all');
              onStatusChange('all');
            }}
            className="text-[12px] text-cobalt hover:text-cobalt-hover font-medium ml-1"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="text-[12px] text-tertiary font-mono">
        {resultCount} of {totalCount}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FILINGS TABLE
// ═══════════════════════════════════════════════════════════════

type SortableColumn = 'due' | 'entity' | 'type';

function FilingsTable({
  filings,
  sortBy,
  sortDir,
  onSort,
}: {
  filings: Filing[];
  sortBy: SortableColumn;
  sortDir: 'asc' | 'desc';
  onSort: (col: SortableColumn) => void;
}) {
  if (filings.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      {/* Desktop/tablet: grid table, hidden below 640px */}
      <div className="hidden sm:block bg-card border border-hairline rounded-lg overflow-hidden">
        {/* Table header */}
        <div
          className="grid items-center bg-subtle border-b border-hairline px-5 py-3 gap-6"
          style={{ gridTemplateColumns: '28px minmax(0, 1.6fr) minmax(140px, 0.8fr) 190px 180px' }}
        >
          <div />
          <SortableHeader
            label="Filing"
            active={sortBy === 'type'}
            dir={sortDir}
            onClick={() => onSort('type')}
          />
          <SortableHeader
            label="Entity"
            active={sortBy === 'entity'}
            dir={sortDir}
            onClick={() => onSort('entity')}
          />
          <div className="table-header">GSTIN</div>
          <SortableHeader
            label="Due"
            active={sortBy === 'due'}
            dir={sortDir}
            onClick={() => onSort('due')}
            align="right"
          />
        </div>

        {/* Rows */}
        {filings.map((filing, index) => (
          <FilingRow key={filing.id} filing={filing} isLast={index === filings.length - 1} />
        ))}
      </div>

      {/* Mobile: card list, hidden 640px and up */}
      <div className="flex sm:hidden flex-col gap-2.5">
        {filings.map((filing) => (
          <FilingMobileCard key={filing.id} filing={filing} />
        ))}
      </div>
    </>
  );
}

function FilingMobileCard({ filing }: { filing: Filing }) {
  const entity = ENTITIES.find((e) => e.id === filing.entityId)!;
  const relative = relativeDueTime(filing.dueDate, filing.status);
  const relativeColorClass = {
    overdue: 'text-overdue font-medium',
    'due-soon': 'text-due-soon font-medium',
    upcoming: 'text-tertiary',
    filed: 'text-filed',
  }[filing.status];

  return (
    <div className="bg-card border border-hairline rounded-lg p-3.5">
      <div className="flex items-center gap-2.5 mb-3">
        <StatusIcon status={filing.status} size={16} />
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-primary truncate">
            <span className="font-mono">{filing.type}</span>
            <span className="text-quaternary mx-1.5">·</span>
            <span className="font-mono text-secondary">{filing.period}</span>
          </div>
          <div className="text-[11.5px] text-tertiary truncate">{entity.displayName}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-hairline">
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.05em] text-tertiary mb-0.5">GSTIN</div>
          <div className="font-mono text-[12px] text-primary truncate">{filing.gstin ?? '—'}</div>
        </div>
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.05em] text-tertiary mb-0.5">Due</div>
          <div className="font-mono text-[12px] text-primary">
            {filing.status === 'filed' && filing.filedDate ? formatDate(filing.filedDate) : formatDate(filing.dueDate)}
          </div>
          <div className={cn('text-[11px] mt-0.5', relativeColorClass)}>{relative}</div>
        </div>
      </div>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  dir,
  onClick,
  align = 'left',
}: {
  label: string;
  active: boolean;
  dir: 'asc' | 'desc';
  onClick: () => void;
  align?: 'left' | 'right';
}) {
  return (
    <button
      onClick={onClick}
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn(
        'table-header flex items-center gap-1.5 hover:text-secondary transition-colors',
        align === 'right' && 'justify-end'
      )}
    >
      {label}
      <span className={cn('text-[10px]', active ? 'text-secondary' : 'text-quaternary')}>
        {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
      </span>
    </button>
  );
}

function FilingRow({ filing, isLast }: { filing: Filing; isLast: boolean }) {
  const entity = ENTITIES.find((e) => e.id === filing.entityId)!;
  const gstin = filing.gstin;
  const primaryGstin = entity.gstins.find((g) => g.gstin === gstin) ?? entity.gstins[0];
  const relative = relativeDueTime(filing.dueDate, filing.status);
  const relativeColorClass = {
    overdue: 'text-overdue font-medium',
    'due-soon': 'text-due-soon font-medium',
    upcoming: 'text-tertiary',
    filed: 'text-filed',
  }[filing.status];

  return (
    <div
      className={cn(
        'grid items-center px-5 py-3 gap-6 hover:bg-subtle transition-colors cursor-pointer',
        !isLast && 'border-b border-hairline'
      )}
      style={{ gridTemplateColumns: '28px minmax(0, 1.6fr) minmax(140px, 0.8fr) 190px 180px' }}
    >
      {/* Status icon */}
      <div className="flex items-center">
        <StatusIcon status={filing.status} size={16} />
      </div>

      {/* Primary cell — form + period + description */}
      <div className="min-w-0">
        <div className="text-[13.5px] font-medium text-primary tracking-[-0.005em] truncate">
          <span className="font-mono">{filing.type}</span>
          <span className="text-quaternary mx-1.5">·</span>
          <span className="font-mono text-secondary">{filing.period}</span>
        </div>
        <div className="text-[12px] text-tertiary truncate mt-0.5">{filing.description}</div>
      </div>

      {/* Entity cell */}
      <div className="min-w-0">
        <div className="text-[12.5px] text-secondary truncate">{entity.displayName}</div>
        <div className="text-[11px] text-tertiary font-mono mt-0.5">
          {primaryGstin.state} · {primaryGstin.stateCode}
        </div>
      </div>

      {/* GSTIN cell */}
      <div className="text-[12px] text-secondary font-mono truncate">
        {gstin ?? <span className="text-quaternary">—</span>}
      </div>

      {/* Due cell */}
      <div className="text-right">
        <div className="text-[12.5px] text-primary font-mono">
          {filing.status === 'filed' && filing.filedDate
            ? formatDate(filing.filedDate)
            : formatDate(filing.dueDate)}
        </div>
        <div className={cn('text-[11px] mt-0.5', relativeColorClass)}>{relative}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════════════════════

function EmptyState() {
  return (
    <div className="bg-card border border-hairline rounded-lg py-20 text-center">
      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-subtle mb-4">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="8" stroke="var(--color-tertiary)" strokeWidth="1.5" />
          <path
            d="M7 10l2 2 4-4"
            stroke="var(--color-tertiary)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="text-[15px] text-secondary font-medium">No filings match your filters.</div>
      <div className="text-[13px] text-tertiary mt-1">Clear filters to see all filings.</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

function formatStatusLabel(status: ComplianceStatus): string {
  switch (status) {
    case 'overdue':
      return 'Overdue';
    case 'due-soon':
      return 'Due soon';
    case 'upcoming':
      return 'Upcoming';
    case 'filed':
      return 'Filed';
    case 'notice':
      return 'Notice';
    case 'draft':
      return 'Draft';
    case 'in-progress':
      return 'In progress';
  }
}
