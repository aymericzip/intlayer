import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Trash2 } from '@intlayer/design-system/icons';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

type DeleteSelectionButtonProps = {
  /** Selected rows, named in the confirmation. */
  selectedItems: { id: string; name: string }[];
  /** Question asked before the deletion. */
  confirmation: ReactNode;
  onDelete: (itemId: string) => Promise<unknown>;
  /** Called once the deletion is over, to clear the selection. */
  onSettled: () => void;
};

/** Bulk deletion of the selected rows, after a confirmation that lists them. */
export const DeleteSelectionButton: FC<DeleteSelectionButtonProps> = ({
  selectedItems,
  confirmation,
  onDelete,
  onSettled,
}) => {
  const { deleteSelected } = useIntlayer('row-selection');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);

    try {
      for (const { id } of selectedItems) await onDelete(id);
    } catch {
      // The failed request already shows its own toast
    } finally {
      setIsDeleting(false);
      setIsConfirmOpen(false);
      onSettled();
    }
  };

  if (selectedItems.length === 0) return null;

  return (
    <>
      <Button
        color="error"
        variant="outline"
        Icon={Trash2}
        label={deleteSelected.value}
        onClick={() => setIsConfirmOpen(true)}
      >
        {deleteSelected} ({selectedItems.length})
      </Button>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirm}
        title={deleteSelected}
        description={confirmation}
        confirmLabel={`${deleteSelected.value} (${selectedItems.length})`}
        isDestructive
        isLoading={isDeleting}
      >
        <ul className="flex list-inside list-disc flex-col gap-1 text-sm">
          {selectedItems.map(({ id, name }) => (
            <li key={id} className="truncate">
              {name}
            </li>
          ))}
        </ul>
      </ConfirmModal>
    </>
  );
};
