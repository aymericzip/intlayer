import { FormButton } from '@intlayer/design-system/form';
import { Loader } from '@intlayer/design-system/loader';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { StatusIcon } from '#components/StatusIcon';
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

type StepStatus = 'pending' | 'active' | 'done' | 'error';

function getStepStatus(
  current: AllStep | null,
  isError: boolean,
  startStep: AllStep,
  doneStep: AllStep
): StepStatus {
  if (!current) return 'pending';

  const currentIdx = STEP_ORDER.indexOf(current);
  const startIdx = STEP_ORDER.indexOf(startStep);
  const doneIdx = STEP_ORDER.indexOf(doneStep);

  if (isError && currentIdx >= startIdx && currentIdx < doneIdx) return 'error';
  if (currentIdx >= doneIdx) return 'done';
  if (currentIdx >= startIdx) return 'active';
  return 'pending';
}

const StepIcon: FC<{ status: StepStatus }> = ({ status }) => {
  if (status === 'done')
    return <CheckCircle2 className="size-5 shrink-0 text-success" />;

  if (status === 'active')
    return <Loader isLoading className="size-5 flex-initial shrink-0" />;

  if (status === 'error')
    return <XCircle className="size-5 shrink-0 text-error" />;

  return <Circle className="size-5 shrink-0 text-neutral/30" />;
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

  if (!submitStep && !submitError) return null;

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
      isOpen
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
              label={content.modal.goToDashboardButton.value}
            >
              {content.modal.goToDashboardButton}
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
        <ol className="mt-2 w-full space-y-3">
          {visualSteps.map((step) => {
            const status = getStepStatus(
              submitStep,
              isError,
              step.start,
              step.done
            );
            return (
              <li
                key={step.start}
                className={`flex items-center gap-3 text-sm ${
                  status === 'pending'
                    ? 'text-neutral/40'
                    : status === 'error'
                      ? 'text-error'
                      : 'text-text'
                }`}
              >
                <StepIcon status={status} />
                <span>{step.label}</span>
              </li>
            );
          })}
        </ol>
      )}
    </Modal>
  );
};
