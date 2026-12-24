'use client';

import { cn } from '@utils/cn';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { EscapeShortcutIcon } from '../KeyboardShortcut';
import { useModalContext } from './ModalContext';

type ModalActionsProps = {
  /** Buttons of the row, the main one being the last. */
  children?: ReactNode;
  /** Replaces the translated "Cancel". */
  cancelLabel?: string;
  /** Replaces the closing of the modal. */
  onCancel?: () => void;
  isCancelDisabled?: boolean;
  /** Turn off when the modal has nothing to cancel. */
  hasCancelButton?: boolean;
  className?: string;
};

/**
 * Row of buttons ending a modal: a cancel button that closes it, then the
 * given actions, stacked on a phone. It stays in view while the content of the
 * modal scrolls. Outside of a modal, a form shared with a
 * page renders its full width button alone.
 */
export const ModalActions: FC<ModalActionsProps> = ({
  children,
  cancelLabel,
  onCancel,
  isCancelDisabled,
  hasCancelButton = true,
  className,
}) => {
  const { cancel } = useIntlayer('modal');
  const modal = useModalContext();
  const handleCancel = onCancel ?? modal?.onClose;
  // Escape closes the modal, which is not what a custom cancel does
  const isTriggeredByEscape =
    Boolean(modal?.onClose) && (!onCancel || onCancel === modal?.onClose);

  return (
    <div
      data-modal-actions={modal?.isScrollable ? '' : undefined}
      className={cn(
        'mt-4 flex shrink-0 flex-wrap items-center justify-end gap-2',
        modal
          ? 'max-sm:flex-col-reverse max-sm:flex-nowrap max-sm:[&>button]:w-full'
          : '[&>button]:w-full',
        // Covers the padding of the modal, and fades the content above
        modal?.isScrollable && [
          'sticky bottom-0 z-1 bg-card',
          '-mx-(--modal-padding-inline,0px) px-(--modal-padding-inline,0px)',
          '-mb-(--modal-padding-block-end,0px) pt-2 pb-(--modal-padding-block-end,0px)',
          'before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-linear-to-t before:from-card before:to-transparent',
        ],
        className
      )}
    >
      {hasCancelButton && handleCancel && (
        <Button
          type="button"
          variant="outline"
          color="text"
          label={cancelLabel ?? cancel.value}
          disabled={isCancelDisabled}
          onClick={() => handleCancel()}
          {...(isTriggeredByEscape && {
            IconRight: EscapeShortcutIcon,
            textAlign: 'center' as const,
            'aria-keyshortcuts': 'Escape',
          })}
        >
          {cancelLabel ?? cancel}
        </Button>
      )}
      {children}
    </div>
  );
};
