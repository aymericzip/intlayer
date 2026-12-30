import {
  PLAN_LIMITS,
  PLAN_NAMES,
  type PlanLimits,
} from '@intlayer/backend-contract/plans';
import { isSelfHosted } from '@utils/isSelfHosted';
import type { Plan } from '@/types/plan.types';

/**
 * Self-hosted deployments have no subscription: nothing is limited, and AI
 * runs on the projects' own AI configuration, never on credits.
 */
const SELF_HOSTED_LIMITS: PlanLimits = {
  monthlyAICredits: 0,
  hasSSO: true,
};

/**
 * What the plan of an organization grants. A plan that is not active grants
 * the free limits.
 */
export const getPlanDetails = (
  plan?: Pick<Plan, 'status' | 'type'>
): PlanLimits => {
  if (isSelfHosted()) return SELF_HOSTED_LIMITS;

  if (plan?.status !== 'active') return PLAN_LIMITS.FREE;

  return PLAN_LIMITS[plan.type];
};

/** Commercial name of the plan of an organization. */
export const getPlanName = (
  plan: Pick<Plan, 'type'> | null | undefined
): string => PLAN_NAMES[plan?.type ?? 'FREE'];
