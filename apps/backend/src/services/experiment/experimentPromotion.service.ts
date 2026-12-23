import { isDeepStrictEqual } from 'node:util';
import type { ExperimentPromotionIssue } from '@intlayer/backend-contract/experiment';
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
type ExperimentPromotionResult = {
  experiment: ExperimentDocument;
  /** Flag whose value or rules changed. */
  updatedFlag?: FlagDocument;
  /** Content flag removed once its target holds the winner. */
  deletedFlag?: FlagDocument;
  /** Dictionaries rewritten or deleted by the content promotion. */
  updatedDictionaries: DictionaryDocument[];
  deletedDictionaries: DictionaryDocument[];
  /** Dictionaries and records that could not be promoted. */
  issues: ExperimentPromotionIssue[];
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

/** Coordinates of an entry inside its key: collection item and locale. */
const getEntryCoordinates = ({ item, locale }: DictionaryDocument): string =>
  JSON.stringify([item ?? null, locale ?? null]);

/**
 * Merges the winning variant of a dictionary into its default entry, as a new
 * version. Each collection item and each locale is merged into its own default
 * entry. The variant is left in place: running it again changes nothing.
 *
 * @param scope - Project environment.
 * @param dictionaryKey - Key of the dictionary.
 * @param variantName - Winning variant.
 * @returns The dictionaries rewritten, the variants merged and what could not
 * be promoted.
 */
const mergeDictionaryVariant = async (
  scope: FlagScope,
  dictionaryKey: string,
  variantName: string
): Promise<{
  updated: DictionaryDocument[];
  merged: DictionaryDocument[];
  issues: ExperimentPromotionIssue[];
}> => {
  const dictionaries = await DictionaryModel.find({
    key: dictionaryKey,
    projectIds: scope.projectId,
    environmentId: scope.environmentId,
    variant: { $in: [null, 'default', variantName] },
  });
  const variants = dictionaries.filter(
    ({ variant }) => variant === variantName
  );
  const defaultEntries = new Map(
    dictionaries
      .filter(({ variant }) => variant !== variantName)
      .map((dictionary) => [getEntryCoordinates(dictionary), dictionary])
  );
  const missingDefaultIssue: ExperimentPromotionIssue = {
    type: 'dictionary',
    name: dictionaryKey,
    reason: 'DEFAULT_ENTRY_NOT_FOUND',
  };

  // Declared in the code only (`.content.ts`), or absent from the environment
  if (dictionaries.length === 0) {
    return { updated: [], merged: [], issues: [missingDefaultIssue] };
  }

  const updated: DictionaryDocument[] = [];
  const merged: DictionaryDocument[] = [];
  let isDefaultEntryMissing = false;

  for (const variant of variants) {
    const defaultEntry = defaultEntries.get(getEntryCoordinates(variant));

    if (!defaultEntry) {
      isDefaultEntryMissing = true;
      continue;
    }

    const defaultContent = getLastContent(defaultEntry);
    const mergedContent = mergeVariantContent(
      defaultContent,
      getLastContent(variant)
    );

    // Already merged by a promotion that could not complete
    if (!isDeepStrictEqual(mergedContent, defaultContent)) {
      updated.push(
        await dictionaryService.updateDictionaryById(defaultEntry.id, {
          content: new Map(defaultEntry.content).set(
            dictionaryService.incrementVersion(defaultEntry),
            { content: mergedContent as never }
          ),
        })
      );
    }

    merged.push(variant);
  }

  return {
    updated,
    merged,
    issues: isDefaultEntryMissing ? [missingDefaultIssue] : [],
  };
};

/**
 * Promotes the winner of an experiment (spec §7), in two steps:
 *
 * - `live`: the experiment completes, its rule leaves the flag and the flag
 *   takes the winning value. Every visitor gets the winner within seconds.
 * - `content`: after `live`, the winning variant becomes the default content
 *   of the linked dictionaries and tables. A content flag is then deleted. A
 *   code flag keeps the winning value: the code may read it, and without its
 *   variant it serves the default entry, which holds the winner.
 *
 * When a part of the content cannot be promoted, `issues` lists it, the flag
 * and the variants of the dictionaries stay, and the step can run again.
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
    issues: [],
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
  const mergedVariants: DictionaryDocument[] = [];

  // The default entry already holds the winner when the control wins
  if (variantName !== undefined) {
    for (const dictionaryKey of flag.content?.dictionaries ?? []) {
      const { updated, merged, issues } = await mergeDictionaryVariant(
        scope,
        dictionaryKey,
        variantName
      );

      result.updatedDictionaries.push(...updated);
      mergedVariants.push(...merged);
      result.issues.push(...issues);
    }

    for (const table of flag.content?.tables ?? []) {
      const { failures } = await runTableVariantAction(
        createOperationContext(),
        table,
        variantName,
        'promote',
        { keepVariant }
      );

      result.issues.push(
        ...failures.map((failure) => ({
          type: 'table' as const,
          name: table,
          ...failure,
        }))
      );
    }
  }

  // The flag keeps serving the winner until everything is promoted
  if (result.issues.length > 0) return result;

  if (!keepVariant && mergedVariants.length > 0) {
    await DictionaryModel.deleteMany({
      _id: { $in: mergedVariants.map((dictionary) => dictionary.id) },
    });
    result.deletedDictionaries = mergedVariants;
  }

  if (flag.kind === 'content') {
    await flag.deleteOne();
    result.deletedFlag = flag;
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
