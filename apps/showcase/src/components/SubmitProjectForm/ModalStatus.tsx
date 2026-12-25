import { FormButton } from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { StatusIcon } from '#components/StatusIcon';
import { StepList, type StepStatus } from '#components/StepList';
import type { AllStep } from './useProjectSubmit';

interface ModalStatusProps {
  submitStep: AllStep | null;
  submitError: string | null;
  onClose: () => void;
  onRetry: () => void;
  onSuccess: () => void;
}

// Ordered list used to determine which steps are done vs pending
const STEP_ORDER: AllStep[] = [
  'START',
  'SCANNING_START',
  'SCANNING_SUCCESS',
  'VERIFY_GITHUB_START',
  'VERIFY_GITHUB_SUCCESS',
  'SCREENSHOT_START',
  'SCREENSHOT_SUCCESS',
  'SUCCESS',
];

export const getStepStatus = (
  current: AllStep | null,
  isError: boolean,
  startStep: AllStep,
  doneStep: AllStep
): StepStatus => {
  if (!current) return 'pending';

  const currentIdx = STEP_ORDER.indexOf(current);
  const startIdx = STEP_ORDER.indexOf(startStep);
  const doneIdx = STEP_ORDER.indexOf(doneStep);

  if (isError && currentIdx >= startIdx && currentIdx < doneIdx) return 'error';
  if (currentIdx >= doneIdx) return 'done';
  if (currentIdx >= startIdx) return 'active';
  return 'pending';
};

export const ModalStatus: FC<ModalStatusProps> = ({
  submitStep,
  submitError,
  onClose,
  onRetry,
  onSuccess,
}) => {
  const content = useIntlayer('submit-project-form');
  const isError = !!submitError || submitStep === 'ERROR';

  const visualSteps: {
    label: string;
    start: AllStep;
    done: AllStep;
  }[] = [
    {
      label: content.modal.steps.submit.value,
      start: 'START',
      done: 'SCANNING_START',
    },
    {
      label: content.modal.steps.verifyBundle.value,
      start: 'SCANNING_START',
      done: 'SCANNING_SUCCESS',
    },
    {
      label: content.modal.steps.verifyGithub.value,
      start: 'VERIFY_GITHUB_START',
      done: 'VERIFY_GITHUB_SUCCESS',
    },
    {
      label: content.modal.steps.screenshotAndSave.value,
      start: 'SCREENSHOT_START',
      done: 'SUCCESS',
    },
  ];

  const isSuccess = submitStep === 'SUCCESS';
  const title = isSuccess
    ? content.modal.successTitle
    : isError
      ? content.modal.errorTitle
      : content.modal.title;

  return (
    <Modal
      isOpen={Boolean(submitStep || submitError)}
      onClose={onClose}
      title={title}
      description={isSuccess ? content.modal.successMessage : submitError}
      disableScroll={false}
      padding="md"
    >
      {isSuccess ? (
        <>
          <StatusIcon status="success" />
          <ModalActions hasCancelButton={false}>
            <FormButton
              type="submit"
              color="text"
              onClick={onSuccess}
              label={content.modal.viewProjectButton.value}
            >
              {content.modal.viewProjectButton}
            </FormButton>
          </ModalActions>
        </>
      ) : isError ? (
        <>
          <StatusIcon status="error" />
          <ModalActions hasCancelButton={false}>
            <FormButton
              type="submit"
              color="text"
              onClick={onRetry}
              label={content.modal.closeButton.value}
            >
              {content.modal.closeButton}
            </FormButton>
          </ModalActions>
        </>
      ) : (
        <StepList
          steps={visualSteps.map(({ label, start, done }) => ({
            id: start,
            label,
            status: getStepStatus(submitStep, isError, start, done),
          }))}
        />
      )}
    </Modal>
  );
};
