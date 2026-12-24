import { Button } from '@intlayer/design-system/button';
import { Trash } from 'lucide-react';
import { type FC, useState } from 'react';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { GuideCard } from '../GuideCard';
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
    <>
      <GuideCard title={title} description={description} isDangerous>
        <Highlighted id="delete" className="w-fit">
          <Button
            label={deleteLabel}
            Icon={Trash}
            variant="outline"
            color="error"
            size="sm"
            onClick={() => setIsConfirming(true)}
          >
            {deleteLabel}
          </Button>
        </Highlighted>
      </GuideCard>
      <ConfirmationDialog
        isOpen={isConfirming}
        title={deleteLabel}
        description={description}
        confirmLabel={deleteLabel}
        isDangerous
        onConfirm={close}
        onCancel={close}
      />
    </>
  );
};
