import { getFlagContentVariant } from '@intlayer/core/flags';
import type { FlagValue } from '@intlayer/types/flag';
import { DictionaryModel } from '@schemas/dictionary.schema';
import {
  type RecordOperationContext,
  runTableVariantAction,
} from '@services/database/databaseRecord.service';
import * as dictionaryService from '@services/dictionary.service';
import {
  type FlagScope,
  getFlagByKey,
  removeExperimentRule,
} from '@services/flag.service';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type { DictionaryDocument } from '@/types/dictionary.types';
import type { ExperimentDocument } from '@/types/experiment.types';
import type { FlagDocument } from '@/types/flag.types';
import {
  createHistoryEntry,
  getExperimentByKey,
  recordExperimentPromotion,
} from './experiment.service';

/** Result of a promotion: what changed, for the live sync notifications. */
export type ExperimentPromotionResult = {
  experiment: ExperimentDocument;
  /** Flag whose value or rules changed. */
  updatedFlag?: FlagDocument;
  /** Content flag removed once its target holds the winner. */
  deletedFlag?: FlagDocument;
  /** Dictionaries rewritten or deleted by the content promotion. */
  updatedDictionaries: DictionaryDocument[];
  deletedDictionaries: DictionaryDocument[];
  /** Records of tables that could not be promoted. */
  tableFailures: { table: string; recordId: string; reason: string }[];
};

/** Whether a value is a plain object (not an array). */
const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Merges the overrides of a variant into the default content: objects merge
 * key by key, any other value of the variant replaces the default one.
 *
 * @param defaultContent - Content of the default entry.
 * @param variantContent - Content of the variant.
 */
export const mergeVariantContent = (
  defaultContent: unknown,
  variantContent: unknown
): unknown => {
  if (!isPlainObject(defaultContent) || !isPlainObject(variantContent)) {
    return variantContent === undefined ? defaultContent : variantContent;
  }

  const merged: Record<string, unknown> = { ...defaultContent };

  for (const [key, value] of Object.entries(variantContent)) {
    merged[key] = mergeVariantContent(defaultContent[key], value);
  }

  return merged;
};

/**
 * Content of the last version of a dictionary.
 *
 * @param dictionary - Stored dictionary.
 */
const getLastContent = (dictionary: DictionaryDocument): unknown => {
  const versions = [...(dictionary.content?.keys() ?? [])];
  const lastVersion = versions[versions.length - 1];

  return lastVersion ? dictionary.content.get(lastVersion)?.content : undefined;
};

/**
 * Merges the winning variant of a dictionary into its default entry, as a
 * new version, and deletes the variant unless it is kept.
 *
 * @param scope - Project environment.
 * @param dictionaryKey - Key of the dictionary.
 * @param variantName - Winning variant.
 * @param keepVariant - Keep the variant after the merge.
 */
const promoteDictionaryVariant = async (
  scope: FlagScope,
  dictionaryKey: string,
  variantName: string,
  keepVariant: boolean
): Promise<{
  updated?: DictionaryDocument;
  deleted: DictionaryDocument[];
}> => {
  const [defaultDictionary] = await DictionaryModel.find({
    key: dictionaryKey,
    projectIds: scope.projectId,
    variant: { $in: [null, 'default'] },
    item: { $in: [null] },
  });
  const variantDictionaries = await DictionaryModel.find({
    key: dictionaryKey,
    projectIds: scope.projectId,
    variant: variantName,
  });
  const [variantDictionary] = variantDictionaries;

  // A local dictionary (`.content.ts`) is promoted by the CLI, not here
  if (!defaultDictionary || !variantDictionary) return { deleted: [] };

  const mergedContent = mergeVariantContent(
    getLastContent(defaultDictionary),
    getLastContent(variantDictionary)
  );
  const updated = await dictionaryService.updateDictionaryById(
    defaultDictionary.id,
    {
      content: new Map(defaultDictionary.content).set(
        dictionaryService.incrementVersion(defaultDictionary),
        { content: mergedContent as never }
      ),
    }
  );

  if (keepVariant) return { updated, deleted: [] };

  await DictionaryModel.deleteMany({
    _id: { $in: variantDictionaries.map((dictionary) => dictionary.id) },
  });

  return { updated, deleted: variantDictionaries };
};

/**
 * Promotes the winner of an experiment (spec §7), in two steps:
 *
 * - `live`: the experiment completes, its rule leaves the flag and the flag
 *   takes the winning value. Every visitor gets the winner within seconds.
 * - `content`: after `live`, the winning variant becomes the default content
 *   of the linked dictionaries and tables, then the flag stops driving them:
 *   a content flag is deleted, a code flag goes back to its default.
 *
 * @param scope - Project environment.
 * @param key - Key of the experiment.
 * @param options - Step, winner and whether to keep the variants.
 * @param userId - User promoting.
 * @param createOperationContext - Data plane of the environment, for tables.
 * @throws GenericError `EXPERIMENT_NOT_FOUND`, `EXPERIMENT_STATUS_INVALID`, `EXPERIMENT_INVALID`.
 */
export const promoteExperiment = async (
  scope: FlagScope,
  key: string,
  options: {
    step: 'live' | 'content';
    winnerValue?: FlagValue;
    keepVariant?: boolean;
  },
  userId: Types.ObjectId | string,
  createOperationContext: () => RecordOperationContext
): Promise<ExperimentPromotionResult> => {
  const experiment = await getExperimentByKey(scope, key);
  const result: ExperimentPromotionResult = {
    experiment,
    updatedDictionaries: [],
    deletedDictionaries: [],
    tableFailures: [],
  };

  if (experiment.status === 'draft' || experiment.status === 'archived') {
    throw new GenericError('EXPERIMENT_STATUS_INVALID', {
      key,
      status: experiment.status,
    });
  }

  if (options.step === 'live') {
    const winnerValue = options.winnerValue ?? experiment.winnerValue;
    const isArmValue = experiment.arms.some((arm) => arm.value === winnerValue);

    if (winnerValue === undefined || !isArmValue) {
      throw new GenericError('EXPERIMENT_INVALID', {
        issues: [{ code: 'WINNER_INVALID' }],
      });
    }

    result.updatedFlag = await removeExperimentRule(
      await getFlagByKey(scope, experiment.flagKey),
      experiment.key,
      winnerValue
    );
    result.experiment = await recordExperimentPromotion(
      experiment,
      createHistoryEntry(
        { kind: 'promotion', to: String(winnerValue), target: 'live' },
        userId
      ),
      {
        winnerValue,
        promotion: { ...experiment.promotion, liveAt: new Date() },
      }
    );

    return result;
  }

  if (!experiment.promotion?.liveAt || experiment.winnerValue === undefined) {
    throw new GenericError('EXPERIMENT_STATUS_INVALID', {
      key,
      step: 'content',
    });
  }

  const flag = await getFlagByKey(scope, experiment.flagKey);
  const variantName = getFlagContentVariant(flag.key, experiment.winnerValue);
  const keepVariant = options.keepVariant ?? false;

  // The default entry already holds the winner when the control wins
  if (variantName !== undefined) {
    for (const dictionaryKey of flag.content?.dictionaries ?? []) {
      const { updated, deleted } = await promoteDictionaryVariant(
        scope,
        dictionaryKey,
        variantName,
        keepVariant
      );

      if (updated) result.updatedDictionaries.push(updated);
      result.deletedDictionaries.push(...deleted);
    }

    for (const table of flag.content?.tables ?? []) {
      const operationContext = createOperationContext();
      const promotion = await runTableVariantAction(
        operationContext,
        table,
        variantName,
        'promote'
      );

      result.tableFailures.push(
        ...promotion.failures.map((failure) => ({ table, ...failure }))
      );

      if (!keepVariant) {
        await runTableVariantAction(
          operationContext,
          table,
          variantName,
          'delete'
        );
      }
    }
  }

  if (flag.kind === 'content') {
    await flag.deleteOne();
    result.deletedFlag = flag;
  } else {
    flag.set({ value: flag.defaultValue, revision: (flag.revision ?? 0) + 1 });
    result.updatedFlag = await flag.save();
  }

  result.experiment = await recordExperimentPromotion(
    experiment,
    createHistoryEntry(
      {
        kind: 'promotion',
        to: String(experiment.winnerValue),
        target: 'content',
      },
      userId
    ),
    {
      promotion: { ...experiment.promotion, contentAt: new Date() },
    }
  );

  return result;
};
