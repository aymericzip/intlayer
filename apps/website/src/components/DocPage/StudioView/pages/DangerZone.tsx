import { DangerZoneCard } from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { Highlighted } from '../Highlighted';

type DangerZoneProps = {
  title: string;
  description: string;
  deleteLabel: string;
};

/** Deletion of a project, an organization or an account. */
export const DangerZone: FC<DangerZoneProps> = ({
  title,
  description,
  deleteLabel,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const close = () => setIsConfirming(false);

  return (
    <Highlighted id="delete">
      <DangerZoneCard
        title={title}
        description={description}
        buttonLabel={deleteLabel}
        buttonText={deleteLabel}
        onDelete={() => setIsConfirming(true)}
      >
        <ConfirmationDialog
          isOpen={isConfirming}
          title={deleteLabel}
          description={description}
          confirmLabel={deleteLabel}
          isDangerous
          onConfirm={close}
          onCancel={close}
        />
      </DangerZoneCard>
    </Highlighted>
  );
};
