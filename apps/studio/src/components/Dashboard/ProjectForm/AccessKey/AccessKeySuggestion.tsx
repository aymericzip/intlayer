import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Modal } from '@intlayer/design-system/modal';
import { KeyRound } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { setUrlHash } from '#hooks/useUrlHash';
import { AccessKeyCreationForm } from './AccessKeyCreationForm';

/**
 * Next step once a repository is connected: suggests a first access key, then
 * opens the access keys, where its credentials are displayed.
 */
export const AccessKeySuggestion: FC = () => {
  const { session } = useSession();
  const { title, description } = useIntlayer('access-key-suggestion');
  const { createAccessKey } = useIntlayer('access-key-form');
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);

  const project = session?.project;
  const canCreateAccessKey = session?.permissions?.includes('project:write');

  const isSuggested =
    Boolean(project?.repository) &&
    project?.oAuth2Access.length === 0 &&
    canCreateAccessKey;

  // Kept while creating: the new key updates the session before the callback
  if (!isSuggested && !isCreationModalOpen) return null;

  return (
    <>
      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        title={createAccessKey.text}
      >
        <AccessKeyCreationForm
          onAccessKeyCreated={(response) => {
            if (!response.data) return;
            setIsCreationModalOpen(false);
            setUrlHash('access-keys');
          }}
        />
      </Modal>
      <Container
        roundedSize="3xl"
        padding="md"
        border
        borderColor="neutral"
        className="flex w-full flex-row flex-wrap items-center gap-4"
      >
        <KeyRound className="size-5 shrink-0" aria-hidden />
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-sm text-neutral">{description}</p>
        </div>
        <Button
          color="text"
          size="sm"
          label={createAccessKey.label.value}
          onClick={() => setIsCreationModalOpen(true)}
        >
          {createAccessKey.text}
        </Button>
      </Container>
    </>
  );
};
