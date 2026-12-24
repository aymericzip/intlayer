import { Plans } from '#components/PricingPage/data.content';
import { IS_SELF_HOSTED } from '#utils/selfHosted';

export enum Steps {
  Registration = 'registration',
  SetupOrganization = 'setup-organization',
  Payment = 'payment',
  Confirmation = 'confirmation',
}

/**
 * Steps of the onboarding, in order. A free plan has nothing to pay, and
 * self-hosted instances have no billing.
 */
export const getOnboardingSteps = (
  plan: Plans,
  isSelfHosted: boolean = IS_SELF_HOSTED
): Steps[] => [
  Steps.Registration,
  Steps.SetupOrganization,
  ...(plan === Plans.Free || isSelfHosted ? [] : [Steps.Payment]),
  Steps.Confirmation,
];
