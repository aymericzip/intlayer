import type { FC, ReactNode } from 'react';

type AnalyticsToolbarProps = {
  /** Search and filters. */
  children: ReactNode;
  /** Range, view and creation, at the end of the row. */
  actions: ReactNode;
};

/** First row of an Analytics view, laid out like the toolbar of the tables. */
export const AnalyticsToolbar: FC<AnalyticsToolbarProps> = ({
  children,
  actions,
}) => (
  <div className="flex items-center justify-between gap-4 max-lg:flex-wrap max-lg:gap-y-3">
    <div className="flex flex-1 items-center gap-4 max-lg:contents">
      {children}
    </div>
    <div className="flex min-w-0 items-center gap-2 max-lg:ms-auto max-lg:flex-wrap max-lg:justify-end">
      {actions}
    </div>
  </div>
);
