import { type FC, type ReactNode, useState } from 'react';
import { FilterButton } from './FilterButton';
import { FilterDialog } from './FilterDialog';

type FilterMenuProps = {
  /** Number of filter values applied, shown on the button. */
  appliedCount: number;
  onClear: () => void;
  /** Filter sections, applied as they change. */
  children: ReactNode;
};

/** Filter button of a list, with the dialog it opens. */
export const FilterMenu: FC<FilterMenuProps> = ({
  appliedCount,
  onClear,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <FilterButton
        appliedCount={appliedCount}
        onClick={() => setIsOpen(true)}
      />
      <FilterDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onClear={appliedCount > 0 ? onClear : undefined}
      >
        {children}
      </FilterDialog>
    </>
  );
};
