import { randomUUID } from 'node:crypto';
import { getFlagDefaultValue, isValidFlagValue } from '@intlayer/core/flags';
import {
  FLAG_KEY_MAX_LENGTH,
  FLAG_KEY_PATTERN,
  type FlagDeclaration,
  type FlagsConfig,
  type FlagValue,
} from '@intlayer/types/flag';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { FlagModel } from '@schemas/flag.schema';
import { findTableVariantNames } from '@services/database/recordStore';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type {
  Flag,
  FlagAudienceData,
  FlagContentData,
  FlagDocument,
  FlagRuleData,
} from '@/types/flag.types';

/** Project environment the flags belong to. */
export type FlagScope = {
  organizationId: Types.ObjectId;
  projectId: Types.ObjectId;
  /** `null` for production. */
  environmentId: Types.ObjectId | null;
};

/**
 * Filter of the flags of a scope. `environmentId: null` also matches a
 * missing field (production).
 *
 * @param scope - Project environment.
 */
const getScopeFilter = ({ projectId, environmentId }: FlagScope) => ({
  projectId,
  environmentId,
});

/**
 * Declaration of a stored flag, to validate a value against it.
 *
 * @param flag - Stored flag.
 */
export const getStoredFlagDeclaration = (
  flag: Pick<Flag, 'type' | 'values' | 'defaultValue'>
): FlagDeclaration =>
  flag.type === 'boolean'
    ? { type: 'boolean', default: flag.defaultValue === true }
    : {
        type: 'string',
        values: flag.values ?? [],
        default: String(flag.defaultValue),
      };

/**
 * Flags of an environment, by key.
 *
 * @param scope - Project environment.
 */
export const findFlags = async (scope: FlagScope): Promise<FlagDocument[]> =>
  await FlagModel.find(getScopeFilter(scope)).sort({ key: 1 });

/**
 * Flag of an environment by key.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @throws GenericError `FLAG_NOT_FOUND`.
 */
export const getFlagByKey = async (
  scope: FlagScope,
  key: string
): Promise<FlagDocument> => {
  const flag = await FlagModel.findOne({ ...getScopeFilter(scope), key });

  if (!flag) throw new GenericError('FLAG_NOT_FOUND', { key });

  return flag;
};

/**
 * Changes the value of a flag.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @param value - New value, valid for the declaration of the flag.
 * @param updaterId - User changing the value.
 * @throws GenericError `FLAG_NOT_FOUND`, `FLAG_VALUE_INVALID`.
 */
export const updateFlagValue = async (
  scope: FlagScope,
  key: string,
  value: FlagValue,
  updaterId: Types.ObjectId | string
): Promise<FlagDocument> => {
  const flag = await getFlagByKey(scope, key);

  if (!isValidFlagValue(getStoredFlagDeclaration(flag), value)) {
    throw new GenericError('FLAG_VALUE_INVALID', { key, value });
  }

  flag.set({ value, updaterId, revision: (flag.revision ?? 0) + 1 });

  return await flag.save();
};

/** Target or rollout rule, as written in the CMS (the backend sets the id). */
export type FlagRuleInput =
  | { kind: 'target'; when: FlagAudienceData; value: FlagValue }
  | {
      kind: 'rollout';
      when?: FlagAudienceData;
      percentage: number;
      value: FlagValue;
    };

/**
 * Replaces the target and rollout rules of a flag. The rules placed by
 * running experiments stay, after the target rules and before the rollouts.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @param rules - New target and rollout rules, in order.
 * @param updaterId - User changing the rules.
 * @throws GenericError `FLAG_NOT_FOUND`, `FLAG_VALUE_INVALID`.
 */
export const updateFlagRules = async (
  scope: FlagScope,
  key: string,
  rules: FlagRuleInput[],
  updaterId: Types.ObjectId | string
): Promise<FlagDocument> => {
  const flag = await getFlagByKey(scope, key);
  const declaration = getStoredFlagDeclaration(flag);

  for (const rule of rules) {
    const isValidPercentage =
      rule.kind !== 'rollout' ||
      (rule.percentage >= 0 && rule.percentage <= 100);

    if (!isValidFlagValue(declaration, rule.value) || !isValidPercentage) {
      throw new GenericError('FLAG_VALUE_INVALID', { key, value: rule.value });
    }
  }

  const experimentRules = (flag.rules ?? []).filter(
    (rule) => rule.kind === 'experiment'
  );
  const withIds = rules.map(
    (rule) => ({ ...rule, id: randomUUID() }) as FlagRuleData
  );

  flag.set({
    rules: [
      ...withIds.filter((rule) => rule.kind === 'target'),
      ...experimentRules,
      ...withIds.filter((rule) => rule.kind === 'rollout'),
    ],
    updaterId,
    revision: (flag.revision ?? 0) + 1,
  });

  return await flag.save();
};

/** What the rule of a running experiment copies from it. */
type ExperimentRuleSource = {
  key: string;
  arms: { value: FlagValue; weight: number; isControl: boolean }[];
  /** Share (0..1) of the eligible audience that enters. */
  allocation: number;
  audience?: FlagAudienceData;
};

/**
 * Rule of a running experiment: arms (control first), allocation (0..100)
 * and audience copied from it, so the runtime decides it on its own.
 *
 * @param experiment - The experiment.
 * @param id - Id of the rule.
 */
const buildExperimentRule = (
  experiment: ExperimentRuleSource,
  id: string = randomUUID()
): FlagRuleData => ({
  id,
  kind: 'experiment',
  experimentKey: experiment.key,
  arms: [...experiment.arms]
    .sort((first, second) => Number(second.isControl) - Number(first.isControl))
    .map(({ value, weight }) => ({ value, weight })),
  allocation: Math.round(experiment.allocation * 10_000) / 100,
  ...(experiment.audience ? { when: experiment.audience } : {}),
});

/**
 * Places the rule of a running experiment in its flag: after the target rules,
 * before the rollouts. Refreshes it when it is already there (weights,
 * allocation), and does nothing when it is unchanged.
 *
 * @param flag - Flag the experiment serves.
 * @param experiment - The running experiment.
 */
export const addExperimentRule = async (
  flag: FlagDocument,
  experiment: ExperimentRuleSource
): Promise<FlagDocument> => {
  const rules = flag.rules ?? [];
  const existingIndex = rules.findIndex(
    (rule) =>
      rule.kind === 'experiment' && rule.experimentKey === experiment.key
  );

  if (existingIndex !== -1) {
    const existingRule = rules[existingIndex] as FlagRuleData;
    const refreshedRule = buildExperimentRule(experiment, existingRule.id);

    if (JSON.stringify(refreshedRule) === JSON.stringify(existingRule)) {
      return flag;
    }

    flag.set({
      rules: rules.map((rule, index) =>
        index === existingIndex ? refreshedRule : rule
      ),
      revision: (flag.revision ?? 0) + 1,
    });

    return await flag.save();
  }

  const firstNonTargetIndex = rules.findIndex((rule) => rule.kind !== 'target');
  const insertIndex =
    firstNonTargetIndex === -1 ? rules.length : firstNonTargetIndex;

  flag.set({
    rules: [
      ...rules.slice(0, insertIndex),
      buildExperimentRule(experiment),
      ...rules.slice(insertIndex),
    ],
    revision: (flag.revision ?? 0) + 1,
  });

  return await flag.save();
};

/**
 * Removes the rule of an experiment from its flag, and optionally sets the
 * value every visitor gets from now on.
 *
 * @param flag - Flag the experiment serves.
 * @param experimentKey - Key of the experiment.
 * @param value - New value of the flag, if any.
 */
export const removeExperimentRule = async (
  flag: FlagDocument,
  experimentKey: string,
  value?: FlagValue
): Promise<FlagDocument> => {
  const rules = flag.rules ?? [];
  const remainingRules = rules.filter(
    (rule) => rule.kind !== 'experiment' || rule.experimentKey !== experimentKey
  );

  if (remainingRules.length === rules.length && value === undefined) {
    return flag;
  }

  flag.set({
    rules: remainingRules,
    ...(value === undefined ? {} : { value }),
    revision: (flag.revision ?? 0) + 1,
  });

  return await flag.save();
};

/** Dictionary or table whose variants a content flag drives. */
export type ContentFlagTarget = { type: 'dictionary' | 'table'; name: string };

/**
 * Key of the content flag of a target: `content.<dictionaryKey>` or
 * `table.<tableName>`.
 *
 * @param target - Dictionary or table.
 */
export const getContentFlagKey = (target: ContentFlagTarget): string =>
  `${target.type === 'dictionary' ? 'content' : 'table'}.${target.name}`;

/**
 * Named variants of a dictionary or a table in an environment.
 *
 * @param scope - Project environment.
 * @param target - Dictionary or table.
 */
export const findTargetVariantNames = async (
  scope: FlagScope,
  target: ContentFlagTarget
): Promise<string[]> => {
  if (target.type === 'table') {
    return await findTableVariantNames(scope, target.name);
  }

  const variants = await DictionaryModel.distinct('variant', {
    key: target.name,
    projectIds: scope.projectId,
    environmentId: scope.environmentId,
    variant: { $type: 'string' },
  });

  return (variants as unknown[])
    .filter(
      (variant): variant is string =>
        typeof variant === 'string' && variant !== 'default'
    )
    .sort();
};

/**
 * Creates the implicit flag driving the variants of a dictionary or a table
 * (spec §3.3). Its values are `default` and the named variants of the target.
 *
 * @param scope - Project environment.
 * @param target - Dictionary or table.
 * @param creatorId - User creating the flag.
 * @throws GenericError `FLAG_CONTENT_TARGET_INVALID`, `FLAG_CONTENT_TARGET_CONFLICT`.
 */
export const createContentFlag = async (
  scope: FlagScope,
  target: ContentFlagTarget,
  creatorId: Types.ObjectId | string
): Promise<FlagDocument> => {
  const key = getContentFlagKey(target);

  if (key.length > FLAG_KEY_MAX_LENGTH || !FLAG_KEY_PATTERN.test(key)) {
    throw new GenericError('FLAG_CONTENT_TARGET_INVALID', { target });
  }

  const bindingField = target.type === 'dictionary' ? 'dictionaries' : 'tables';
  const conflictingFlag = await FlagModel.findOne({
    ...getScopeFilter(scope),
    [`content.${bindingField}`]: target.name,
  });

  if (conflictingFlag) {
    throw new GenericError('FLAG_CONTENT_TARGET_CONFLICT', {
      target,
      flagKey: conflictingFlag.key,
    });
  }

  const variantNames = await findTargetVariantNames(scope, target);

  if (variantNames.length === 0) {
    throw new GenericError('FLAG_CONTENT_TARGET_INVALID', { target });
  }

  return await FlagModel.create({
    ...scope,
    key,
    kind: 'content',
    type: 'string',
    values: ['default', ...variantNames],
    defaultValue: 'default',
    value: 'default',
    content: {
      dictionaries: target.type === 'dictionary' ? [target.name] : [],
      tables: target.type === 'table' ? [target.name] : [],
    },
    rules: [],
    revision: 0,
    isDeclared: true,
    creatorId,
  });
};

/**
 * Flag to delete. A running experiment needs its flag to pause or complete.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @throws GenericError `FLAG_NOT_FOUND`, `FLAG_IN_EXPERIMENT`.
 */
export const getDeletableFlag = async (
  scope: FlagScope,
  key: string
): Promise<FlagDocument> => {
  const flag = await getFlagByKey(scope, key);
  const experimentRule = (flag.rules ?? []).find(
    (rule) => rule.kind === 'experiment'
  );

  if (experimentRule) {
    throw new GenericError('FLAG_IN_EXPERIMENT', {
      key,
      experimentKey: experimentRule.experimentKey,
    });
  }

  return flag;
};

/**
 * Deletes a flag.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @returns The deleted flag.
 * @throws GenericError `FLAG_NOT_FOUND`, `FLAG_IN_EXPERIMENT`.
 */
export const deleteFlag = async (
  scope: FlagScope,
  key: string
): Promise<FlagDocument> => {
  const flag = await getDeletableFlag(scope, key);

  await flag.deleteOne();

  return flag;
};

type SyncFlagDeclarationsResult = {
  /** Every flag of the environment, after the synchronization. */
  flags: FlagDocument[];
  /** Flags created, or whose value fell back to the default. */
  changedFlags: FlagDocument[];
};

/**
 * Synchronizes the flags of an environment with the `flags` of a pushed
 * configuration (spec §6.2):
 * - a new key is created with its default value;
 * - an existing key gets the new declaration but keeps its value, unless the
 *   value is no longer valid (it then falls back to the default);
 * - a key absent from `declarations` is marked `isDeclared: false`, never
 *   deleted: another branch may still read it;
 * - with `contents`, each declared flag gets the dictionaries and tables that
 *   follow it in the configuration (none when absent from `contents`).
 *
 * @param scope - Project environment.
 * @param declarations - The `flags` of the configuration.
 * @param creatorId - User pushing the configuration.
 * @param contents - Content following each flag; omitted by older CLIs, the
 * stored binding is then kept.
 */
export const syncFlagDeclarations = async (
  scope: FlagScope,
  declarations: FlagsConfig,
  creatorId: Types.ObjectId | string,
  contents?: Record<string, FlagContentData>
): Promise<SyncFlagDeclarationsResult> => {
  const existingFlags = await FlagModel.find(getScopeFilter(scope));
  const existingFlagsByKey = new Map(
    existingFlags.map((flag) => [flag.key, flag])
  );
  const changedFlags: FlagDocument[] = [];

  for (const [key, declaration] of Object.entries(declarations)) {
    const defaultValue = getFlagDefaultValue(declaration);
    const declarationFields = {
      type: declaration.type,
      values:
        declaration.type === 'string' ? [...declaration.values] : undefined,
      defaultValue,
      description: declaration.description,
      isDeclared: true,
      ...(contents
        ? { content: contents[key] ?? { dictionaries: [], tables: [] } }
        : {}),
    };
    const existingFlag = existingFlagsByKey.get(key);

    if (!existingFlag) {
      changedFlags.push(
        await FlagModel.create({
          ...scope,
          ...declarationFields,
          kind: 'code',
          key,
          value: defaultValue,
          creatorId,
        })
      );
      continue;
    }

    const isValueStillValid = isValidFlagValue(declaration, existingFlag.value);

    existingFlag.set({
      ...declarationFields,
      ...(isValueStillValid
        ? {}
        : { value: defaultValue, revision: (existingFlag.revision ?? 0) + 1 }),
    });
    await existingFlag.save();

    if (!isValueStillValid) changedFlags.push(existingFlag);
  }

  await FlagModel.updateMany(
    {
      ...getScopeFilter(scope),
      key: { $nin: Object.keys(declarations) },
      // Content flags are created in the CMS, never declared in the config
      kind: { $ne: 'content' },
      isDeclared: true,
    },
    { $set: { isDeclared: false } }
  );

  return { flags: await findFlags(scope), changedFlags };
};
