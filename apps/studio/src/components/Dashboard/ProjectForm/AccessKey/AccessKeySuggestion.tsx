import { useSession } from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { setUrlHash } from '#hooks/useUrlHash';
import { AccessKeyCreationForm } from './AccessKeyCreationForm';
import {
  dismissAccessKeySuggestion,
  useSuggestedProjectId,
} from './accessKeySuggestionStore';

/**
 * Modal opened right after a repository is connected: suggests a first access
 * key, then opens the access keys, where its credentials are displayed.
 */
export const AccessKeySuggestion: FC = () => {
  const { session } = useSession();
  const { title, description } = useIntlayer('access-key-suggestion');
  const { createAccessKey } = useIntlayer('access-key-form');
  const suggestedProjectId = useSuggestedProjectId();
  const [isCreating, setIsCreating] = useState(false);

  const project = session?.project;
  const isSuggested =
    Boolean(project) &&
    String(project?.id) === suggestedProjectId &&
    project?.oAuth2Access.length === 0 &&
    Boolean(session?.permissions?.includes('project:write'));

  const handleClose = () => {
    setIsCreating(false);
    dismissAccessKeySuggestion();
  };

  return (
    <>
      <ConfirmModal
        isOpen={isSuggested && !isCreating}
        onClose={handleClose}
        onConfirm={() => setIsCreating(true)}
        title={title}
        description={description}
        confirmLabel={createAccessKey.text.value}
      />
      <Modal
        isOpen={isCreating}
        onClose={handleClose}
        padding="md"
        title={createAccessKey.text}
      >
        {isCreating && (
          <AccessKeyCreationForm
            onAccessKeyCreated={(response) => {
              if (!response.data) return;
              handleClose();
              setUrlHash('access-keys');
            }}
          />
        )}
      </Modal>
    </>
  );
};
