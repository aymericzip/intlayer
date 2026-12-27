import type { TranslationEstimateAPI } from '@intlayer/backend-contract/database';
import { DATABASE_LIMITS } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { getCreditTokens } from '@utils/AI/aiModelPricing';
import { convertTokensToCredits } from '@utils/aiCredits';
import type { RecordOperationContext } from './databaseRecord.service';
import { getUsedStorageBytes } from './databaseStorage.service';
import { toRecordObjectId } from './filterToMongo';
import type { RecordFilter } from './filterToMongo';
import { getRecordTranslationTargets } from './recordTranslationTargets';
import type { TableContext } from './tableContext';

/** Inputs of {@link estimateTranslation}. */
export type TranslationEstimateInput = {
  table: string;
  recordIds?: string[];
  fields?: string[];
  locales?: Locale[];
  /** Also retranslate the values written by hand and outdated ones. */
  overwriteManual?: boolean;
  /** Only the records Auto-fill still has to translate (spec §7.4). */
  pendingOnly?: boolean;
  /** Locales the member may write, `null` when unrestricted. */
  allowedLocales: Locale[] | null;
};

/** Rough number of tokens of a text: four characters per token. */
const CHARACTERS_PER_TOKEN = 4;

/** Fields, locales and records a translation covers. */
export type TranslationScope = {
  context: TableContext;
  /** Translatable paths the AI may fill (`autoFill: false` excluded). */
  fields: string[];
  targetLocales: Locale[];
  filter: RecordFilter;
};

/**
 * Resolves what a translation covers: the requested fields among those the AI
 * may fill, the requested locales the member may write, and the records.
 *
 * @param operationContext - Tables of the scope.
 * @param input - Records, fields and locales asked for.
 */
export const getTranslationScope = async (
  operationContext: RecordOperationContext,
  input: TranslationEstimateInput
): Promise<TranslationScope> => {
  const context = await operationContext.getTable(input.table);
  const fields = context.analysis.translatablePaths.filter(
    (path) =>
      context.analysis.fieldsByPath.get(path)?.translatable?.autoFill !==
        false &&
      (!input.fields?.length || input.fields.includes(path))
  );
  const targetLocales = (
    input.locales?.length ? input.locales : context.locales.locales
  ).filter(
    (locale) => !input.allowedLocales || input.allowedLocales.includes(locale)
  );
  const filter: RecordFilter = {
    ...(input.recordIds?.length
      ? {
          _id: {
            $in: input.recordIds.flatMap((recordId) => {
              const objectId = toRecordObjectId(recordId);

              return objectId ? [objectId] : [];
            }),
          },
        }
      : {}),
    ...(input.pendingOnly ? { hasPendingTranslations: true } : {}),
  };

  return { context, fields, targetLocales, filter };
};

/**
 * Estimates a translation before it runs (spec §6.6): values to fill, bytes
 * added to the organization storage and AI credits.
 *
 * @param operationContext - Storage and tables of the scope.
 * @param input - Records, fields and locales to translate.
 */
export const estimateTranslation = async (
  operationContext: RecordOperationContext,
  input: TranslationEstimateInput
): Promise<TranslationEstimateAPI> => {
  const { fields, targetLocales, filter } = await getTranslationScope(
    operationContext,
    input
  );

  let recordCount = 0;
  let valueCount = 0;
  let addedBytes = 0;
  let sourceTokenCount = 0;

  for await (const record of operationContext.store.iterateRecords(
    input.table,
    filter
  )) {
    const targets = getRecordTranslationTargets({
      record,
      paths: fields,
      locales: targetLocales,
      overwriteManual: input.overwriteManual,
    });

    for (const target of targets) {
      sourceTokenCount +=
        Buffer.byteLength(target.sourceValue) / CHARACTERS_PER_TOKEN;

      if (target.isMissing) {
        addedBytes +=
          Buffer.byteLength(target.sourceValue) +
          DATABASE_LIMITS.translationMetadataBytes;
      }
    }

    if (targets.length > 0) recordCount += 1;
    valueCount += targets.length;
  }

  const { storageLimitBytes, store } = operationContext;

  return {
    recordCount,
    valueCount,
    addedBytes: Math.round(addedBytes),
    availableBytes:
      storageLimitBytes === null
        ? null
        : Math.max(
            storageLimitBytes -
              (await getUsedStorageBytes(store.scope.organizationId)),
            0
          ),
    // The translation is about as long as its source
    aiCredits: convertTokensToCredits(
      getCreditTokens({
        inputTokens: sourceTokenCount,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        outputTokens: sourceTokenCount,
      })
    ),
  };
};
