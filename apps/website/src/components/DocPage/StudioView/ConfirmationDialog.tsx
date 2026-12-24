import { Button } from '@intlayer/design-system/button';
import {
  createContext,
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useContext,
} from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { StudioDialog } from '~/components/ProductStory/studio/StudioDialog';

/** Element covering the whole window, where the dialogs are drawn. */
export const DialogContainerContext = createContext<HTMLElement | null>(null);

type ConfirmationDialogProps = PropsWithChildren<{
  isOpen: boolean;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  isDangerous?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}>;

/** Dialog of the sample Studio, with its two answers. */
export const ConfirmationDialog: FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  isDangerous = false,
  onConfirm,
  onCancel,
  children,
}) => {
  const { cancelButton } = useIntlayer('studio-guide');
  const container = useContext(DialogContainerContext);

  if (!container) return null;

  return createPortal(
    <StudioDialog isOpen={isOpen}>
      <span className="text-base font-medium">{title}</span>
      {description && (
        <span className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      )}
      {children}
      <span className="flex justify-end gap-2">
        <Button
          label={cancelButton.value}
          variant="outline"
          color="text"
          size="sm"
          onClick={onCancel}
        >
          {cancelButton}
        </Button>
        <Button
          label={confirmLabel}
          color={isDangerous ? 'error' : 'text'}
          size="sm"
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </span>
    </StudioDialog>,
    container
  );
};
