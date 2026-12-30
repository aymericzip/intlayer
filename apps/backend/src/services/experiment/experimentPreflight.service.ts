import { getFlagContentVariant } from '@intlayer/core/flags';
import { AnalyticsRollupModel } from '@schemas/analyticsEvent.schema';
import { FlagModel } from '@schemas/flag.schema';
import { type FlagScope, findTargetVariantNames } from '@services/flag.service';
import { GenericError } from '@utils/errors';
import { getVisitorCondition } from '@utils/visitorFilter';
import type { ExperimentDocument } from '@/types/experiment.types';
import type { FlagDocument } from '@/types/flag.types';
import {
  assertFlagAvailable,
  type ExperimentInput,
  getExperimentInputIssues,
} from './experiment.service';
import {
  DEFAULT_BASELINE_RATE,
  getPrimaryGoal,
} from './experimentResults.service';
import { getRequiredSamplePerArm } from './experimentStatistics';

/** Days of traffic read to estimate the baseline and the duration. */
const BASELINE_WINDOW_DAYS = 14;

/** Check run before a launch. */
export type ExperimentPreflightData = {
  errors: { code: string; target?: string }[];
  warnings: { code: string; target?: string; locale?: string }[];
  /** Visitors per arm needed to detect `minimumDetectableEffect`. */
  requiredSample: number;
  estimatedDays: number | null;
};

/**
 * Page views and primary-goal conversions of the project over the last two
 * weeks: the baseline rate and the daily traffic.
 *
 * @param scope - Project environment.
 * @param goalKey - Primary goal of the experiment.
 */
const readTraffic = async (
  scope: FlagScope,
  goalKey: string | undefined
): Promise<{ pageViews: number; conversions: number }> => {
  const sinceDay = new Date(
    Date.now() - BASELINE_WINDOW_DAYS * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .slice(0, 10);
  const totals = await AnalyticsRollupModel.aggregate<{
    _id: string;
    count: number;
  }>([
    {
      $match: {
        projectId: scope.projectId,
        ...getVisitorCondition(),
        day: { $gte: sinceDay },
        $or: [
          { type: 'page_view' },
          { type: 'conversion', ...(goalKey ? { goal: goalKey } : {}) },
        ],
      },
    },
    { $group: { _id: '$type', count: { $sum: '$count' } } },
  ]);
  const getTotal = (type: string) =>
    totals.find((total) => total._id === type)?.count ?? 0;

  return {
    pageViews: getTotal('page_view'),
    conversions: getTotal('conversion'),
  };
};

/**
 * Checks an experiment before its launch (spec §3.4): the flag, the arms,
 * the variants of the linked content, and the sample it needs.
 *
 * - An arm whose value serves no variant on any linked target is an error
 *   (an unwanted A/A test); a variant missing on some targets is a warning.
 * - Another experiment running on the flag is an error.
 *
 * @param scope - Project environment.
 * @param input - Experiment to check.
 * @param experimentKey - Key of the experiment, to ignore itself.
 */
export const preflightExperiment = async (
  scope: FlagScope,
  input: ExperimentInput,
  experimentKey?: string
): Promise<ExperimentPreflightData> => {
  const errors: ExperimentPreflightData['errors'] = [];
  const warnings: ExperimentPreflightData['warnings'] = [];
  const flag: FlagDocument | null = await FlagModel.findOne({
    projectId: scope.projectId,
    environmentId: scope.environmentId,
    key: input.flagKey,
  });

  if (!flag) {
    errors.push({ code: 'FLAG_NOT_FOUND', target: input.flagKey });
  } else {
    errors.push(...getExperimentInputIssues(flag, input));

    if (!flag.isDeclared) {
      errors.push({ code: 'FLAG_NOT_DECLARED', target: flag.key });
    }

    try {
      await assertFlagAvailable(scope, {
        key: experimentKey ?? input.key ?? '',
        flagKey: input.flagKey,
      });
    } catch {
      errors.push({ code: 'FLAG_BUSY', target: flag.key });
    }

    const targets = [
      ...(flag.content?.dictionaries ?? []).map((name) => ({
        type: 'dictionary' as const,
        name,
      })),
      ...(flag.content?.tables ?? []).map((name) => ({
        type: 'table' as const,
        name,
      })),
    ];

    if (targets.length > 0) {
      const variantsByTarget = await Promise.all(
        targets.map(async (target) => ({
          target,
          variants: new Set(await findTargetVariantNames(scope, target)),
        }))
      );

      for (const arm of input.arms) {
        const variantName = getFlagContentVariant(flag.key, arm.value);

        // The default entry always exists
        if (variantName === undefined) continue;

        const missingTargets = variantsByTarget.filter(
          ({ variants }) => !variants.has(variantName)
        );

        if (missingTargets.length === variantsByTarget.length) {
          errors.push({ code: 'ARM_WITHOUT_VARIANT', target: variantName });
        } else {
          for (const { target } of missingTargets) {
            warnings.push({
              code: 'VARIANT_MISSING',
              target: `${target.name}:${variantName}`,
            });
          }
        }
      }
    }
  }

  const primaryGoal = getPrimaryGoal(input.goals);

  if (!primaryGoal) warnings.push({ code: 'NO_GOAL' });

  const traffic = await readTraffic(scope, primaryGoal?.key);
  const observedRate =
    traffic.pageViews > 0 ? traffic.conversions / traffic.pageViews : 0;
  const baselineRate =
    observedRate > 0 && observedRate < 1 ? observedRate : DEFAULT_BASELINE_RATE;
  const requiredSample = getRequiredSamplePerArm(
    baselineRate,
    input.minimumDetectableEffect > 0 ? input.minimumDetectableEffect : 0.1
  );
  const dailyParticipants =
    (traffic.pageViews / BASELINE_WINDOW_DAYS) *
    Math.min(Math.max(input.allocation, 0), 1);
  const estimatedDays =
    dailyParticipants > 0 && Number.isFinite(requiredSample)
      ? Math.ceil(
          (requiredSample * Math.max(input.arms.length, 2)) / dailyParticipants
        )
      : null;

  return {
    errors,
    warnings,
    requiredSample: Number.isFinite(requiredSample) ? requiredSample : 0,
    estimatedDays,
  };
};

/**
 * Check passed to `transitionExperiment`: throws when the preflight of an
 * experiment has errors.
 *
 * @param scope - Project environment.
 * @throws GenericError `EXPERIMENT_PREFLIGHT_FAILED`.
 */
export const createLaunchGuard =
  (scope: FlagScope) =>
  async (experiment: ExperimentDocument): Promise<void> => {
    const { errors } = await preflightExperiment(
      scope,
      experiment,
      experiment.key
    );

    if (errors.length > 0) {
      throw new GenericError('EXPERIMENT_PREFLIGHT_FAILED', {
        key: experiment.key,
        errors,
      });
    }
  };
