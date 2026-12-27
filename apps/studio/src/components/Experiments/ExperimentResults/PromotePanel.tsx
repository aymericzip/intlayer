import type {
  ExperimentAPI,
  ExperimentArm,
} from '@intlayer/backend-contract/experiment';
import { usePromoteExperiment } from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { CircleCheck as CheckCircle2 } from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PermissionButton } from '#components/Database/PermissionButton';
import { ExperimentCard } from '../ExperimentCard';
import { formatArmValue } from '../utils/experimentUtils';

type PromotePanelProps = {
  experiment: ExperimentAPI;
  /** Arm that wins the verdict, if any. */
  winnerValue: ExperimentArm['value'] | undefined;
};

/**
 * Two-step promotion: live (the flag serves the winner at once, reversible),
 * then permanent (the winner becomes the default content). Hidden until an arm
 * wins: there is nothing to promote before.
 */
export const PromotePanel: FC<PromotePanelProps> = ({
  experiment,
  winnerValue: verdictWinnerValue,
}) => {
  const { results } = useIntlayer('experiments-dashboard');
  const { promote } = results;
  const promoteMutation = usePromoteExperiment();
  const [pendingStep, setPendingStep] = useState<'live' | 'content' | null>(
    null
  );
  const [keepVariant, setKeepVariant] = useState(false);

  const winnerValue = experiment.winnerValue ?? verdictWinnerValue;
  const isLivePromoted = Boolean(experiment.promotion?.liveAt);
  const isContentPromoted = Boolean(experiment.promotion?.contentAt);

  const promotionIssues = promoteMutation.data?.data?.promotionIssues ?? [];

  if (
    winnerValue === undefined ||
    experiment.status === 'draft' ||
    experiment.status === 'archived'
  ) {
    return null;
  }

  const confirm = () => {
    if (!pendingStep) return;

    promoteMutation.mutate(
      {
        experimentKey: experiment.key,
        step: pendingStep,
        winnerValue,
        ...(pendingStep === 'content' && { keepVariant }),
      },
      { onSettled: () => setPendingStep(null) }
    );
  };

  const steps: {
    step: 'live' | 'content';
    label: string;
    hint: ReactNode;
    doneLabel: ReactNode;
    isDone: boolean;
    isDisabled: boolean;
  }[] = [
    {
      step: 'live',
      label: promote.live.value,
      hint: promote.liveHint,
      doneLabel: promote.liveDone,
      isDone: isLivePromoted,
      isDisabled: false,
    },
    {
      step: 'content',
      label: promote.content.value,
      hint: promote.contentHint,
      doneLabel: promote.contentDone,
      isDone: isContentPromoted,
      isDisabled: !isLivePromoted,
    },
  ];

  return (
    <ExperimentCard
      title={promote.title}
      description={
        <>
          {promote.winner}:{' '}
          <code dir="ltr" className="text-text">
            {formatArmValue(winnerValue)}
          </code>
        </>
      }
    >
      <ol className="divide-y divide-neutral/15">
        {steps.map(({ step, label, hint, doneLabel, isDone, isDisabled }) => (
          <li
            key={step}
            className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-4 first:pt-0 last:pb-0"
          >
            <p className="max-w-xl min-w-60 flex-1 text-sm text-text/80">
              {hint}
            </p>
            {isDone ? (
              <span className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="size-4" aria-hidden />
                {doneLabel}
              </span>
            ) : (
              <PermissionButton
                permission="experiment:admin"
                color="text"
                variant={step === 'live' ? 'default' : 'outline'}
                label={label}
                disabled={isDisabled}
                onClick={() => setPendingStep(step)}
              >
                {label}
              </PermissionButton>
            )}
          </li>
        ))}
      </ol>

      {promotionIssues.length > 0 && (
        <div role="alert" className="flex flex-col gap-2 text-sm">
          <p className="text-error">{promote.issues}</p>
          <ul className="list-disc ps-5 text-text/80">
            {promotionIssues.map(({ type, name, recordId, reason }) => (
              <li key={`${type}:${name}:${recordId ?? ''}`}>
                <code dir="ltr">{recordId ? `${name}/${recordId}` : name}</code>
                : {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmModal
        isOpen={pendingStep !== null}
        onClose={() => setPendingStep(null)}
        onConfirm={confirm}
        title={pendingStep === 'content' ? promote.content : promote.live}
        confirmLabel={
          pendingStep === 'content' ? promote.content.value : promote.live.value
        }
        isLoading={promoteMutation.isPending}
      >
        <p className="text-sm text-neutral">
          {pendingStep === 'content' ? promote.contentHint : promote.liveHint}
        </p>
        {pendingStep === 'content' && (
          <Checkbox
            name="promote-keep-variant"
            label={promote.keepVariant}
            checked={keepVariant}
            onChange={(event) => setKeepVariant(event.target.checked)}
          />
        )}
      </ConfirmModal>
    </ExperimentCard>
  );
};
