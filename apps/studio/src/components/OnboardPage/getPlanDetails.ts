import { Period, Plans } from '#components/PricingPage/data.content';
import { Steps } from './steps';

/**
 * Returns `value` when it is one of the enum's values, `fallback` otherwise,
 * so an unknown URL segment never leaves the onboarding flow empty.
 */
const toEnumValue = <EnumValue extends string>(
  enumObject: Record<string, EnumValue>,
  value: string | undefined,
  fallback: EnumValue
): EnumValue =>
  (Object.values(enumObject) as string[]).includes(value ?? '')
    ? (value as EnumValue)
    : fallback;

export const getPlanDetails = (details: string[]) => {
  const [step, plan, period] = details ?? [];

  return {
    step: toEnumValue(Steps, step, Steps.Registration),
    plan: toEnumValue(Plans, plan, Plans.Free),
    period: toEnumValue(Period, period, Period.Monthly),
  };
};
