import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { FilterX } from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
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
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <ScrollFade className="min-h-0 overscroll-contain px-6 pt-4 pb-1">
        <div className="flex flex-col gap-6">{children}</div>
      </ScrollFade>
      <ModalActions hasCancelButton={false} className="mt-0 p-6">
        {onClear && (
          <Button
            variant="hoverable"
            color="text"
            Icon={FilterX}
            label={clearAll.value}
            onClick={onClear}
            className="me-auto"
          >
            {clearAll}
          </Button>
        )}
        <FormButton
          type="submit"
          label={close.value}
          color="text"
          onClick={onClose}
        >
          {close}
        </FormButton>
      </ModalActions>
    </Modal>
  );
};
