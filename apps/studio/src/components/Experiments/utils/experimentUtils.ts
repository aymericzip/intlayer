import type {
  ExperimentAPI,
  ExperimentArm,
  ExperimentGoal,
  ExperimentStatus,
  ExperimentTransition,
} from '@intlayer/backend-contract/experiment';
import type { Tag } from '@intlayer/design-system/tag';
import type { ComponentProps } from 'react';

type TagColor = NonNullable<ComponentProps<typeof Tag>['color']>;

/** Statuses in the order of a lifecycle, used by filters. */
export const EXPERIMENT_STATUSES = [
  'draft',
  'running',
  'paused',
  'completed',
  'archived',
] as const satisfies readonly ExperimentStatus[];

/**
 * Whether a recorded value is a status of an experiment.
 *
 * @param value - Value read from the history.
 */
export const isExperimentStatus = (value: string): value is ExperimentStatus =>
  (EXPERIMENT_STATUSES as readonly string[]).includes(value);

/** Tag color of each status. */
export const EXPERIMENT_STATUS_COLOR: Record<ExperimentStatus, TagColor> = {
  draft: 'neutral',
  running: 'success',
  paused: 'warning',
  completed: 'text',
  archived: 'neutral',
};

/** Transitions the backend accepts from each status. */
const ALLOWED_TRANSITIONS: Record<ExperimentStatus, ExperimentTransition[]> = {
  draft: ['start', 'archive'],
  running: ['pause', 'complete'],
  paused: ['resume', 'complete'],
  completed: ['archive'],
  archived: [],
};

/**
 * Transitions available from a status.
 *
 * @param status - Current status of the experiment.
 */
export const getAllowedTransitions = (
  status: ExperimentStatus
): ExperimentTransition[] => ALLOWED_TRANSITIONS[status];

/** Once running, arms and allocation cuts are frozen (visitors would switch arm). */
export const isExperimentFrozen = (status: ExperimentStatus): boolean =>
  status === 'running' || status === 'paused';

/** Only a draft or an archived experiment can be deleted. */
export const isExperimentDeletable = (status: ExperimentStatus): boolean =>
  status === 'draft' || status === 'archived';

/** Control arm, the first arm when none is flagged. */
export const getControlArm = <Arm extends Pick<ExperimentArm, 'isControl'>>(
  arms: readonly Arm[]
): Arm | undefined => arms.find((arm) => arm.isControl) ?? arms[0];

/** Primary goal, the first goal when none is flagged. */
export const getPrimaryGoal = (
  goals: readonly ExperimentGoal[]
): ExperimentGoal | undefined =>
  goals.find((goal) => goal.isPrimary) ?? goals[0];

/**
 * Share of each arm, from the relative weights.
 *
 * @param arms - Arms of the experiment.
 * @returns Percentages from 0 to 100; equal shares when every weight is 0.
 */
export const getArmShares = (
  arms: readonly Pick<ExperimentArm, 'weight'>[]
): number[] => {
  const total = arms.reduce((sum, arm) => sum + Math.max(arm.weight, 0), 0);

  if (total === 0) return arms.map(() => 100 / arms.length);

  return arms.map((arm) => (Math.max(arm.weight, 0) / total) * 100);
};

/**
 * Key of an experiment from its name: lower-case, words joined by `-`.
 *
 * @param name - Display name typed by the user.
 */
export const getExperimentKeyFromName = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

/** Value shown in a table: `true` and `false` stay readable as text. */
export const formatArmValue = (value: ExperimentArm['value']): string =>
  String(value);

/** Format of a conversion rate: `0.0421` → `4.21 %`. */
export const RATE_FORMAT = {
  style: 'percent',
  maximumFractionDigits: 2,
} as const satisfies Intl.NumberFormatOptions;

/** Format of a lift: `0.123` → `+12.3 %`. */
export const LIFT_FORMAT = {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
} as const satisfies Intl.NumberFormatOptions;

/** `0.0421` → `4.21 %`, with the locale decimal separator. */
export const formatRate = (rate: number, locale: string): string =>
  new Intl.NumberFormat(locale, RATE_FORMAT).format(rate);

/** `0.123` → `+12.3 %`; `null` for the control, which has no lift. */
export const formatLift = (lift: number | null, locale: string): string => {
  if (lift === null) return '—';

  return new Intl.NumberFormat(locale, LIFT_FORMAT).format(lift);
};

/** Whole number with the thousands separator of the locale. */
export const formatCount = (count: number, locale: string): string =>
  new Intl.NumberFormat(locale).format(count);

/** Draft of the creation wizard. */
export type ExperimentDraft = {
  name: string;
  key: string;
  hypothesis: string;
  flagKey: string | null;
  arms: ExperimentArm[];
  /** Share of the eligible audience, from 0 to 100. */
  allocationPercent: number;
  locales: string[];
  countries: string[];
  urlPatterns: string[];
  devices: ('mobile' | 'desktop' | 'tablet')[];
  goals: ExperimentGoal[];
  minimumDetectableEffectPercent: number;
  maxDurationDays: number | null;
};

/** Goal added to a draft: an event reported by the app. */
export const NEW_EXPERIMENT_GOAL: ExperimentGoal = {
  key: '',
  kind: 'event',
  metric: 'conversion',
  isPrimary: false,
};

/** Empty draft, with the defaults of the spec (50 % lift is rarely realistic: 5 %). */
export const EMPTY_EXPERIMENT_DRAFT: ExperimentDraft = {
  name: '',
  key: '',
  hypothesis: '',
  flagKey: null,
  arms: [],
  allocationPercent: 100,
  locales: [],
  countries: [],
  urlPatterns: [],
  devices: [],
  goals: [{ ...NEW_EXPERIMENT_GOAL, isPrimary: true }],
  minimumDetectableEffectPercent: 5,
  maxDurationDays: null,
};

/** Blocking problems of each wizard step. */
export type ExperimentDraftError =
  | 'name-required'
  | 'target-required'
  | 'arms-minimum'
  | 'control-required'
  | 'arms-duplicate'
  | 'weight-invalid'
  | 'allocation-invalid'
  | 'goal-required'
  | 'goal-key-required'
  | 'primary-goal-required';

/** Wizard steps, in order. */
export const EXPERIMENT_WIZARD_STEPS = [
  'target',
  'arms',
  'audience',
  'goals',
  'review',
] as const;

export type ExperimentWizardStep = (typeof EXPERIMENT_WIZARD_STEPS)[number];

/**
 * Problems that block a step of the wizard.
 *
 * @param draft - Draft being edited.
 * @param step - Step to check.
 */
export const getDraftErrors = (
  draft: ExperimentDraft,
  step: ExperimentWizardStep
): ExperimentDraftError[] => {
  const errors: ExperimentDraftError[] = [];

  if (step === 'target') {
    if (!draft.name.trim() || !draft.key) errors.push('name-required');
    if (!draft.flagKey) errors.push('target-required');
  }

  if (step === 'arms') {
    const values = draft.arms.map((arm) => String(arm.value));

    if (draft.arms.length < 2) errors.push('arms-minimum');
    if (!draft.arms.some((arm) => arm.isControl))
      errors.push('control-required');
    if (new Set(values).size !== values.length) errors.push('arms-duplicate');
    if (draft.arms.some((arm) => !(arm.weight > 0)))
      errors.push('weight-invalid');
  }

  if (step === 'audience') {
    if (!(draft.allocationPercent > 0 && draft.allocationPercent <= 100))
      errors.push('allocation-invalid');
  }

  if (step === 'goals') {
    if (draft.goals.length === 0) errors.push('goal-required');
    else if (!draft.goals.some((goal) => goal.isPrimary))
      errors.push('primary-goal-required');
    if (draft.goals.some((goal) => !goal.key)) errors.push('goal-key-required');
  }

  return errors;
};

/**
 * Last step the wizard can open: the first incomplete one, else the review.
 *
 * @param draft - Draft being edited.
 */
export const getLastReachableStepIndex = (draft: ExperimentDraft): number => {
  const incompleteStepIndex = EXPERIMENT_WIZARD_STEPS.findIndex(
    (step) => getDraftErrors(draft, step).length > 0
  );

  return incompleteStepIndex === -1
    ? EXPERIMENT_WIZARD_STEPS.length - 1
    : incompleteStepIndex;
};

/**
 * Renames a draft. The key follows the name until it is edited by hand.
 *
 * @param draft - Draft being edited.
 * @param name - New display name.
 */
export const renameDraft = (
  draft: ExperimentDraft,
  name: string
): ExperimentDraft => {
  const isKeyGenerated = draft.key === getExperimentKeyFromName(draft.name);

  return {
    ...draft,
    name,
    key: isKeyGenerated ? getExperimentKeyFromName(name) : draft.key,
  };
};

/**
 * Body sent to the backend for a draft.
 *
 * @param draft - Complete draft (every step valid).
 */
export const toExperimentBody = (draft: ExperimentDraft) => {
  const audience = {
    ...(draft.locales.length > 0 && { locales: draft.locales }),
    ...(draft.countries.length > 0 && { countries: draft.countries }),
    ...(draft.urlPatterns.length > 0 && { urlPatterns: draft.urlPatterns }),
    ...(draft.devices.length > 0 && { devices: draft.devices }),
  };

  return {
    key: draft.key,
    name: draft.name.trim(),
    ...(draft.hypothesis.trim() && { hypothesis: draft.hypothesis.trim() }),
    flagKey: draft.flagKey ?? '',
    arms: draft.arms,
    ...(Object.keys(audience).length > 0 && { audience }),
    allocation: draft.allocationPercent / 100,
    goals: draft.goals,
    minimumDetectableEffect: draft.minimumDetectableEffectPercent / 100,
    ...(draft.maxDurationDays !== null && {
      maxDurationDays: draft.maxDurationDays,
    }),
  };
};

/**
 * Arms for the values of a flag: the current value is the control.
 *
 * @param values - Values the flag can take.
 * @param controlValue - Value served today, kept as the control.
 */
export const getDefaultArms = (
  values: readonly (string | boolean)[],
  controlValue: string | boolean
): ExperimentArm[] =>
  values.map((value) => ({
    value,
    weight: 1,
    isControl: value === controlValue,
  }));

/** Values a flag can take: both booleans, or the declared strings. */
export const getFlagValues = (flag: {
  type: 'boolean' | 'string';
  values?: string[];
}): (string | boolean)[] =>
  flag.type === 'boolean' ? [false, true] : (flag.values ?? []);

/**
 * Snippet that reports goals from the code.
 *
 * @param goalKeys - Keys of the goals.
 */
export const getGoalSnippet = (...goalKeys: string[]): string =>
  [
    'const { track } = useTracker();\n',
    ...goalKeys.map((goalKey) => `track('${goalKey}');`),
  ].join('\n');

/**
 * Preview link serving a value of a flag to the visitor of the link.
 *
 * @param origin - Origin of the application.
 * @param flagKey - Flag to force.
 * @param value - Value to serve.
 */
export const getForcedPreviewQuery = (
  flagKey: string,
  value: ExperimentArm['value']
): string => `intlayer_force=${encodeURIComponent(`${flagKey}:${value}`)}`;

/** Experiments of the statuses selected (all when none). */
export const filterExperiments = (
  experiments: readonly ExperimentAPI[],
  search: string,
  statuses: readonly ExperimentStatus[]
): ExperimentAPI[] => {
  const needle = search.trim().toLowerCase();

  return experiments.filter(
    (experiment) =>
      (statuses.length === 0 || statuses.includes(experiment.status)) &&
      (needle === '' ||
        experiment.name.toLowerCase().includes(needle) ||
        experiment.key.toLowerCase().includes(needle) ||
        experiment.flagKey.toLowerCase().includes(needle))
  );
};

/**
 * Name of the variant a dictionary declares, `default` when it has none or
 * when its variant is an object (object variants are not driven by flags).
 *
 * @param dictionary - Dictionary as returned by the API.
 */
export const getDictionaryVariantName = (dictionary: object): string => {
  const variant = (dictionary as { variant?: unknown }).variant;

  return typeof variant === 'string' ? variant : 'default';
};

/** Columns the list can be sorted by. */
export type ExperimentSortColumn = 'name' | 'exposed' | 'updated';

/** Sort of the list, toggled like the dictionary list. */
export type ExperimentSort = {
  sortBy: ExperimentSortColumn;
  sortOrder: 'asc' | 'desc';
};

/** Value a column sorts on. */
const getSortValue = (
  experiment: ExperimentAPI,
  column: ExperimentSortColumn
): string | number => {
  switch (column) {
    case 'name':
      return experiment.name.toLowerCase();
    case 'exposed':
      return experiment.summary?.exposed ?? 0;
    case 'updated':
      return Date.parse(experiment.updatedAt);
  }
};

/**
 * Sorts the experiments of the list.
 *
 * @param experiments - Experiments to sort.
 * @param sort - Column and direction.
 */
export const sortExperiments = (
  experiments: readonly ExperimentAPI[],
  { sortBy, sortOrder }: ExperimentSort
): ExperimentAPI[] => {
  const direction = sortOrder === 'asc' ? 1 : -1;

  return [...experiments].sort((first, second) => {
    const firstValue = getSortValue(first, sortBy);
    const secondValue = getSortValue(second, sortBy);

    if (firstValue === secondValue) return 0;

    return firstValue > secondValue ? direction : -direction;
  });
};

/**
 * Rounds the top of a chart axis up to a readable value (1, 2, 2.5 or 5 times
 * a power of ten).
 *
 * @param maximum - Highest value drawn.
 */
export const getAxisMaximum = (maximum: number): number => {
  if (maximum <= 0) return 1;

  const magnitude = 10 ** Math.floor(Math.log10(maximum));
  const step = [1, 2, 2.5, 5, 10].find(
    (candidate) => candidate * magnitude >= maximum
  );

  return (step ?? 10) * magnitude;
};

/**
 * Visitors collected toward a verdict, on the smallest arm.
 *
 * @param arms - Results of the arms.
 * @param remainingSample - Visitors per arm still needed.
 */
export const getSampleProgress = (
  arms: readonly { exposed: number }[],
  remainingSample: number
): { collected: number; required: number } => {
  const collected =
    arms.length > 0 ? Math.min(...arms.map((arm) => arm.exposed)) : 0;

  return { collected, required: collected + remainingSample };
};
