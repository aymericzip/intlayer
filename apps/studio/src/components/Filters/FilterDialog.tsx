import { Button } from '@intlayer/design-system/button';
import { Modal } from '@intlayer/design-system/modal';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { FilterX } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

type FilterDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Clears every filter. Left out when none is applied. */
  onClear?: () => void;
  /** Filter sections, applied as they change. */
  children: ReactNode;
};

/** Keep the filter actions reachable even on short screens. */
export const FilterDialog: FC<FilterDialogProps> = ({
  isOpen,
  onClose,
  onClear,
  children,
}) => {
  const { title, clearAll, close } = useIntlayer('filters');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="unset"
      className="max-w-xl"
      aria-label={title.value}
      roundedSize="2xl"
      border
      borderColor="neutral"
    >
      <div className="flex max-h-[90dvh] min-h-0 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          {onClear && (
            <Button
              variant="hoverable"
              color="text"
              size="sm"
              Icon={FilterX}
              label={clearAll.value}
              onClick={onClear}
            >
              {clearAll}
            </Button>
          )}
        </div>
        <ScrollFade className="min-h-0 overscroll-contain px-5 py-2">
          <div className="flex flex-col gap-6">{children}</div>
        </ScrollFade>
        <div className="flex shrink-0 justify-end border-t border-neutral/15 p-4">
          <Button label={close.value} color="text" onClick={onClose}>
            {close}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
