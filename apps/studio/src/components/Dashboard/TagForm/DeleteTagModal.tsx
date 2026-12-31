import { useDeleteTag } from '@intlayer/design-system/api';
import { App_Dashboard_Tags_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { DeleteTagsModal } from './DeleteTagsModal';

type DeleteTagModalProps = {
  tagId: string;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
};

/** Deletes the opened tag, then goes back to the tag list. */
export const DeleteTagModal: FC<DeleteTagModalProps> = ({
  tagId,
  onClose,
  onDelete,
  isOpen,
}) => {
  const { mutate: deleteTag, isPending: isDeleting } = useDeleteTag();
  const navigate = useLocalizedNavigate();

  const handleDelete = () =>
    deleteTag(tagId, {
      onSuccess: (response) => {
        if (!response.data) return;

        onDelete?.();
        onClose();
        navigate({ to: App_Dashboard_Tags_Path });
      },
    });

  return (
    <DeleteTagsModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleDelete}
      isDeleting={isDeleting}
    />
  );
};
