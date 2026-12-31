import {
  ConfirmModal,
  type TypedConfirmation,
} from '@intlayer/design-system/confirm-modal';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DangerZoneCard } from '../SettingsSectionLayout';

type DeleteDataCardProps = {
  title: ReactNode & { value: string };
  /** What is deleted, and what is kept. */
  description: ReactNode;
  /** Name to type before the deletion. */
  confirmation: TypedConfirmation;
  isLoading: boolean;
  /** Runs the deletion, then calls `onDeleted` once it succeeded. */
  onDelete: (onDeleted: () => void) => void;
};

/** Danger zone card deleting collected data, once a name is typed. */
export const DeleteDataCard: FC<DeleteDataCardProps> = ({
  title,
  description,
  confirmation,
  isLoading,
  onDelete,
}) => {
  const { deleteButton, warning } = useIntlayer('analytics-danger-zone');
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <DangerZoneCard
      title={title}
      description={description}
      buttonLabel={title.value}
      buttonText={deleteButton}
      onDelete={() => setIsConfirming(true)}
    >
      <ConfirmModal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={() => onDelete(() => setIsConfirming(false))}
        title={title}
        description={warning}
        confirmLabel={deleteButton.value}
        isDestructive
        isSensitive
        isLoading={isLoading}
        // An empty name would unlock the button without typing anything
        isConfirmDisabled={!confirmation.expected}
        typedConfirmations={[confirmation]}
      >
        <p className="text-sm text-neutral">{description}</p>
      </ConfirmModal>
    </DangerZoneCard>
  );
};
