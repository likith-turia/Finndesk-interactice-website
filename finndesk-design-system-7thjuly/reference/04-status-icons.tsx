/**
 * Finndesk Status Icons
 * ---------------------
 * The semantic icon system. This is the single most refined
 * element of the whole product — every table row uses one of these.
 *
 * Rules:
 * - Always 16px in table rows. Never scale up.
 * - Icon carries the color; surrounding text stays neutral.
 * - Never combine multiple statuses on one row.
 * - Import from here. Never redraw inline in a component.
 *
 * The colors come from CSS custom properties so both themes
 * automatically look correct.
 */

import * as React from 'react';

type IconProps = {
  size?: number;
  className?: string;
  'aria-label'?: string;
};

/**
 * OVERDUE — filled circle with exclamation.
 * Terracotta red. Filings past due date.
 */
export function OverdueIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Overdue'}
      role="img"
    >
      <circle cx="8" cy="8" r="8" fill="var(--color-overdue)" />
      <rect x="7.15" y="3.6" width="1.7" height="5.4" rx="0.85" fill="#FFFFFF" />
      <circle cx="8" cy="11.5" r="1" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * DUE SOON — filled circle with clock hand.
 * Warm amber. Filings due within 7 days.
 */
export function DueSoonIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Due soon'}
      role="img"
    >
      <circle cx="8" cy="8" r="8" fill="var(--color-due-soon)" />
      <path
        d="M8 4v4l2.2 2.2"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * UPCOMING — outlined ring with center dot.
 * Warm slate. The neutral state. Filings due later than 7 days.
 */
export function UpcomingIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Upcoming'}
      role="img"
    >
      <circle cx="8" cy="8" r="7" stroke="var(--color-upcoming)" strokeWidth="1.5" fill="none" />
      <circle cx="8" cy="8" r="1.5" fill="var(--color-upcoming)" />
    </svg>
  );
}

/**
 * FILED — filled circle with check.
 * Olive green. Completed filings on record.
 */
export function FiledIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Filed'}
      role="img"
    >
      <circle cx="8" cy="8" r="8" fill="var(--color-filed)" />
      <path
        d="M4.5 8.5l2.5 2.5L11.5 5.5"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * NOTICE — filled diamond with exclamation.
 * Warm violet. Government notices (SCN, ITC mismatch, DRC-01).
 */
export function NoticeIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Notice'}
      role="img"
    >
      <path d="M8 0.5L15.5 8L8 15.5L0.5 8L8 0.5Z" fill="var(--color-notice)" />
      <rect x="7.15" y="4" width="1.7" height="4.8" rx="0.85" fill="#FFFFFF" />
      <circle cx="8" cy="11" r="1" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * DRAFT — outlined circle with dashed inner ring.
 * Tertiary. Unsaved forms, draft filings, incomplete work.
 */
export function DraftIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'Draft'}
      role="img"
    >
      <circle cx="8" cy="8" r="7" stroke="var(--color-tertiary)" strokeWidth="1.5" fill="none" />
      <circle
        cx="8"
        cy="8"
        r="3.5"
        stroke="var(--color-tertiary)"
        strokeWidth="1.2"
        strokeDasharray="1.6 1.8"
        fill="none"
      />
    </svg>
  );
}

/**
 * IN PROGRESS — filled circle with animated ring.
 * Cobalt. Only during actual async operations. Optionally animated
 * via a CSS class on parent that includes `animate-spin` on a child ring.
 */
export function InProgressIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={rest['aria-label'] ?? 'In progress'}
      role="img"
    >
      <circle cx="8" cy="8" r="8" fill="var(--color-cobalt)" />
      <path
        d="M8 4a4 4 0 0 1 4 4"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* --------------------------------------------------------------
   Convenience map — for dynamic status rendering
   -------------------------------------------------------------- */
export type ComplianceStatus =
  | 'overdue'
  | 'due-soon'
  | 'upcoming'
  | 'filed'
  | 'notice'
  | 'draft'
  | 'in-progress';

export const STATUS_ICON_MAP: Record<ComplianceStatus, React.FC<IconProps>> = {
  overdue: OverdueIcon,
  'due-soon': DueSoonIcon,
  upcoming: UpcomingIcon,
  filed: FiledIcon,
  notice: NoticeIcon,
  draft: DraftIcon,
  'in-progress': InProgressIcon,
};

export const STATUS_LABEL_MAP: Record<ComplianceStatus, string> = {
  overdue: 'Overdue',
  'due-soon': 'Due soon',
  upcoming: 'Upcoming',
  filed: 'Filed',
  notice: 'Notice',
  draft: 'Draft',
  'in-progress': 'In progress',
};

/**
 * Get the CSS custom property for a status color.
 * Use for inline styles when you need the color as text/fill programmatically.
 */
export const STATUS_COLOR_VAR: Record<ComplianceStatus, string> = {
  overdue: 'var(--color-overdue)',
  'due-soon': 'var(--color-due-soon)',
  upcoming: 'var(--color-upcoming)',
  filed: 'var(--color-filed)',
  notice: 'var(--color-notice)',
  draft: 'var(--color-tertiary)',
  'in-progress': 'var(--color-cobalt)',
};

/**
 * Dynamic status icon — use in list/table rendering.
 */
export function StatusIcon({
  status,
  size = 16,
  className,
}: {
  status: ComplianceStatus;
  size?: number;
  className?: string;
}) {
  const Icon = STATUS_ICON_MAP[status];
  return <Icon size={size} className={className} aria-label={STATUS_LABEL_MAP[status]} />;
}
