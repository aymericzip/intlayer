import { Modal } from '@intlayer/design-system/modal';
import { type FC, lazy, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DatabaseLoading } from '#components/Database/DatabaseStates';

const ExperimentWizard = lazy(() =>
  import('./ExperimentWizard').then((module) => ({
    default: module.ExperimentWizard,
  }))
);

type ExperimentCreationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Flag preselected, ex: the one driving the dictionary being viewed. */
  initialFlagKey?: string;
};

/**
 * Creation of an experiment. Closing the modal keeps the draft for the next
 * opening, so a click outside loses nothing; cancelling discards it.
 */
export const ExperimentCreationModal: FC<ExperimentCreationModalProps> = ({
  isOpen,
  onClose,
  initialFlagKey,
}) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const [hasOpened, setHasOpened] = useState(isOpen);
  const [draftId, setDraftId] = useState(0);

  // The wizard and its requests load on the first opening only
  if (isOpen && !hasOpened) setHasOpened(true);

  const discard = () => {
    setDraftId(draftId + 1);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={wizard.pageTitle}
      hasCloseButton
      size="lg"
      className="max-h-[85vh] max-w-3xl"
      isScrollable="y"
      transparency="none"
      border
      borderColor="neutral"
      roundedSize="2xl"
    >
      {hasOpened && (
        <Suspense fallback={<DatabaseLoading />}>
          <ExperimentWizard
            key={draftId}
            initialFlagKey={initialFlagKey}
            onCancel={discard}
          />
        </Suspense>
      )}
    </Modal>
  );
};
