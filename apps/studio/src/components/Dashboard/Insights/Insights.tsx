import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

/** Column of an insights page: one section after the other, without cards. */
export const INSIGHTS_PAGE_CLASS_NAME =
  'mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-12';

/** Hairline and space between two sections of an insights page. */
export const INSIGHTS_SECTION_CLASS_NAME =
  'flex min-w-0 flex-col gap-6 border-t border-neutral/20 pt-10 first:border-t-0 first:pt-0';

/** Two sections side by side, under one hairline. */
export const INSIGHTS_COLUMNS_CLASS_NAME =
  'grid grid-cols-1 items-start gap-x-16 gap-y-12 border-t border-neutral/20 pt-10 lg:grid-cols-[3fr_2fr]';

/** Section inside `INSIGHTS_COLUMNS_CLASS_NAME`, which draws the hairline. */
export const INSIGHTS_COLUMN_CLASS_NAME =
  'max-lg:not-first:border-t max-lg:not-first:pt-10 lg:border-t-0 lg:pt-0';

type InsightsSectionProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Controls of the section, at the end of its heading. */
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** Heading of a section: a large calm title, a line of text, its controls. */
export const InsightsHeader: FC<
  Omit<InsightsSectionProps, 'children' | 'className'>
> = ({ title, description, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div className="flex min-w-0 flex-col gap-1.5">
      <h2 className="text-xl font-medium text-text">{title}</h2>
      {description && <div className="text-sm text-neutral">{description}</div>}
    </div>
    {actions}
  </div>
);

/** Open section of an insights page, set apart by a hairline only. */
export const InsightsSection: FC<InsightsSectionProps> = ({
  children,
  className,
  ...headerProps
}) => (
  <section className={cn(INSIGHTS_SECTION_CLASS_NAME, className)}>
    <InsightsHeader {...headerProps} />
    {children}
  </section>
);

/** Grid of a strip of four figures, two per row on narrow screens. */
export const STAT_STRIP_CLASS_NAME = 'grid grid-cols-2 gap-y-8 lg:grid-cols-4';

/** Cell of a strip: a hairline between two figures of the same row. */
export const STAT_CLASS_NAME =
  'flex min-w-0 flex-col gap-2 border-neutral/20 pe-6 even:border-s even:ps-6 lg:not-first:border-s lg:not-first:ps-6';

/** Row of figures sharing one line. */
export const StatStrip: FC<{ children: ReactNode }> = ({ children }) => (
  <dl className={STAT_STRIP_CLASS_NAME}>{children}</dl>
);

type StatProps = {
  label: ReactNode;
  value: ReactNode;
  /** Context of the figure. */
  hint?: ReactNode;
};

/** One figure of a `StatStrip`. */
export const Stat: FC<StatProps> = ({ label, value, hint }) => (
  <div className={STAT_CLASS_NAME}>
    <dt className="text-sm text-neutral">{label}</dt>
    <dd className="flex flex-col gap-2">
      <span className="text-3xl leading-none font-medium text-text tabular-nums">
        {value}
      </span>
      {hint && (
        <span className="text-xs text-neutral tabular-nums">{hint}</span>
      )}
    </dd>
  </div>
);
