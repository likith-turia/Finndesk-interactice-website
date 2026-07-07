/**
 * KPI CARD — the standard KPI treatment
 * =====================================
 *
 * Big number + delta context. Used across dashboards.
 * See §12 in SKILL.md for the spec.
 *
 * Place at: components/kpi-card.tsx
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export type KPICardProps = {
  label: string;
  value: string | number;
  /** Semantic dot next to the label */
  dotColor?: 'overdue' | 'due-soon' | 'upcoming' | 'filed' | 'notice' | 'cobalt' | 'none';
  /** Small delta line below the number */
  delta?: {
    direction: 'up' | 'down' | 'neutral';
    text: string;
    /** If true, the arrow shows a positive-outcome color regardless of direction. */
    isGood: boolean;
  };
  /** Size — default is 36px, "small" is 24px */
  size?: 'default' | 'small';
  className?: string;
};

// ═══════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════

const DOT_COLOR_CLASS: Record<NonNullable<KPICardProps['dotColor']>, string> = {
  overdue: 'bg-overdue',
  'due-soon': 'bg-due-soon',
  upcoming: 'bg-upcoming',
  filed: 'bg-filed',
  notice: 'bg-notice',
  cobalt: 'bg-cobalt',
  none: 'hidden',
};

export function KPICard({
  label,
  value,
  dotColor = 'none',
  delta,
  size = 'default',
  className,
}: KPICardProps) {
  const numberSize =
    size === 'small' ? 'text-[16px] sm:text-[20px] lg:text-[24px]' : 'text-[22px] sm:text-[28px] lg:text-[36px]';

  return (
    <div className={cn('bg-card border border-hairline rounded-lg p-5', className)}>
      {/* Label */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className={cn('h-1.5 w-1.5 rounded-full', DOT_COLOR_CLASS[dotColor])}
          aria-hidden
        />
        <span className="eyebrow">{label}</span>
      </div>

      {/* Number */}
      <div className={cn('kpi-number text-primary', numberSize)}>{value}</div>

      {/* Delta */}
      {delta && (
        <div className="text-[12px] text-secondary mt-2 flex items-center gap-1.5">
          <DeltaArrow direction={delta.direction} isGood={delta.isGood} />
          <span>{delta.text}</span>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// DELTA ARROW
// ═══════════════════════════════════════════════════════════════

function DeltaArrow({
  direction,
  isGood,
}: {
  direction: 'up' | 'down' | 'neutral';
  isGood: boolean;
}) {
  const char = direction === 'up' ? '↑' : direction === 'down' ? '↓' : '·';
  const colorClass =
    direction === 'neutral'
      ? 'text-tertiary'
      : isGood
      ? 'text-filed'
      : 'text-overdue';

  return <span className={cn('font-mono', colorClass)}>{char}</span>;
}

/*
 * ─── USAGE EXAMPLE ──────────────────────────────────────────
 *
 * <div className="grid grid-cols-3 gap-3">
 *   <KPICard
 *     label="Overdue"
 *     dotColor="overdue"
 *     value={3}
 *     delta={{ direction: 'down', text: '2 fewer than last week', isGood: true }}
 *   />
 *   <KPICard
 *     label="Due this week"
 *     dotColor="due-soon"
 *     value={5}
 *     delta={{ direction: 'up', text: '1 more than last week', isGood: false }}
 *   />
 *   <KPICard
 *     label="Filed this month"
 *     dotColor="filed"
 *     value={12}
 *     delta={{ direction: 'neutral', text: '0 rejections', isGood: true }}
 *   />
 * </div>
 *
 * // Cap table dashboard example — no dot, no delta:
 * <KPICard label="Total shareholders" value={7} />
 * <KPICard label="Total shares" value="90,70,000" />  // pass pre-formatted string
 * <KPICard label="Options pool" value="10.5%" size="small" />
 */
