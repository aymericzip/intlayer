import { Button } from '@intlayer/design-system/button';
import { Filter } from '@intlayer/design-system/icons';
import { TOOLBAR_BUTTON_CLASS_NAME } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type FilterButtonProps = {
  /** Number of filter values applied, shown on the button. */
  appliedCount: number;
  onClick: () => void;
};

/** Toolbar button opening the filters of a list. */
export const FilterButton: FC<FilterButtonProps> = ({
  appliedCount,
  onClick,
}) => {
  const { title } = useIntlayer('filters');

  return (
    <div className="relative shrink-0">
      <Button
        variant="hoverable"
        color="text"
        className={TOOLBAR_BUTTON_CLASS_NAME}
        isExpanding
        Icon={Filter}
        label={title.value}
        onClick={onClick}
      >
        {title}
      </Button>
      {appliedCount > 0 && (
        <span className="pointer-events-none absolute -inset-e-1 -top-1 flex size-4 items-center justify-center rounded-full bg-text text-xs text-card">
          {appliedCount}
        </span>
      )}
    </div>
  );
};
