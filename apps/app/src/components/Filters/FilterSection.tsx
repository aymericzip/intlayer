import type { FC, ReactNode } from 'react';

type FilterSectionProps = {
  title: ReactNode;
  children: ReactNode;
};

/** One section of the filter dialog: its label, then its choices. */
export const FilterSection: FC<FilterSectionProps> = ({ title, children }) => (
  <div className="flex flex-col gap-4">
    <div className="text-sm font-medium">{title}</div>
    {children}
  </div>
);
