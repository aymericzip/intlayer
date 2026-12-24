import { describe, expect, it } from 'bun:test';
import { Period, Plans } from '#components/PricingPage/data.content';
import { getPlanDetails } from './getPlanDetails';
import { getOnboardingSteps, Steps } from './steps';

describe('getOnboardingSteps', () => {
  it('asks for a payment on a paid plan only', () => {
    expect(getOnboardingSteps(Plans.Free, false)).not.toContain(Steps.Payment);
    expect(getOnboardingSteps(Plans.Premium, false)).toEqual([
      Steps.Registration,
      Steps.SetupOrganization,
      Steps.Payment,
      Steps.Confirmation,
    ]);
  });

  it('never asks for a payment on a self-hosted instance', () => {
    expect(getOnboardingSteps(Plans.Premium, true)).not.toContain(
      Steps.Payment
    );
  });
});

describe('getPlanDetails', () => {
  it('defaults to the free monthly plan', () => {
    expect(getPlanDetails({ step: Steps.SetupOrganization })).toEqual({
      step: Steps.SetupOrganization,
      plan: Plans.Free,
      period: Period.Monthly,
    });
  });

  it('keeps the period when the plan is missing', () => {
    expect(getPlanDetails({ period: Period.Yearly }).period).toBe(
      Period.Yearly
    );
  });

  it.each(['password', 'verify-email', 'unknown'])(
    'starts again from the registration for the "%s" step',
    (step) => {
      expect(getPlanDetails({ step }).step).toBe(Steps.Registration);
    }
  );
});
