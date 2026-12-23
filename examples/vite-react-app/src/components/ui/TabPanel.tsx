import type { FC, ReactNode } from 'react';

type TabPanelProps = {
  isActive: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * One panel of a tab group. Every panel is rendered and the inactive ones are
 * only `hidden`, so the content of each tab stays in the HTML for crawlers and
 * AI agents.
 */
export const TabPanel: FC<TabPanelProps> = ({
  isActive,
  className,
  children,
}) => (
  <div hidden={!isActive} className={className}>
    {children}
  </div>
);
