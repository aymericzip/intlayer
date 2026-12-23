import { useAddPasskey, useDeletePasskey } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Fingerprint } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { AddPasskeyModal } from './AddPasskeyModal';
import { PasskeyItem } from './PasskeyItem';
import type { Passkey } from './types';

type PasskeyManagementProps = {
  passkeys: Passkey[];
  onPasskeyAdded?: () => void;
  onPasskeyDeleted?: () => void;
};

export const PasskeyManagement: FC<PasskeyManagementProps> = ({
  passkeys,
  onPasskeyAdded,
  onPasskeyDeleted,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { mutate: addPasskey, isPending: isAddingPasskey } = useAddPasskey();
  const { mutate: deletePasskey } = useDeletePasskey();

  const {
    description,
    noPasskeysTitle,
    noPasskeysDescription,
    addPasskeyButton,
  } = useIntlayer('passkey-management');

  const handleAddPasskey = (data: { name: string }) => {
    addPasskey(data, {
      onSuccess: () => {
        setIsModalOpen(false);
        onPasskeyAdded?.();
      },
    });
  };

  const handleDeletePasskey = (passkeyId: string) => {
    deletePasskey(
      { id: passkeyId },
      {
        onSuccess: () => {
          onPasskeyDeleted?.();
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-neutral-600 dark:text-neutral-400">{description}</p>
      </div>

      {passkeys.length === 0 ? (
        <EmptyState
          size="sm"
          Icon={Fingerprint}
          title={noPasskeysTitle}
          description={noPasskeysDescription}
        />
      ) : (
        <div className="space-y-4">
          {passkeys.map((passkey) => (
            <PasskeyItem
              key={passkey.id}
              passkey={passkey}
              onDelete={handleDeletePasskey}
            />
          ))}
        </div>
      )}

      <Button
        color="text"
        onClick={() => setIsModalOpen(true)}
        label={addPasskeyButton.value}
      >
        {addPasskeyButton}
      </Button>

      <AddPasskeyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddPasskey}
        isSubmitting={isAddingPasskey}
      />
    </div>
  );
};
