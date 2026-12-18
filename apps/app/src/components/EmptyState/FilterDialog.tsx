import { Button } from '@intlayer/design-system/button';
import { Modal } from '@intlayer/design-system/modal';
import { FilterX } from 'lucide-react';
import type { FC, ReactNode } from 'react';

type FilterDialogProps = {
  isOpen: boolean;
  title: string;
  clearLabel: string;
  closeLabel: string;
  onClose: () => void;
  onClear?: () => void;
  children: ReactNode;
};

/** Keep the filter actions reachable even on short screens. */
export const FilterDialog: FC<FilterDialogProps> = ({
  isOpen,
  title,
  clearLabel,
  closeLabel,
  onClose,
  onClear,
  children,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    size="unset"
    className="max-w-xl"
    aria-label={title}
    roundedSize="xl"
    border
    borderColor="neutral"
  >
    <div className="flex max-h-[90dvh] min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 py-4">
        <h2 className="text-xl font-bold">{title}</h2>
        {onClear && (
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
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-2">
        <div className="flex flex-col gap-6">{children}</div>
      </div>
      <div className="flex shrink-0 justify-end border-t border-neutral/15 p-4">
        <Button label={closeLabel} color="text" onClick={onClose}>
          {closeLabel}
        </Button>
      </div>
    </div>
  </Modal>
);
