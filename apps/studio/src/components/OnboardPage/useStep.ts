import { useParams, useSearch } from '@tanstack/react-router';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { formatOnboardUrl } from './formatOnboardUrl';
import { getPlanDetails } from './getPlanDetails';
import { getOnboardingSteps, type Steps } from './steps';

/** Position in the onboarding, and how to move from it. */
export const useStep = () => {
  const navigate = useLocalizedNavigate();
  const { step: stepParam } = useParams({ strict: false }) as { step?: string };
  const { origin, plan, period, ...otherParams } = useSearch({
    strict: false,
  }) as Record<string, string | undefined>;

  const details = getPlanDetails({ step: stepParam, plan, period });
  const steps = getOnboardingSteps(details.plan);
  const stepIndex = steps.indexOf(details.step);

  const getStepUrl = (step: Steps): string =>
    formatOnboardUrl({ ...details, origin, step, otherParams });

  const nextStep = steps.at(stepIndex + 1) ?? details.step;

  return {
    ...details,
    stepIndex,
    stepCount: steps.length,
    nextUrl: getStepUrl(nextStep),
    goNextStep: (options?: { replace?: boolean }) =>
      navigate({ to: getStepUrl(nextStep), ...options }),
    goToStep: (step: Steps, options?: { replace?: boolean }) =>
      navigate({ to: getStepUrl(step), ...options }),
  };
};
