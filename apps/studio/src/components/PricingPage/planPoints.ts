import {
  PLAN_LIMITS,
  type PlanLimits,
  type PlanType,
} from '@intlayer/backend-contract/plans';
import { number } from 'intlayer/format';

/** Plans whose limits the pricing page shows. */
export type LimitedPlan = 'free' | 'premium' | 'enterprise' | 'lifetime';

const PLAN_TYPES = {
  free: 'FREE',
  premium: 'PREMIUM',
  enterprise: 'ENTERPRISE',
  lifetime: 'LIFETIME',
} as const satisfies Record<LimitedPlan, PlanType>;

/** Limits shown as a value, in the order of the page. */
export const PLAN_LIMIT_KEYS = [
  'projects',
  'users',
  'storage',
  'experiments',
  'liveServers',
  'aiCredits',
] as const;

export type PlanLimitKey = (typeof PLAN_LIMIT_KEYS)[number];

/** Limits enforced by the backend for a plan of the pricing page. */
export const getPlanLimits = (plan: LimitedPlan): PlanLimits =>
  PLAN_LIMITS[PLAN_TYPES[plan]];

/** Formats a size in megabytes, in gigabytes from 1000. */
const formatStorage = (megabytes: number, locale: string): string => {
  const isGigabyte = megabytes >= 1000;

  return number(isGigabyte ? megabytes / 1000 : megabytes, {
    locale,
    style: 'unit',
    unit: isGigabyte ? 'gigabyte' : 'megabyte',
  });
};

/**
 * Text of a limit, `undefined` when the plan has none.
 *
 * @param plan - Plan of the pricing page.
 * @param key - Limit to read.
 * @param locale - Locale of the numbers.
 */
export const formatPlanLimit = (
  plan: LimitedPlan,
  key: PlanLimitKey,
  locale: string
): string | undefined => {
  const limits = getPlanLimits(plan);

  if (key === 'storage') {
    return limits.totalStorage === undefined
      ? undefined
      : formatStorage(limits.totalStorage, locale);
  }

  const value = {
    projects: limits.numberOfProjects,
    users: limits.numberOfOrganizationUsers,
    experiments: limits.numberOfActiveExperiments,
    liveServers: limits.numberOfLiveServers,
    aiCredits: limits.monthlyAICredits,
  }[key];

  return value === undefined ? undefined : number(value, { locale });
};
