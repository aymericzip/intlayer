import { AnalyticsRollupModel } from '@schemas/analyticsEvent.schema';
import {
  AnalyticsExperimentGoalModel,
  AnalyticsExperimentParticipantModel,
} from '@schemas/analyticsExperiment.schema';
import type { FlagScope } from '@services/flag.service';
import type { Types } from 'mongoose';
import type { Experiment, ExperimentGoalData } from '@/types/experiment.types';
import { EXPERIMENT_NODE_TYPE } from './experimentParticipation.service';
import {
  compareWithControl,
  getRequiredSamplePerArm,
  getSampleRatioMismatchPValue,
} from './experimentStatistics';

/** Baseline conversion rate used until the control has enough data. */
export const DEFAULT_BASELINE_RATE = 0.05;

/** Visitors of the control below which its observed rate is not trusted. */
const MINIMUM_CONTROL_SAMPLE = 100;

/** Probability above which an arm is declared the winner. */
const WINNER_PROBABILITY = 0.95;

/** Expected loss (relative to the control rate) accepted for a winner. */
const MAXIMUM_EXPECTED_LOSS = 0.01;

/** p-value under which the split is reported as a sample ratio mismatch. */
const SAMPLE_RATIO_MISMATCH_THRESHOLD = 0.001;

/** Exposures and conversions of one arm. */
type ArmCounts = { exposed: number; conversions: number };

/** Statistics of one arm, as the contract returns them. */
export type ArmResult = ArmCounts & {
  value: Experiment['arms'][number]['value'];
  isControl: boolean;
  rate: number;
  lift: number | null;
  liftInterval: [number, number] | null;
  probabilityBest: number;
  expectedLoss: number;
};

/** Computed results of an experiment. */
export type ExperimentResultsData = {
  experimentKey: string;
  arms: ArmResult[];
  daily: {
    date: string;
    arms: Record<string, { exposed: number; conversions: number }>;
  }[];
  segments: {
    dimension: 'locale' | 'country' | 'device' | 'revision';
    segment: string;
    arms: ArmResult[];
  }[];
  verdict: {
    state: 'collecting' | 'winner' | 'no-difference' | 'inconclusive';
    winnerValue?: Experiment['arms'][number]['value'];
    remainingSample: number;
  };
  sampleRatioMismatch: { detected: boolean; pValue: number };
  contentChanged: { detected: boolean; targets: string[] };
  computedAt: Date;
};

/** One row read from the analytics counters. */
export type ExperimentCounterRow = {
  day: string;
  variant: string;
  locale?: string;
  count: number;
};

/**
 * Primary goal of an experiment: the one marked primary, else the first.
 *
 * @param goals - Goals of the experiment.
 */
export const getPrimaryGoal = (
  goals: ExperimentGoalData[]
): ExperimentGoalData | undefined =>
  goals.find((goal) => goal.isPrimary) ?? goals[0];

/** `YYYY-MM-DD` of a date, in UTC. */
const toDay = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Statistics of each arm, compared with the control.
 *
 * @param experiment - Arms of the experiment.
 * @param countsByArm - Exposures and conversions, by arm value.
 */
export const computeArmResults = (
  experiment: Pick<Experiment, 'arms'>,
  countsByArm: Map<string, ArmCounts>
): ArmResult[] => {
  const getCounts = (value: Experiment['arms'][number]['value']): ArmCounts =>
    countsByArm.get(String(value)) ?? { exposed: 0, conversions: 0 };
  const control =
    experiment.arms.find((arm) => arm.isControl) ?? experiment.arms[0];
  const controlCounts = control
    ? getCounts(control.value)
    : { exposed: 0, conversions: 0 };
  const comparisons = experiment.arms.map((arm) =>
    arm === control
      ? undefined
      : compareWithControl(getCounts(arm.value), controlCounts)
  );
  const bestOtherProbability = Math.max(
    0,
    ...comparisons.map((comparison) => comparison?.probabilityBetter ?? 0)
  );

  return experiment.arms.map((arm, index) => {
    const counts = getCounts(arm.value);
    const comparison = comparisons[index];

    return {
      value: arm.value,
      isControl: arm === control,
      ...counts,
      rate: counts.exposed > 0 ? counts.conversions / counts.exposed : 0,
      lift: comparison?.lift ?? null,
      liftInterval: comparison?.liftInterval ?? null,
      probabilityBest: comparison
        ? comparison.probabilityBetter
        : 1 - bestOtherProbability,
      expectedLoss: comparison?.expectedLoss ?? 0,
    };
  });
};

/**
 * Verdict of an experiment (spec §6.4): a winner needs the sample, a
 * probability of 95 % and an expected loss under 1 % of the control rate.
 * Never applied automatically.
 *
 * @param arms - Statistics of the arms.
 * @param requiredSample - Visitors needed per arm.
 * @param minimumDetectableEffect - Smallest relative lift that matters.
 * @param hasSampleRatioMismatch - Whether the split is broken: no verdict then.
 */
export const getVerdict = (
  arms: ArmResult[],
  requiredSample: number,
  minimumDetectableEffect: number,
  hasSampleRatioMismatch: boolean
): ExperimentResultsData['verdict'] => {
  const smallestArm = Math.min(...arms.map((arm) => arm.exposed));
  const remainingSample = Number.isFinite(requiredSample)
    ? Math.max(0, requiredSample - smallestArm)
    : 0;

  if (remainingSample > 0 || hasSampleRatioMismatch || arms.length < 2) {
    return { state: 'collecting', remainingSample };
  }

  const variants = arms.filter((arm) => !arm.isControl);
  const bestVariant = [...variants].sort(
    (first, second) => second.probabilityBest - first.probabilityBest
  )[0];
  const control = arms.find((arm) => arm.isControl);

  if (
    bestVariant &&
    bestVariant.probabilityBest >= WINNER_PROBABILITY &&
    bestVariant.expectedLoss < MAXIMUM_EXPECTED_LOSS
  ) {
    return { state: 'winner', winnerValue: bestVariant.value, remainingSample };
  }
  if (control && control.probabilityBest >= WINNER_PROBABILITY) {
    return { state: 'winner', winnerValue: control.value, remainingSample };
  }

  const isWithinEffect = variants.every(
    (arm) =>
      arm.liftInterval !== null &&
      arm.liftInterval[0] > -minimumDetectableEffect &&
      arm.liftInterval[1] < minimumDetectableEffect
  );

  return {
    state: isWithinEffect ? 'no-difference' : 'inconclusive',
    remainingSample,
  };
};

/** Day filter from the start of the experiment. */
const getStartFilter = (experiment: Pick<Experiment, 'startedAt'>) =>
  experiment.startedAt ? { day: { $gte: toDay(experiment.startedAt) } } : {};

/** Groups counter rows by day, arm and locale. */
const projectCounterRow = {
  $project: {
    _id: 0,
    day: '$_id.day',
    variant: '$_id.variant',
    locale: '$_id.locale',
    count: 1,
  },
};

/**
 * Exposures of an experiment by day, arm and locale: the page views of each
 * arm (recorded by the SDK). Without them (older SDK), the busiest content
 * node of each group stands for the visitors who saw the arm, so a
 * dictionary with five fields is not counted five times.
 *
 * @param projectId - Project of the experiment.
 * @param experiment - Key and start of the experiment.
 */
const readExposureRows = async (
  projectId: Types.ObjectId,
  experiment: Pick<Experiment, 'key' | 'startedAt'>
): Promise<ExperimentCounterRow[]> =>
  await AnalyticsRollupModel.aggregate<ExperimentCounterRow>([
    {
      $match: {
        projectId,
        type: 'content_exposure',
        experimentKey: experiment.key,
        variant: { $ne: null },
        ...getStartFilter(experiment),
      },
    },
    {
      $group: {
        _id: { day: '$day', variant: '$variant', locale: '$locale' },
        pageViews: {
          $sum: {
            $cond: [{ $eq: ['$nodeType', EXPERIMENT_NODE_TYPE] }, '$count', 0],
          },
        },
        busiestNode: {
          $max: {
            $cond: [{ $eq: ['$nodeType', EXPERIMENT_NODE_TYPE] }, 0, '$count'],
          },
        },
      },
    },
    {
      $set: {
        count: {
          $cond: [{ $gt: ['$pageViews', 0] }, '$pageViews', '$busiestNode'],
        },
      },
    },
    projectCounterRow,
  ]);

/**
 * Regular expression of a page goal pattern: `*` matches any run of
 * characters, the rest is literal and the whole pathname must match.
 *
 * @param urlPattern - Pattern such as `/thank-you` or `/checkout/*`.
 */
export const urlPatternToRegExp = (urlPattern: string): RegExp =>
  new RegExp(
    `^${urlPattern
      .split('*')
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`
  );

/**
 * Page goal of an experiment by day, arm and locale: the views of the
 * matching pages by the visitors of each arm.
 *
 * @param projectId - Project of the experiment.
 * @param experiment - Key and start of the experiment.
 * @param urlPattern - Pages that count as the goal.
 */
const readPageGoalRows = async (
  projectId: Types.ObjectId,
  experiment: Pick<Experiment, 'key' | 'startedAt'>,
  urlPattern: string
): Promise<ExperimentCounterRow[]> =>
  await AnalyticsRollupModel.aggregate<ExperimentCounterRow>([
    {
      $match: {
        projectId,
        type: 'content_exposure',
        nodeType: EXPERIMENT_NODE_TYPE,
        experimentKey: experiment.key,
        variant: { $ne: null },
        url: urlPatternToRegExp(urlPattern),
        ...getStartFilter(experiment),
      },
    },
    {
      $group: {
        _id: { day: '$day', variant: '$variant', locale: '$locale' },
        count: { $sum: '$count' },
      },
    },
    projectCounterRow,
  ]);

/**
 * Conversions of an experiment by day, arm and locale, for one goal.
 *
 * @param projectId - Project of the experiment.
 * @param experiment - Key and start of the experiment.
 * @param goalKey - Goal counted; every goal when undefined.
 */
const readConversionRows = async (
  projectId: Types.ObjectId,
  experiment: Pick<Experiment, 'key' | 'startedAt'>,
  goalKey: string | undefined
): Promise<ExperimentCounterRow[]> =>
  await AnalyticsRollupModel.aggregate<ExperimentCounterRow>([
    {
      $match: {
        projectId,
        type: 'conversion',
        experimentKey: experiment.key,
        variant: { $ne: null },
        ...(goalKey ? { goal: goalKey } : {}),
        ...(experiment.startedAt
          ? { day: { $gte: toDay(experiment.startedAt) } }
          : {}),
      },
    },
    {
      $group: {
        _id: { day: '$day', variant: '$variant', locale: '$locale' },
        count: { $sum: '$count' },
      },
    },
    {
      $project: {
        _id: 0,
        day: '$_id.day',
        variant: '$_id.variant',
        locale: '$_id.locale',
        count: 1,
      },
    },
  ]);

/** `YYYY-MM-DD` of a date field, in UTC, inside an aggregation. */
const toDayExpression = (field: string) => ({
  $dateToString: { format: '%Y-%m-%d', date: field, timezone: 'UTC' },
});

/**
 * Participants of an experiment by day of entry, arm and locale: each visitor
 * counts once, however many pages it views.
 *
 * @param projectId - Project of the experiment.
 * @param experiment - Key and start of the experiment.
 */
const readParticipantRows = async (
  projectId: Types.ObjectId,
  experiment: Pick<Experiment, 'key' | 'startedAt'>
): Promise<ExperimentCounterRow[]> =>
  await AnalyticsExperimentParticipantModel.aggregate<ExperimentCounterRow>([
    {
      $match: {
        projectId,
        experimentKey: experiment.key,
        ...(experiment.startedAt
          ? { firstExposedAt: { $gte: experiment.startedAt } }
          : {}),
      },
    },
    {
      $group: {
        _id: {
          day: toDayExpression('$firstExposedAt'),
          variant: '$variant',
          locale: '$locale',
        },
        count: { $sum: 1 },
      },
    },
    projectCounterRow,
  ]);

/**
 * Participants who reached a goal, by day of the first time, arm and locale:
 * a visitor converting twice, or visiting two matching pages, counts once.
 *
 * @param projectId - Project of the experiment.
 * @param experiment - Key and start of the experiment.
 * @param goal - Goal counted; every `track()` goal when undefined.
 */
const readParticipantGoalRows = async (
  projectId: Types.ObjectId,
  experiment: Pick<Experiment, 'key' | 'startedAt'>,
  goal: ExperimentGoalData | undefined
): Promise<ExperimentCounterRow[]> =>
  await AnalyticsExperimentGoalModel.aggregate<ExperimentCounterRow>([
    {
      $match: {
        projectId,
        experimentKey: experiment.key,
        ...(goal?.kind === 'page' && goal.urlPattern
          ? { kind: 'page', name: urlPatternToRegExp(goal.urlPattern) }
          : { kind: 'event', ...(goal ? { name: goal.key } : {}) }),
        ...(experiment.startedAt
          ? { firstReachedAt: { $gte: experiment.startedAt } }
          : {}),
      },
    },
    {
      $group: {
        _id: '$visitorHash',
        firstReachedAt: { $min: '$firstReachedAt' },
        variant: { $first: '$variant' },
        locale: { $first: '$locale' },
      },
    },
    {
      $group: {
        _id: {
          day: toDayExpression('$firstReachedAt'),
          variant: '$variant',
          locale: '$locale',
        },
        count: { $sum: 1 },
      },
    },
    projectCounterRow,
  ]);

/**
 * Sums counter rows by arm, optionally for one segment.
 *
 * @param exposures - Exposure rows.
 * @param conversions - Conversion rows.
 * @param keepRow - Rows to keep.
 */
const sumByArm = (
  exposures: ExperimentCounterRow[],
  conversions: ExperimentCounterRow[],
  keepRow: (row: ExperimentCounterRow) => boolean = () => true
): Map<string, ArmCounts> => {
  const counts = new Map<string, ArmCounts>();
  const getArm = (variant: string) => {
    const arm = counts.get(variant) ?? { exposed: 0, conversions: 0 };
    counts.set(variant, arm);
    return arm;
  };

  for (const row of exposures.filter(keepRow)) {
    getArm(row.variant).exposed += row.count;
  }
  for (const row of conversions.filter(keepRow)) {
    getArm(row.variant).conversions += row.count;
  }

  return counts;
};

/**
 * Computes the results of an experiment from the counters: cumulative daily
 * series, statistics per arm and per locale, verdict and sample ratio check.
 *
 * @param experiment - Experiment to evaluate.
 * @param rows - Exposure and conversion rows of its primary goal.
 * @param currentContentRevisions - Revision of each linked dictionary now.
 */
export const buildExperimentResults = (
  experiment: Pick<
    Experiment,
    'key' | 'arms' | 'minimumDetectableEffect' | 'contentRevisionsAtStart'
  >,
  rows: {
    exposures: ExperimentCounterRow[];
    conversions: ExperimentCounterRow[];
  },
  currentContentRevisions: Record<string, string>
): ExperimentResultsData => {
  const arms = computeArmResults(
    experiment,
    sumByArm(rows.exposures, rows.conversions)
  );
  const control = arms.find((arm) => arm.isControl);
  const baselineRate =
    control && control.exposed >= MINIMUM_CONTROL_SAMPLE && control.rate > 0
      ? control.rate
      : DEFAULT_BASELINE_RATE;
  const requiredSample = getRequiredSamplePerArm(
    baselineRate,
    experiment.minimumDetectableEffect
  );
  const sampleRatioPValue = getSampleRatioMismatchPValue(
    arms.map((arm) => arm.exposed),
    experiment.arms.map((arm) => arm.weight)
  );
  const hasSampleRatioMismatch =
    sampleRatioPValue < SAMPLE_RATIO_MISMATCH_THRESHOLD;

  // Cumulative series per day
  const days = [
    ...new Set([...rows.exposures, ...rows.conversions].map((row) => row.day)),
  ].sort();
  const cumulative: Record<string, { exposed: number; conversions: number }> =
    Object.fromEntries(
      experiment.arms.map((arm) => [
        String(arm.value),
        { exposed: 0, conversions: 0 },
      ])
    );
  const daily = days.map((day) => {
    const dayCounts = sumByArm(
      rows.exposures,
      rows.conversions,
      (row) => row.day === day
    );

    for (const [variant, counts] of dayCounts) {
      const total = cumulative[variant];

      if (!total) continue;
      total.exposed += counts.exposed;
      total.conversions += counts.conversions;
    }

    return {
      date: day,
      arms: Object.fromEntries(
        Object.entries(cumulative).map(([variant, counts]) => [
          variant,
          { ...counts },
        ])
      ),
    };
  });

  const locales = [
    ...new Set(
      rows.exposures
        .map((row) => row.locale)
        .filter((locale): locale is string => Boolean(locale))
    ),
  ].sort();
  const segments = locales.map((locale) => ({
    dimension: 'locale' as const,
    segment: locale,
    arms: computeArmResults(
      experiment,
      sumByArm(rows.exposures, rows.conversions, (row) => row.locale === locale)
    ),
  }));

  const changedTargets = Object.entries(
    experiment.contentRevisionsAtStart ?? {}
  )
    .filter(
      ([target, revision]) =>
        currentContentRevisions[target] !== undefined &&
        currentContentRevisions[target] !== revision
    )
    .map(([target]) => target);

  return {
    experimentKey: experiment.key,
    arms,
    daily,
    segments,
    verdict: getVerdict(
      arms,
      requiredSample,
      experiment.minimumDetectableEffect,
      hasSampleRatioMismatch
    ),
    sampleRatioMismatch: {
      detected: hasSampleRatioMismatch,
      pValue: sampleRatioPValue,
    },
    contentChanged: {
      detected: changedTargets.length > 0,
      targets: changedTargets,
    },
    computedAt: new Date(),
  };
};

/**
 * Reads the counters of an experiment and computes its results.
 *
 * @param scope - Project environment of the experiment.
 * @param experiment - Experiment to evaluate.
 * @param currentContentRevisions - Revision of each linked dictionary now.
 */
export const getExperimentResults = async (
  scope: FlagScope,
  experiment: Experiment,
  currentContentRevisions: Record<string, string>
): Promise<ExperimentResultsData> => {
  const primaryGoal = getPrimaryGoal(experiment.goals);
  const participants = await readParticipantRows(scope.projectId, experiment);

  // Visitors of the current SDK; the counters stay for older ones
  if (participants.length > 0) {
    return buildExperimentResults(
      experiment,
      {
        exposures: participants,
        conversions: await readParticipantGoalRows(
          scope.projectId,
          experiment,
          primaryGoal
        ),
      },
      currentContentRevisions
    );
  }

  const [exposures, conversions] = await Promise.all([
    readExposureRows(scope.projectId, experiment),
    primaryGoal?.kind === 'page' && primaryGoal.urlPattern
      ? readPageGoalRows(scope.projectId, experiment, primaryGoal.urlPattern)
      : readConversionRows(scope.projectId, experiment, primaryGoal?.key),
  ]);

  return buildExperimentResults(
    experiment,
    { exposures, conversions },
    currentContentRevisions
  );
};
