import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import type { Passkey } from './types';

type PasskeyItemProps = {
  passkey: Passkey;
  onDelete: (passkeyId: string) => void;
};

export const PasskeyItem: FC<PasskeyItemProps> = ({ passkey, onDelete }) => {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const formatDate = useDate();
  const { createdAt, deletePasskeyButton } = useIntlayer('passkey-item');

  return (
    <Container className="p-4" roundedSize="xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 space-y-1">
          <h4 className="font-semibold">{passkey.name}</h4>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {createdAt} {formatDate(passkey.createdAt)}
          </p>
        </div>
        <Button
          variant="hoverable"
          size="sm"
          color="error"
          className="text-text hover:text-error"
          onClick={() => setIsDeleteOpen(true)}
          label={deletePasskeyButton.text.value}
        >
          {deletePasskeyButton.text}
        </Button>
      </div>
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          setIsDeleteOpen(false);
          onDelete(passkey.id);
        }}
        title={deletePasskeyButton.text}
        confirmLabel={deletePasskeyButton.text.value}
        isDestructive
      >
        <p className="text-sm font-medium">{passkey.name}</p>
      </ConfirmModal>
    </Container>
  );
};
