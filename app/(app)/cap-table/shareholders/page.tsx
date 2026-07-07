/**
 * CAP TABLE — SHAREHOLDERS
 * Adapted from finndesk-design-system-7thjuly/reference/11-cap-table-shareholders.tsx
 * Route: /cap-table/shareholders
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DataTable, EmptyState, type Column } from '@/components/data-table';
import { KPICard } from '@/components/kpi-card';
import { formatDate, formatINR } from '@/data/entities';
import {
  SHAREHOLDERS,
  SHARE_CLASSES,
  computeCapTable,
  type Shareholder,
} from '@/data/cap-table';

// ═══════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════

type ShareholderRow = Shareholder & {
  totalShares: number;
  ownershipPct: number;
};

export default function ShareholdersPage() {
  const [typeFilter, setTypeFilter] = React.useState<string>('all');
  const [sortBy, setSortBy] = React.useState<string>('ownership');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('desc');

  const rows: ShareholderRow[] = React.useMemo(() => {
    let list = computeCapTable();
    if (typeFilter !== 'all') list = list.filter((s) => s.type === typeFilter);
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'ownership') return dir * (a.ownershipPct - b.ownershipPct);
      if (sortBy === 'name') return dir * a.name.localeCompare(b.name);
      if (sortBy === 'entry') return dir * a.entryDate.localeCompare(b.entryDate);
      return 0;
    });
    return list;
  }, [typeFilter, sortBy, sortDir]);

  const totalShares = SHAREHOLDERS.reduce(
    (sum, sh) => sum + sh.shares.reduce((s, share) => s + share.quantity, 0),
    0
  );
  const totalInvestment = SHAREHOLDERS.reduce((sum, sh) => sum + (sh.investmentAmount ?? 0), 0);
  const optionsPool = SHAREHOLDERS.find((s) => s.type === 'ESOP Pool')?.shares[0].quantity ?? 0;
  const optionsPoolPct = (optionsPool / totalShares) * 100;

  return (
    <div>
      {/* ─── Page header ─────────────────────────────────────── */}
      <header className="mb-8">
        <div className="eyebrow mb-2">Cap Table · Ashira Foods Private Limited</div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
          <div>
            <h1 className="text-[24px] font-medium tracking-[-0.014em] text-primary">
              Shareholders
            </h1>
            <p className="text-[13px] text-tertiary mt-1">
              7 shareholders across 2 share classes. Fully diluted view.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm">
              Export cap table
            </Button>
            <Button size="sm">Add shareholder</Button>
          </div>
        </div>
      </header>

      {/* ─── KPI row (4 cards) ──────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-3 mb-8">
        <KPICard label="Total shareholders" value={SHAREHOLDERS.length} />
        <KPICard label="Total shares" value={totalShares.toLocaleString('en-IN')} />
        <KPICard label="Options pool" value={`${optionsPoolPct.toFixed(1)}%`} />
        <KPICard label="Capital raised" value={formatINR(totalInvestment, { compact: true })} />
      </div>

      {/* ─── Ownership by class visualization ───────────────── */}
      <OwnershipByClass rows={rows} totalShares={totalShares} />

      {/* ─── Filter bar ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          <FilterChip active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
            All types
          </FilterChip>
          {(['Founder', 'Investor', 'Employee', 'Advisor', 'ESOP Pool'] as const).map((t) => (
            <FilterChip key={t} active={typeFilter === t} onClick={() => setTypeFilter(t)}>
              {t}
            </FilterChip>
          ))}
        </div>
        <div className="text-[12px] text-tertiary font-mono">
          {rows.length} of {SHAREHOLDERS.length}
        </div>
      </div>

      {/* ─── Shareholders table ─────────────────────────────── */}
      <ShareholdersTable
        rows={rows}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={(col) => {
          if (col === sortBy) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
          else {
            setSortBy(col);
            setSortDir(col === 'ownership' ? 'desc' : 'asc');
          }
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// OWNERSHIP BY CLASS BAR
// ═══════════════════════════════════════════════════════════════

function OwnershipByClass({
  rows,
  totalShares,
}: {
  rows: ShareholderRow[];
  totalShares: number;
}) {
  const byClass = SHARE_CLASSES.map((sc) => {
    const shares = rows.reduce(
      (sum, r) => sum + (r.shares.find((s) => s.classId === sc.id)?.quantity ?? 0),
      0
    );
    return { class: sc, shares, pct: (shares / totalShares) * 100 };
  }).filter((c) => c.shares > 0);

  return (
    <div className="bg-card border border-hairline rounded-lg p-5 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="text-[13px] font-medium text-primary">Ownership by share class</div>
        <div className="text-[12px] text-tertiary font-mono">
          {totalShares.toLocaleString('en-IN')} shares
        </div>
      </div>

      {/* Stacked horizontal bar */}
      <div className="flex w-full h-2 rounded overflow-hidden mb-4">
        {byClass.map((c) => (
          <div
            key={c.class.id}
            style={{ width: `${c.pct}%`, background: c.class.color }}
            className="h-full"
            role="presentation"
          />
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {byClass.map((c) => (
          <div key={c.class.id} className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c.class.color }} aria-hidden />
            <div className="flex-1">
              <div className="text-[13px] text-primary">{c.class.name}</div>
              <div className="text-[11px] text-tertiary font-mono">
                {c.shares.toLocaleString('en-IN')} shares · {c.pct.toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SHAREHOLDERS TABLE
// ═══════════════════════════════════════════════════════════════

function ShareholdersTable({
  rows,
  sortBy,
  sortDir,
  onSort,
}: {
  rows: ShareholderRow[];
  sortBy: string;
  sortDir: 'asc' | 'desc';
  onSort: (col: string) => void;
}) {
  const columns: Array<Column<ShareholderRow>> = [
    {
      id: 'type',
      header: '',
      width: '28px',
      cell: (row) => <TypeIcon type={row.type} />,
    },
    {
      id: 'name',
      header: 'Shareholder',
      width: 'minmax(0, 1.6fr)',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="text-[13.5px] font-medium text-primary tracking-[-0.005em] truncate">
            {row.name}
          </div>
          <div className="text-[12px] text-tertiary truncate mt-0.5">
            {row.type}
            {row.contactEmail && (
              <>
                <span className="text-quaternary mx-1.5">·</span>
                <span className="font-mono">{row.contactEmail}</span>
              </>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'class',
      header: 'Share class',
      width: 'minmax(140px, 0.8fr)',
      cell: (row) => {
        const cls = SHARE_CLASSES.find((c) => c.id === row.shares[0].classId);
        return (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-sm" style={{ background: cls?.color }} aria-hidden />
            <span className="text-[12.5px] text-secondary truncate">{cls?.name}</span>
          </div>
        );
      },
    },
    {
      id: 'shares',
      header: 'Shares',
      width: '140px',
      align: 'right',
      cell: (row) => (
        <div className="text-[12.5px] text-primary font-mono">
          {row.totalShares.toLocaleString('en-IN')}
        </div>
      ),
    },
    {
      id: 'ownership',
      header: 'Ownership',
      width: '110px',
      align: 'right',
      sortable: true,
      cell: (row) => (
        <div className="text-[13px] text-primary font-mono font-medium">
          {row.ownershipPct.toFixed(2)}%
        </div>
      ),
    },
    {
      id: 'entry',
      header: 'Entry',
      width: '110px',
      align: 'right',
      sortable: true,
      cell: (row) => (
        <div className="text-[12px] text-secondary font-mono">{formatDate(row.entryDate)}</div>
      ),
    },
  ];

  return (
    <DataTable
      data={rows}
      columns={columns}
      rowKey={(r) => r.id}
      sortBy={sortBy}
      sortDir={sortDir}
      onSort={onSort}
      onRowClick={() => {}}
      renderMobileCard={(row) => <ShareholderMobileCard row={row} />}
      emptyState={
        <EmptyState
          title="No shareholders match"
          description="Clear the filter to see all shareholders."
        />
      }
    />
  );
}

// ═══════════════════════════════════════════════════════════════
// SHAREHOLDER MOBILE CARD (reference/16-responsive-patterns.md, Pattern 2)
// ═══════════════════════════════════════════════════════════════

function ShareholderMobileCard({ row }: { row: ShareholderRow }) {
  const cls = SHARE_CLASSES.find((c) => c.id === row.shares[0].classId);
  return (
    <div className="bg-card border border-hairline rounded-lg p-3.5">
      <div className="flex items-center gap-2.5 mb-3">
        <TypeIcon type={row.type} />
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-primary truncate">{row.name}</div>
          <div className="text-[11.5px] text-tertiary truncate">{row.type}</div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-[11.5px] text-secondary mb-3">
        <span className="w-1.5 h-1.5 rounded-sm flex-shrink-0" style={{ background: cls?.color }} />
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
      <div className="text-[9.5px] uppercase tracking-[0.05em] text-tertiary mb-0.5">{label}</div>
      <div className={cn('font-mono text-[12px] text-primary', bold && 'font-semibold')}>{value}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TYPE ICON — small marker for shareholder type
// ═══════════════════════════════════════════════════════════════

function TypeIcon({ type }: { type: Shareholder['type'] }) {
  const iconMap: Record<Shareholder['type'], React.ReactNode> = {
    Founder: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M8 1.5l1.8 4 4.2.4-3.2 3 1 4.3L8 11.5 4.2 13.2l1-4.3-3.2-3 4.2-.4L8 1.5z"
          fill="var(--color-cobalt)"
        />
      </svg>
    ),
    Investor: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="4" width="12" height="10" rx="1" stroke="var(--color-text-secondary)" strokeWidth="1.4" />
        <path d="M6 4V2h4v2M5 7h6M5 10h6" stroke="var(--color-text-secondary)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
    Employee: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="6" r="2.5" stroke="var(--color-text-tertiary)" strokeWidth="1.4" />
        <path
          d="M3.5 13.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"
          stroke="var(--color-text-tertiary)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
    Advisor: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M8 2a4 4 0 014 4c0 1.8-1 3-2 4v1H6v-1c-1-1-2-2.2-2-4a4 4 0 014-4z"
          stroke="var(--color-text-tertiary)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M6 13h4M7 15h2" stroke="var(--color-text-tertiary)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
    'ESOP Pool': (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="5.5" cy="7" r="2" stroke="var(--color-notice)" strokeWidth="1.4" />
        <circle cx="10.5" cy="7" r="2" stroke="var(--color-notice)" strokeWidth="1.4" />
        <path
          d="M2 13c0-2 1.5-3 3.5-3s3.5 1 3.5 3M7 13c0-2 1.5-3 3.5-3s3.5 1 3.5 3"
          stroke="var(--color-notice)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  };
  return <>{iconMap[type]}</>;
}

// ═══════════════════════════════════════════════════════════════
// FILTER CHIP
// ═══════════════════════════════════════════════════════════════

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-7 px-2.5 rounded-md text-[12px] font-medium transition-colors flex-shrink-0 whitespace-nowrap',
        active ? 'bg-cobalt-soft text-cobalt' : 'text-secondary hover:bg-subtle hover:text-primary'
      )}
    >
      {children}
    </button>
  );
}
