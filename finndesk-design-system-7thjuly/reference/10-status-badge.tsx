/**
 * STATUS BADGE — soft-pill variant
 * ================================
 *
 * The pill variant of status. Used in:
 * - Active filter chips ("Status: Overdue")
 * - Standalone status indicators (not in tables)
 * - KPI card headers when a status is needed inline
 *
 * DO NOT use in table rows — use the icon variant there instead.
 * See §10 in SKILL.md for the full status semantics.
 *
 * Place at: components/status-badge.tsx
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { type ComplianceStatus, STATUS_LABEL_MAP } from './status-icons';

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export type StatusBadgeProps = {
  status: ComplianceStatus;
  /** Show a small colored dot to the left of the text */
  showDot?: boolean;
  /** Optional custom label; falls back to status default */
  label?: string;
  /** onClick makes it interactive (e.g., a filter chip that can be removed) */
  onClick?: () => void;
  /** When true, renders an `×` remove button on the right (used for active filter chips) */
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
};

// ═══════════════════════════════════════════════════════════════
// TOKEN MAP
// ═══════════════════════════════════════════════════════════════

const STATUS_STYLES: Record<
  ComplianceStatus,
  { bg: string; text: string; dot: string }
> = {
  overdue: {
    bg: 'bg-overdue-soft',
    text: 'text-overdue-fg-on-soft',
    dot: 'bg-overdue',
  },
  'due-soon': {
    bg: 'bg-due-soon-soft',
    text: 'text-due-soon-fg-on-soft',
    dot: 'bg-due-soon',
  },
  upcoming: {
    bg: 'bg-upcoming-soft',
    text: 'text-secondary',
    dot: 'bg-upcoming',
  },
  filed: {
    bg: 'bg-filed-soft',
    text: 'text-filed-fg-on-soft',
    dot: 'bg-filed',
  },
  notice: {
    bg: 'bg-notice-soft',
    text: 'text-notice-fg-on-soft',
    dot: 'bg-notice',
  },
  draft: {
    bg: 'bg-subtle',
    text: 'text-tertiary',
    dot: 'bg-quaternary',
  },
  'in-progress': {
    bg: 'bg-cobalt-soft',
    text: 'text-cobalt',
    dot: 'bg-cobalt',
  },
};

// ═══════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════

export function StatusBadge({
  status,
  showDot = true,
  label,
  onClick,
  removable = false,
  onRemove,
  className,
}: StatusBadgeProps) {
  const styles = STATUS_STYLES[status];
  const displayLabel = label ?? STATUS_LABEL_MAP[status];

  const isInteractive = !!onClick || removable;

  const Wrapper = onClick ? 'button' : 'span';

  return (
    <Wrapper
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 h-6 px-2 rounded text-[11px] font-medium',
        styles.bg,
        styles.text,
        isInteractive && 'transition-colors',
        className
      )}
    >
      {showDot && (
        <span className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} aria-hidden />
      )}
      <span>{displayLabel}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-0.5 opacity-60 hover:opacity-100 transition-opacity"
          aria-label={`Remove ${displayLabel} filter`}
        >
          ×
        </button>
      )}
    </Wrapper>
  );
}

/*
 * ─── USAGE EXAMPLES ─────────────────────────────────────────
 *
 * // As standalone indicator
 * <StatusBadge status="overdue" />
 *
 * // As filter chip (active filter)
 * <StatusBadge
 *   status="overdue"
 *   removable
 *   onRemove={() => setStatusFilter('all')}
 * />
 *
 * // Custom label
 * <StatusBadge status="notice" label="3 open" />
 *
 * // No dot
 * <StatusBadge status="filed" showDot={false} />
 */
