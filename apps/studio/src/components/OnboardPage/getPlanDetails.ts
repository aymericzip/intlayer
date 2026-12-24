import { Period, Plans } from '#components/PricingPage/data.content';
import { getOnboardingSteps, Steps } from './steps';

type RawPlanDetails = { step?: string; plan?: string; period?: string };

export type PlanDetails = { step: Steps; plan: Plans; period: Period };

/** Returns `value` when it is one of `values`, `fallback` otherwise. */
const toKnownValue = <Value extends string>(
  values: Value[],
  value: string | undefined,
  fallback: Value
): Value => values.find((knownValue) => knownValue === value) ?? fallback;

/**
 * Reads the onboarding URL. An unknown or removed step, such as the former
 * `password` one, starts again from the registration, which skips itself for
 * a signed-in user.
 */
export const getPlanDetails = (details: RawPlanDetails): PlanDetails => {
  const plan = toKnownValue(Object.values(Plans), details.plan, Plans.Free);

  return {
    step: toKnownValue(
      getOnboardingSteps(plan),
      details.step,
      Steps.Registration
    ),
    plan,
    period: toKnownValue(Object.values(Period), details.period, Period.Monthly),
  };
};
