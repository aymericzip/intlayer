import { Button } from '@intlayer/design-system/button';
import { Filter } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FilterDialog } from '#components/EmptyState/FilterDialog';
import { TOOLBAR_BUTTON_CLASS_NAME } from '#components/ViewMode/toolbarButtonClassName';

type DatabaseFiltersProps = {
  /** Title of the modal, also the name of the button. */
  title: string;
  /** Label of the button clearing every filter. */
  clearLabel: string;
  /** Number of filter values applied, shown on the button. */
  appliedCount: number;
  onClear: () => void;
  /** Filter sections, applied as they change. */
  children: ReactNode;
};

/**
 * Filter button and modal of the dictionary list (`FiltersModal`), for the
 * database lists: same trigger, badge, layout and actions.
 */
export const DatabaseFilters: FC<DatabaseFiltersProps> = ({
  title,
  clearLabel,
  appliedCount,
  onClear,
  children,
}) => {
  const { actions } = useIntlayer('database-common');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="relative">
        <Button
          variant="hoverable"
          color="text"
          size="md"
          className={TOOLBAR_BUTTON_CLASS_NAME}
          Icon={Filter}
          label={title}
          onClick={() => setIsOpen(true)}
        >
          {title}
        </Button>
        {appliedCount > 0 && (
          <span className="pointer-events-none absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-text text-xs text-card">
            {appliedCount}
          </span>
        )}
      </div>
      <FilterDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={title}
        closeLabel={actions.close.value}
        clearLabel={clearLabel}
        onClear={appliedCount > 0 ? onClear : undefined}
      >
        {children}
      </FilterDialog>
    </>
  );
};

/** One section of the filter modal: its label, then its choices. */
export const DatabaseFilterSection: FC<{
  title: ReactNode;
  children: ReactNode;
}> = ({ title, children }) => (
  <div className="flex flex-col gap-4">
    <div className="text-sm font-medium">{title}</div>
    {children}
  </div>
);
