/**
 * DATA TABLE — the core table component
 * =====================================
 *
 * The reusable version of the pattern shown in
 * reference/06-compliance-dashboard.tsx.
 *
 * Every table in Finndesk should either use this component
 * or match its structure exactly.
 *
 * Place at: components/data-table.tsx
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export type Column<T> = {
  id: string;
  header: string;
  width?: string; // e.g., "180px", "minmax(0, 1fr)", "28px"
  align?: 'left' | 'right';
  sortable?: boolean;
  cell: (row: T) => React.ReactNode;
  headerAlign?: 'left' | 'right';
  className?: string;
};

export type DataTableProps<T> = {
  data: T[];
  columns: Array<Column<T>>;
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  onSort?: (columnId: string) => void;
  emptyState?: React.ReactNode;
  className?: string;
  /**
   * Renders one row as a mobile card, shown below the `sm` breakpoint
   * instead of the grid table (reference/16-responsive-patterns.md,
   * Pattern 2 — tables never horizontally scroll on mobile). If omitted,
   * falls back to a generic card that stacks every column's cell under
   * its header label.
   */
  renderMobileCard?: (row: T) => React.ReactNode;
};

// ═══════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════

export function DataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  sortBy,
  sortDir = 'asc',
  onSort,
  emptyState,
  className,
  renderMobileCard,
}: DataTableProps<T>) {
  const gridTemplateColumns = columns
    .map((c) => c.width ?? 'minmax(0, 1fr)')
    .join(' ');

  if (data.length === 0 && emptyState) {
    return (
      <div className={cn('bg-card border border-hairline rounded-lg', className)}>
        {emptyState}
      </div>
    );
  }

  return (
    <>
      {/* Desktop/tablet: grid table, hidden below 640px */}
      <div className={cn('hidden sm:block bg-card border border-hairline rounded-lg overflow-hidden', className)}>
        {/* Header row */}
        <div
          role="row"
          className="grid items-center bg-subtle border-b border-hairline px-5 py-3 gap-6"
          style={{ gridTemplateColumns }}
        >
          {columns.map((col) => {
            const align = col.headerAlign ?? col.align ?? 'left';
            const isActive = sortBy === col.id;
            const arrow = isActive ? (sortDir === 'asc' ? '↑' : '↓') : '↕';

            if (col.sortable && onSort) {
              return (
                <button
                  key={col.id}
                  role="columnheader"
                  aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => onSort(col.id)}
                  className={cn(
                    'table-header flex items-center gap-1.5 hover:text-secondary transition-colors',
                    align === 'right' && 'justify-end',
                    col.className
                  )}
                >
                  {col.header}
                  <span className={cn('text-[10px]', isActive ? 'text-secondary' : 'text-quaternary')}>
                    {arrow}
                  </span>
                </button>
              );
            }

            return (
              <div
                key={col.id}
                role="columnheader"
                className={cn(
                  'table-header',
                  align === 'right' && 'text-right',
                  col.className
                )}
              >
                {col.header}
              </div>
            );
          })}
        </div>

        {/* Body rows */}
        {data.map((row, index) => {
          const isLast = index === data.length - 1;
          return (
            <div
              key={rowKey(row)}
              role="row"
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'grid items-center px-5 py-3 gap-6 transition-colors',
                onRowClick && 'hover:bg-subtle cursor-pointer',
                !isLast && 'border-b border-hairline'
              )}
              style={{ gridTemplateColumns }}
            >
              {columns.map((col) => (
                <div
                  key={col.id}
                  role="cell"
                  className={cn(
                    'min-w-0',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                >
                  {col.cell(row)}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Mobile: card list, hidden 640px and up */}
      <div className="flex sm:hidden flex-col gap-2.5">
        {data.map((row) => (
          <div
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={onRowClick ? 'cursor-pointer' : undefined}
          >
            {renderMobileCard ? renderMobileCard(row) : <DefaultMobileCard row={row} columns={columns} />}
          </div>
        ))}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// DEFAULT MOBILE CARD — generic fallback when no renderMobileCard given
// ═══════════════════════════════════════════════════════════════

function DefaultMobileCard<T>({ row, columns }: { row: T; columns: Array<Column<T>> }) {
  const lead = columns[0];
  const fields = columns.slice(1).filter((c) => c.header);

  return (
    <div className="bg-card border border-hairline rounded-lg p-3.5">
      <div className="mb-3">{lead.cell(row)}</div>
      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-hairline">
        {fields.map((col) => (
          <div key={col.id} className="min-w-0">
            <div className="text-[9.5px] uppercase tracking-[0.05em] text-tertiary mb-0.5">{col.header}</div>
            <div className="text-[12px] text-primary truncate">{col.cell(row)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// EMPTY STATE — reusable
// ═══════════════════════════════════════════════════════════════

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="py-20 text-center">
      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-subtle mb-4">
        {icon ?? (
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
        )}
      </div>
      <div className="text-[15px] text-secondary font-medium">{title}</div>
      {description && <div className="text-[13px] text-tertiary mt-1">{description}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/*
 * ─── USAGE EXAMPLE ──────────────────────────────────────────
 *
 * const columns: Array<Column<Filing>> = [
 *   {
 *     id: 'status',
 *     header: '',
 *     width: '28px',
 *     cell: (row) => <StatusIcon status={row.status} size={16} />,
 *   },
 *   {
 *     id: 'type',
 *     header: 'Filing',
 *     width: 'minmax(0, 1fr)',
 *     sortable: true,
 *     cell: (row) => (
 *       <div>
 *         <div className="text-[13.5px] font-medium text-primary truncate">
 *           <span className="font-mono">{row.type}</span>
 *           <span className="text-quaternary mx-1.5">·</span>
 *           <span className="font-mono text-secondary">{row.period}</span>
 *         </div>
 *         <div className="text-[12px] text-tertiary truncate mt-0.5">{row.description}</div>
 *       </div>
 *     ),
 *   },
 *   // ... more columns
 * ];
 *
 * <DataTable
 *   data={filings}
 *   columns={columns}
 *   rowKey={(f) => f.id}
 *   sortBy={sortBy}
 *   sortDir={sortDir}
 *   onSort={handleSort}
 *   onRowClick={openDrawer}
 *   emptyState={<EmptyState title="No filings match" description="Clear filters to see all." />}
 * />
 */
