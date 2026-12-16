import { Button } from '@intlayer/design-system/button';
import { Modal } from '@intlayer/design-system/modal';
import { Filter, FilterX } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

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
          size="icon-lg"
          Icon={Filter}
          label={title}
          onClick={() => setIsOpen(true)}
        />
        {appliedCount > 0 && (
          <span className="pointer-events-none absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-text text-xs text-card">
            {appliedCount}
          </span>
        )}
      </div>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        padding="lg"
        roundedSize="xl"
        border
        borderColor="neutral"
      >
        <div className="flex w-full flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{title}</h2>
            {appliedCount > 0 && (
              <Button
                variant="hoverable"
                color="text"
                size="sm"
                Icon={FilterX}
                label={clearLabel}
                onClick={onClear}
              >
                {clearLabel}
              </Button>
            )}
          </div>
          <div className="flex flex-col gap-6">{children}</div>
          <div className="mt-4 flex justify-end">
            <Button
              label={actions.close.value}
              color="text"
              onClick={() => setIsOpen(false)}
            >
              {actions.close}
            </Button>
          </div>
        </div>
      </Modal>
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
