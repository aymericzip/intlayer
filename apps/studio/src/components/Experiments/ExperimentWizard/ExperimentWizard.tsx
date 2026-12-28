import type { ExperimentPreflight } from '@intlayer/backend-contract/experiment';
import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  useAddExperiment,
  useGetFlags,
  usePreflightExperiment,
  useTransitionExperiment,
} from '@intlayer/design-system/api';
import { Button, MagneticButton } from '@intlayer/design-system/button';
import { ChevronLeft, ChevronRight } from '@intlayer/design-system/icons';
import { ModalActions } from '@intlayer/design-system/modal';
import { App_Dashboard_Experiment_Path } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, type FormEvent, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { ExperimentWizardSkeleton } from '../ExperimentSkeletons';
import {
  EMPTY_EXPERIMENT_DRAFT,
  EXPERIMENT_WIZARD_STEPS,
  type ExperimentDraft,
  type ExperimentWizardStep,
  getDefaultArms,
  getDraftErrors,
  getFlagValues,
  getLastReachableStepIndex,
  toExperimentBody,
} from '../utils/experimentUtils';
import { ArmsStep } from './ArmsStep';
import { AudienceStep } from './AudienceStep';
import { GoalsStep } from './GoalsStep';
import { ReviewStep } from './ReviewStep';
import { TargetStep } from './TargetStep';
import { WizardStepper } from './WizardStepper';

type ExperimentWizardProps = {
  /** Flag preselected from the dictionary or table page. */
  initialFlagKey?: string;
  /** Discards the draft and closes the wizard. */
  onCancel: () => void;
};

type ExperimentWizardFormProps = ExperimentWizardProps & {
  flags: FlagAPI[];
};

/** Draft starting on the preselected flag, with its values as arms. */
const getInitialDraft = (
  flags: FlagAPI[],
  initialFlagKey: string | undefined
): ExperimentDraft => {
  const flag = flags.find((candidate) => candidate.key === initialFlagKey);

  if (!flag) return EMPTY_EXPERIMENT_DRAFT;

  return {
    ...EMPTY_EXPERIMENT_DRAFT,
    flagKey: flag.key,
    arms: getDefaultArms(getFlagValues(flag), flag.value),
  };
};

/** Steps of the wizard, once the flags are loaded. */
const ExperimentWizardForm: FC<ExperimentWizardFormProps> = ({
  flags,
  initialFlagKey,
  onCancel,
}) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const navigate = useLocalizedNavigate();
  const addExperiment = useAddExperiment();
  const { track } = useTracker();
  const transitionExperiment = useTransitionExperiment();
  const preflightExperiment = usePreflightExperiment();
  const [draft, setDraft] = useState<ExperimentDraft>(() =>
    getInitialDraft(flags, initialFlagKey)
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [areErrorsShown, setAreErrorsShown] = useState(false);
  const [preflight, setPreflight] = useState<ExperimentPreflight>();
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const step: ExperimentWizardStep = EXPERIMENT_WIZARD_STEPS[stepIndex];
  const selectedFlag = flags.find((flag) => flag.key === draft.flagKey);
  const errors = getDraftErrors(draft, step);
  const hasBlockingError = (preflight?.errors.length ?? 0) > 0;
  const isSaving = addExperiment.isPending || transitionExperiment.isPending;

  const stepDescriptions = {
    target: wizard.target.hint,
    arms: wizard.arms.hint,
    audience: wizard.audience.hint,
    goals: wizard.goals.hint,
    review: wizard.review.hint,
  };

  // A new step starts at its description, for the scroll and screen readers
  useEffect(() => {
    if (stepIndex > 0) descriptionRef.current?.focus();
  }, [stepIndex]);

  const runPreflight = () => {
    setPreflight(undefined);
    preflightExperiment.mutate(toExperimentBody(draft), {
      onSuccess: ({ data }) => setPreflight(data ?? undefined),
    });
  };

  /** The backend checks the draft each time the review step opens. */
  const openStep = (nextStepIndex: number) => {
    if (EXPERIMENT_WIZARD_STEPS[nextStepIndex] === 'review') runPreflight();

    setAreErrorsShown(false);
    setStepIndex(nextStepIndex);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The modal is a portal: the page around it may hold a form
    event.stopPropagation();

    if (step === 'review') return;

    if (errors.length > 0) {
      setAreErrorsShown(true);
      return;
    }

    openStep(stepIndex + 1);
  };

  const save = (shouldStart: boolean) => {
    addExperiment.mutate(toExperimentBody(draft), {
      onSuccess: ({ data }) => {
        if (!data) return;

        const open = () =>
          navigate({
            to: App_Dashboard_Experiment_Path,
            params: { experimentKey: data.key },
          });

        if (!shouldStart) return open();

        transitionExperiment.mutate(
          { experimentKey: data.key, transition: 'start' },
          {
            onSuccess: () => track('experiment_start'),
            onSettled: open,
          }
        );
      },
    });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex max-h-[75dvh] min-h-0 flex-1 flex-col"
    >
      <ScrollFade className="flex min-h-0 flex-1 flex-col gap-6 px-6 py-4">
        <WizardStepper
          stepIndex={stepIndex}
          lastReachableStepIndex={getLastReachableStepIndex(draft)}
          onSelect={openStep}
        />

        <SlideTransition
          stepKey={step}
          stepIndex={stepIndex}
          className="flex flex-col gap-6"
        >
          <p
            ref={descriptionRef}
            tabIndex={-1}
            className="scroll-mt-20 text-sm text-neutral outline-none"
          >
            {stepDescriptions[step]}
          </p>

          {step === 'target' && (
            <TargetStep draft={draft} flags={flags} onChange={setDraft} />
          )}
          {step === 'arms' && (
            <ArmsStep draft={draft} flag={selectedFlag} onChange={setDraft} />
          )}
          {step === 'audience' && (
            <AudienceStep draft={draft} onChange={setDraft} />
          )}
          {step === 'goals' && <GoalsStep draft={draft} onChange={setDraft} />}
          {step === 'review' && (
            <ReviewStep
              draft={draft}
              preflight={preflight}
              hasPreflightFailed={preflightExperiment.isError}
              onRetryPreflight={runPreflight}
            />
          )}
        </SlideTransition>
      </ScrollFade>

      <ModalActions
        hasCancelButton={stepIndex === 0}
        onCancel={onCancel}
        className="mt-0 p-6"
      >
        {areErrorsShown && errors.length > 0 && (
          <ul
            className="order-first me-auto text-xs font-medium text-error"
            role="alert"
          >
            {errors.map((error) => (
              <li key={error}>{wizard.errors[error]}</li>
            ))}
          </ul>
        )}
        {stepIndex > 0 && (
          <Button
            variant="outline"
            color="text"
            label={wizard.back.value}
            Icon={ChevronLeft}
            disabled={isSaving}
            onClick={() => openStep(stepIndex - 1)}
          >
            {wizard.back}
          </Button>
        )}
        {step !== 'review' ? (
          <MagneticButton
            type="submit"
            color="text"
            label={wizard.next.value}
            IconRight={ChevronRight}
            disabled={flags.length === 0}
          >
            {wizard.next}
          </MagneticButton>
        ) : (
          <>
            <Button
              variant="outline"
              color="text"
              label={wizard.saveDraft.value}
              disabled={isSaving}
              isLoading={isSaving}
              onClick={() => save(false)}
            >
              {wizard.saveDraft}
            </Button>
            <MagneticButton
              color="text"
              label={wizard.launch.value}
              disabled={isSaving || !preflight || hasBlockingError}
              isLoading={isSaving}
              onClick={() => save(true)}
            >
              {wizard.launch}
            </MagneticButton>
          </>
        )}
      </ModalActions>
    </form>
  );
};

/** Creation of an experiment in five steps: target, arms, audience, goals, review. */
export const ExperimentWizard: FC<ExperimentWizardProps> = (props) => {
  const flagsQuery = useGetFlags();

  if (flagsQuery.isPending) return <ExperimentWizardSkeleton />;

  if (flagsQuery.isError) {
    return <PageError onRetry={() => flagsQuery.refetch()} />;
  }

  return (
    <ExperimentWizardForm
      flags={(flagsQuery.data?.data ?? []).filter(
        (flag) => flag.isDeclared || flag.kind === 'content'
      )}
      {...props}
    />
  );
};
