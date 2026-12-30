import { randomUUID } from 'node:crypto';
import { isValidFlagValue } from '@intlayer/core/flags';
import {
  FLAG_KEY_MAX_LENGTH,
  FLAG_KEY_PATTERN,
  type FlagValue,
} from '@intlayer/types/flag';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import {
  addExperimentRule,
  type FlagScope,
  getFlagByKey,
  getStoredFlagDeclaration,
  removeExperimentRule,
} from '@services/flag.service';
import { GenericError } from '@utils/errors';
import { escapeRegularExpression } from '@utils/escapeRegularExpression';
import { getPlanDetails } from '@utils/plan';
import type { Types } from 'mongoose';
import type {
  ExperimentArmData,
  ExperimentDocument,
  ExperimentGoalData,
  ExperimentHistoryEntryData,
  ExperimentStatus,
} from '@/types/experiment.types';
import type { Flag, FlagAudienceData, FlagDocument } from '@/types/flag.types';
import type { Organization } from '@/types/organization.types';

/** Editable fields of an experiment. */
export type ExperimentInput = {
  /** Generated from the name when omitted. */
  key?: string;
  name: string;
  hypothesis?: string;
  flagKey: string;
  arms: ExperimentArmData[];
  audience?: FlagAudienceData;
  allocation: number;
  goals: ExperimentGoalData[];
  minimumDetectableEffect: number;
  maxDurationDays?: number;
};

/** Transition between two statuses of an experiment. */
export type ExperimentTransition =
  | 'start'
  | 'pause'
  | 'resume'
  | 'complete'
  | 'archive';

/** Experiment after a change, with the flag whose rules changed, if any. */
export type ExperimentChange = {
  experiment: ExperimentDocument;
  changedFlag?: FlagDocument;
};

/** Statuses an experiment can leave by each transition, and where it goes. */
export const TRANSITIONS: Record<
  ExperimentTransition,
  { from: ExperimentStatus[]; to: ExperimentStatus }
> = {
  start: { from: ['draft'], to: 'running' },
  pause: { from: ['running'], to: 'paused' },
  resume: { from: ['paused'], to: 'running' },
  complete: { from: ['running', 'paused'], to: 'completed' },
  archive: { from: ['draft', 'completed'], to: 'archived' },
};

/** Statuses in which the arms are frozen: changing them moves visitors. */
const LIVE_STATUSES: ExperimentStatus[] = ['running', 'paused'];

/** Statuses in which only the name and the hypothesis can change. */
const CLOSED_STATUSES: ExperimentStatus[] = ['completed', 'archived'];

/**
 * Filter of the experiments of a scope. `environmentId: null` also matches a
 * missing field (production).
 *
 * @param scope - Project environment.
 */
const getScopeFilter = ({ projectId, environmentId }: FlagScope) => ({
  projectId,
  environmentId,
});

/**
 * Entry of the history of an experiment.
 *
 * @param entry - Kind and values of the change.
 * @param userId - User making the change.
 */
const createHistoryEntry = (
  entry: Omit<ExperimentHistoryEntryData, 'id' | 'at' | 'userId'>,
  userId?: Types.ObjectId | string
): ExperimentHistoryEntryData => ({
  id: randomUUID(),
  at: new Date(),
  ...(userId ? { userId: String(userId) } : {}),
  ...entry,
});

/**
 * Key of an experiment derived from its name: lower case, characters outside
 * of the flag key pattern replaced by `-`.
 *
 * @param name - Name of the experiment.
 */
export const getExperimentKeyFromName = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[^a-z0-9]+|-+$/g, '')
    .slice(0, FLAG_KEY_MAX_LENGTH - 4) || 'experiment';

/**
 * Checks the fields of an experiment against the flag it serves.
 *
 * @param flag - Flag of the experiment.
 * @param input - Fields of the experiment.
 * @throws GenericError `EXPERIMENT_INVALID`.
 */
const assertValidExperimentInput = (
  flag: Pick<Flag, 'type' | 'values' | 'defaultValue'>,
  input: Pick<
    ExperimentInput,
    'arms' | 'allocation' | 'goals' | 'minimumDetectableEffect'
  > & { maxDurationDays?: number }
): void => {
  const issues = getExperimentInputIssues(flag, input);

  if (issues.length > 0) {
    throw new GenericError('EXPERIMENT_INVALID', { issues });
  }
};

/** Problem found in the fields of an experiment. */
type ExperimentInputIssue = { code: string; target?: string };

/**
 * Problems of the fields of an experiment, checked against its flag.
 *
 * @param flag - Flag of the experiment.
 * @param input - Fields of the experiment.
 */
export const getExperimentInputIssues = (
  flag: Pick<Flag, 'type' | 'values' | 'defaultValue'>,
  input: Pick<
    ExperimentInput,
    'arms' | 'allocation' | 'goals' | 'minimumDetectableEffect'
  > & { maxDurationDays?: number }
): ExperimentInputIssue[] => {
  const issues: ExperimentInputIssue[] = [];
  const declaration = getStoredFlagDeclaration(flag);
  const armValues = input.arms.map((arm) => String(arm.value));

  if (input.arms.length < 2) issues.push({ code: 'ARMS_TOO_FEW' });
  if (input.arms.filter((arm) => arm.isControl).length !== 1) {
    issues.push({ code: 'CONTROL_COUNT' });
  }
  if (new Set(armValues).size !== armValues.length) {
    issues.push({ code: 'ARM_VALUE_DUPLICATE' });
  }
  for (const arm of input.arms) {
    if (!isValidFlagValue(declaration, arm.value)) {
      issues.push({ code: 'ARM_VALUE_INVALID', target: String(arm.value) });
    }
    if (!(arm.weight > 0)) {
      issues.push({ code: 'ARM_WEIGHT_INVALID', target: String(arm.value) });
    }
  }
  if (!(input.allocation > 0 && input.allocation <= 1)) {
    issues.push({ code: 'ALLOCATION_INVALID' });
  }
  if (!(input.minimumDetectableEffect > 0)) {
    issues.push({ code: 'MINIMUM_DETECTABLE_EFFECT_INVALID' });
  }
  if (input.maxDurationDays !== undefined && !(input.maxDurationDays > 0)) {
    issues.push({ code: 'MAX_DURATION_INVALID' });
  }
  if (input.goals.filter((goal) => goal.isPrimary).length > 1) {
    issues.push({ code: 'PRIMARY_GOAL_COUNT' });
  }
  for (const goal of input.goals) {
    if (!goal.key.trim()) issues.push({ code: 'GOAL_KEY_EMPTY' });
    if (goal.kind === 'page' && !goal.urlPattern) {
      issues.push({ code: 'GOAL_URL_MISSING', target: goal.key });
    }
  }

  return issues;
};

/**
 * Experiments of an environment, most recent first.
 *
 * @param scope - Project environment.
 */
export const findExperiments = async (
  scope: FlagScope
): Promise<ExperimentDocument[]> =>
  await ExperimentModel.find(getScopeFilter(scope)).sort({ createdAt: -1 });

/**
 * Experiment of an environment by key.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`.
 */
export const getExperimentByKey = async (
  scope: FlagScope,
  key: string
): Promise<ExperimentDocument> => {
  const experiment = await ExperimentModel.findOne({
    ...getScopeFilter(scope),
    key,
  });

  if (!experiment) throw new GenericError('EXPERIMENT_NOT_FOUND', { key });

  return experiment;
};

/**
 * First key derived from `baseKey` that no experiment of the scope uses.
 *
 * @param scope - Project environment.
 * @param baseKey - Wanted key.
 */
const getAvailableKey = async (
  scope: FlagScope,
  baseKey: string
): Promise<string> => {
  const takenKeys = new Set(
    (
      await ExperimentModel.find(
        {
          ...getScopeFilter(scope),
          key: { $regex: `^${escapeRegularExpression(baseKey)}` },
        },
        { key: 1 }
      )
    ).map((experiment) => experiment.key)
  );

  if (!takenKeys.has(baseKey)) return baseKey;

  let suffix = 2;

  while (takenKeys.has(`${baseKey}-${suffix}`)) suffix += 1;

  return `${baseKey}-${suffix}`;
};

/**
 * Creates a draft experiment.
 *
 * @param scope - Project environment.
 * @param input - Fields of the experiment.
 * @param creatorId - User creating it.
 * @throws GenericError `FLAG_NOT_FOUND`, `EXPERIMENT_INVALID`, `EXPERIMENT_KEY_TAKEN`.
 */
export const createExperiment = async (
  scope: FlagScope,
  input: ExperimentInput,
  creatorId: Types.ObjectId | string
): Promise<ExperimentDocument> => {
  const flag = await getFlagByKey(scope, input.flagKey);

  assertValidExperimentInput(flag, input);

  let key: string;

  if (input.key !== undefined) {
    if (
      input.key.length > FLAG_KEY_MAX_LENGTH ||
      !FLAG_KEY_PATTERN.test(input.key)
    ) {
      throw new GenericError('EXPERIMENT_INVALID', {
        issues: [{ code: 'KEY_INVALID' }],
      });
    }
    if (
      await ExperimentModel.exists({ ...getScopeFilter(scope), key: input.key })
    ) {
      throw new GenericError('EXPERIMENT_KEY_TAKEN', { key: input.key });
    }
    key = input.key;
  } else {
    key = await getAvailableKey(scope, getExperimentKeyFromName(input.name));
  }

  return await ExperimentModel.create({
    ...scope,
    ...input,
    key,
    status: 'draft',
    contentRevisionsAtStart: {},
    history: [],
    creatorId,
  });
};

/**
 * Updates the fields of an experiment. While it runs or is paused, its flag
 * and arm values are frozen and its allocation can only grow: anything else
 * would move visitors from one arm to another. Once completed or archived,
 * only its name and hypothesis change.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment.
 * @param input - Fields to change.
 * @param userId - User making the change.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`, `EXPERIMENT_STATUS_INVALID`, `EXPERIMENT_INVALID`.
 */
export const updateExperiment = async (
  scope: FlagScope,
  key: string,
  input: Partial<ExperimentInput>,
  userId: Types.ObjectId | string
): Promise<ExperimentChange> => {
  const experiment = await getExperimentByKey(scope, key);
  const { key: newKey, ...fields } = input;

  if (newKey !== undefined && newKey !== experiment.key) {
    throw new GenericError('EXPERIMENT_STATUS_INVALID', {
      key,
      field: 'key',
    });
  }

  if (CLOSED_STATUSES.includes(experiment.status)) {
    const changedFields = Object.keys(fields).filter(
      (field) => field !== 'name' && field !== 'hypothesis'
    );

    if (changedFields.length > 0) {
      throw new GenericError('EXPERIMENT_STATUS_INVALID', {
        key,
        fields: changedFields,
      });
    }
  }

  const history: ExperimentHistoryEntryData[] = [];

  if (LIVE_STATUSES.includes(experiment.status)) {
    const currentValues = experiment.arms.map(
      (arm) => `${String(arm.value)}:${arm.isControl}`
    );
    const nextValues = fields.arms?.map(
      (arm) => `${String(arm.value)}:${arm.isControl}`
    );
    const areArmsChanged =
      nextValues !== undefined &&
      (nextValues.length !== currentValues.length ||
        nextValues.some((value, index) => value !== currentValues[index]));

    if (
      (fields.flagKey !== undefined && fields.flagKey !== experiment.flagKey) ||
      areArmsChanged ||
      (fields.allocation !== undefined &&
        fields.allocation < experiment.allocation)
    ) {
      throw new GenericError('EXPERIMENT_STATUS_INVALID', { key });
    }

    if (fields.arms) {
      const currentWeights = experiment.arms.map((arm) => arm.weight).join(',');
      const nextWeights = fields.arms.map((arm) => arm.weight).join(',');

      if (currentWeights !== nextWeights) {
        history.push(
          createHistoryEntry(
            { kind: 'weights', from: currentWeights, to: nextWeights },
            userId
          )
        );
      }
    }
    if (
      fields.allocation !== undefined &&
      fields.allocation !== experiment.allocation
    ) {
      history.push(
        createHistoryEntry(
          {
            kind: 'allocation',
            from: String(experiment.allocation),
            to: String(fields.allocation),
          },
          userId
        )
      );
    }
  }

  const merged = {
    arms: fields.arms ?? experiment.arms,
    allocation: fields.allocation ?? experiment.allocation,
    goals: fields.goals ?? experiment.goals,
    minimumDetectableEffect:
      fields.minimumDetectableEffect ?? experiment.minimumDetectableEffect,
    maxDurationDays: fields.maxDurationDays ?? experiment.maxDurationDays,
  };
  const flag = await getFlagByKey(scope, fields.flagKey ?? experiment.flagKey);

  assertValidExperimentInput(flag, merged);

  experiment.set({
    ...fields,
    history: [...(experiment.history ?? []), ...history],
  });

  const savedExperiment = await experiment.save();

  // The flag holds a copy of the running arms and allocation: keep it in step
  const changedFlag =
    savedExperiment.status === 'running'
      ? await addExperimentRule(flag, savedExperiment)
      : undefined;

  return { experiment: savedExperiment, changedFlag };
};

/**
 * Deletes a draft or archived experiment.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`, `EXPERIMENT_STATUS_INVALID`.
 */
export const deleteExperiment = async (
  scope: FlagScope,
  key: string
): Promise<ExperimentDocument> => {
  const experiment = await getExperimentByKey(scope, key);

  if (experiment.status !== 'draft' && experiment.status !== 'archived') {
    throw new GenericError('EXPERIMENT_STATUS_INVALID', {
      key,
      status: experiment.status,
    });
  }

  await experiment.deleteOne();

  return experiment;
};

/**
 * Throws when another experiment already runs on the flag.
 *
 * @param scope - Project environment.
 * @param experiment - Experiment about to run.
 * @throws GenericError `EXPERIMENT_FLAG_BUSY`.
 */
export const assertFlagAvailable = async (
  scope: FlagScope,
  experiment: Pick<ExperimentDocument, 'key' | 'flagKey'>
): Promise<void> => {
  const runningExperiment = await ExperimentModel.findOne({
    ...getScopeFilter(scope),
    flagKey: experiment.flagKey,
    status: 'running',
    key: { $ne: experiment.key },
  });

  if (runningExperiment) {
    throw new GenericError('EXPERIMENT_FLAG_BUSY', {
      flagKey: experiment.flagKey,
      experimentKey: runningExperiment.key,
    });
  }
};

/**
 * Throws when an organization runs as many A/B tests as its plan allows.
 * Pausing or completing one frees its place.
 *
 * @param organization - Organization of the session.
 * @param transition - Transition about to run: only `start` and `resume` count.
 * @throws GenericError `PLAN_EXPERIMENT_LIMIT_REACHED`.
 */
export const assertExperimentAllowance = async (
  organization: Pick<Organization, 'id' | 'plan'> | null | undefined,
  transition: ExperimentTransition
): Promise<void> => {
  if (!organization || TRANSITIONS[transition].to !== 'running') return;

  const { numberOfActiveExperiments: limit } = getPlanDetails(
    organization.plan
  );
  if (limit === undefined) return;

  const runningExperimentCount = await ExperimentModel.countDocuments({
    organizationId: organization.id,
    status: 'running',
  });

  if (runningExperimentCount >= limit) {
    throw new GenericError('PLAN_EXPERIMENT_LIMIT_REACHED', { limit });
  }
};

/**
 * Revision of each dictionary a flag drives: the last version of its default
 * entry. Used to detect a content change during an experiment.
 *
 * @param scope - Project environment.
 * @param flag - Flag of the experiment.
 */
export const getContentRevisions = async (
  scope: FlagScope,
  flag: Pick<Flag, 'content'>
): Promise<Record<string, string>> => {
  const dictionaryKeys = flag.content?.dictionaries ?? [];

  if (dictionaryKeys.length === 0) return {};

  const dictionaries = await DictionaryModel.find(
    {
      key: { $in: dictionaryKeys },
      projectIds: scope.projectId,
      environmentId: scope.environmentId,
      variant: { $in: [null, 'default'] },
    },
    { key: 1, content: 1 }
  );
  const revisions: Record<string, string> = {};

  for (const dictionary of dictionaries) {
    const versions = [...(dictionary.content?.keys() ?? [])];
    const lastVersion = versions[versions.length - 1];

    if (lastVersion) revisions[dictionary.key] = lastVersion;
  }

  return revisions;
};

/**
 * Moves an experiment to another status. Starting or resuming places its rule
 * in the flag; pausing or completing removes it.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment.
 * @param transition - Transition to run.
 * @param userId - User making the change.
 * @param assertReadyToStart - Throws when the experiment cannot start
 * (preflight), called before a start only.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`, `EXPERIMENT_STATUS_INVALID`, `EXPERIMENT_FLAG_BUSY`.
 */
export const transitionExperiment = async (
  scope: FlagScope,
  key: string,
  transition: ExperimentTransition,
  userId: Types.ObjectId | string,
  assertReadyToStart: (experiment: ExperimentDocument) => Promise<void>
): Promise<ExperimentChange> => {
  const experiment = await getExperimentByKey(scope, key);
  const { from, to } = TRANSITIONS[transition];

  if (!from.includes(experiment.status)) {
    throw new GenericError('EXPERIMENT_STATUS_INVALID', {
      key,
      status: experiment.status,
      transition,
    });
  }

  const now = new Date();
  let changedFlag: FlagDocument | undefined;

  if (transition === 'start' || transition === 'resume') {
    await assertFlagAvailable(scope, experiment);

    const flag = await getFlagByKey(scope, experiment.flagKey);

    if (transition === 'start') {
      await assertReadyToStart(experiment);
      experiment.set({
        startedAt: now,
        contentRevisionsAtStart: await getContentRevisions(scope, flag),
      });
    } else {
      experiment.set({ pausedAt: undefined });
    }

    changedFlag = await addExperimentRule(flag, experiment);
  }

  if (transition === 'pause' || transition === 'complete') {
    changedFlag = await removeExperimentRule(
      await getFlagByKey(scope, experiment.flagKey),
      experiment.key
    );
    experiment.set(
      transition === 'pause' ? { pausedAt: now } : { completedAt: now }
    );
  }

  experiment.set({
    status: to,
    history: [
      ...(experiment.history ?? []),
      createHistoryEntry(
        { kind: 'status', from: experiment.status, to },
        userId
      ),
    ],
  });

  return { experiment: await experiment.save(), changedFlag };
};

/**
 * Copies an experiment as a new draft: same flag, arms, audience and goals.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment to copy.
 * @param creatorId - User making the copy.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`.
 */
export const duplicateExperiment = async (
  scope: FlagScope,
  key: string,
  creatorId: Types.ObjectId | string
): Promise<ExperimentDocument> => {
  const experiment = await getExperimentByKey(scope, key);

  return await ExperimentModel.create({
    ...scope,
    key: await getAvailableKey(
      scope,
      `${experiment.key.slice(0, FLAG_KEY_MAX_LENGTH - 9)}-copy`
    ),
    name: `${experiment.name} (copy)`,
    hypothesis: experiment.hypothesis,
    flagKey: experiment.flagKey,
    arms: experiment.arms,
    audience: experiment.audience,
    allocation: experiment.allocation,
    goals: experiment.goals,
    minimumDetectableEffect: experiment.minimumDetectableEffect,
    maxDurationDays: experiment.maxDurationDays,
    status: 'draft',
    contentRevisionsAtStart: {},
    history: [],
    creatorId,
  });
};

/**
 * Records the promotion of a winner in an experiment: it completes, and keeps
 * the winning value.
 *
 * @param experiment - Experiment to update.
 * @param entry - History entry of the promotion.
 * @param fields - Fields to set.
 */
export const recordExperimentPromotion = async (
  experiment: ExperimentDocument,
  entry: ExperimentHistoryEntryData,
  fields: {
    winnerValue?: FlagValue;
    promotion: { liveAt?: Date; contentAt?: Date };
  }
): Promise<ExperimentDocument> => {
  const isOpen = LIVE_STATUSES.includes(experiment.status);

  experiment.set({
    ...fields,
    ...(isOpen ? { status: 'completed', completedAt: new Date() } : {}),
    history: [
      ...(experiment.history ?? []),
      ...(isOpen
        ? [
            createHistoryEntry(
              { kind: 'status', from: experiment.status, to: 'completed' },
              entry.userId
            ),
          ]
        : []),
      entry,
    ],
  });

  return await experiment.save();
};

export { createHistoryEntry };
