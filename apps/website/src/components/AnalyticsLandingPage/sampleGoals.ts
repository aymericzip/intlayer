import type { SiteGoal } from './sampleAudience';
import { getNoise } from './sampleDayWeight';

/** Versions compared by the sample experiment, the original first. */
export const GOAL_ARMS = ['default', 'short_copy'] as const;

export type GoalArm = (typeof GOAL_ARMS)[number];

/** Visitors who took part, by version. */
export const ARM_VISITORS: Record<GoalArm, number> = {
  default: 4820,
  short_copy: 4796,
};

/** Fictional visitors who reached each goal, by version. */
export const ARM_GOALS: Record<SiteGoal, Record<GoalArm, number>> = {
  cta_click: { default: 916, short_copy: 1132 },
  signup: { default: 376, short_copy: 456 },
  purchase: { default: 111, short_copy: 97 },
};

export const EXPERIMENT_DAY_COUNT = 14;

/** Share of the visitors of a version who reached a goal. */
export const getGoalRate = (goal: SiteGoal, arm: GoalArm): number =>
  ARM_GOALS[goal][arm] / ARM_VISITORS[arm];

/** Relative difference of the new version: 0.2 when it does 20 % better. */
export const getGoalLift = (goal: SiteGoal): number =>
  getGoalRate(goal, 'short_copy') / getGoalRate(goal, 'default') - 1;

/** Rate since the first day, one point per day, settling on the final one. */
export const getGoalRateHistory = (goal: SiteGoal, arm: GoalArm): number[] => {
  const finalRate = getGoalRate(goal, arm);
  const seed = goal.length * 7 + arm.length * 3;

  return Array.from({ length: EXPERIMENT_DAY_COUNT }, (_, day) => {
    const daysLeft = EXPERIMENT_DAY_COUNT - 1 - day;
    const spread = (0.3 * daysLeft) / EXPERIMENT_DAY_COUNT / (1 + day * 0.35);

    return finalRate * (1 + (getNoise(seed + day) - 0.5) * 2 * spread);
  });
};
