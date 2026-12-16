import {
  getAtPath,
  isPlainObject,
  type RecordTranslations,
  type TranslationStatus,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';

/** Statuses filled by Auto-fill, besides missing values (spec §7.2). */
const FILLED_STATUSES = new Set<TranslationStatus>(['pending', 'failed']);

/** Statuses only filled with `overwriteManual`: a value written by hand. */
const OVERWRITTEN_STATUSES = new Set<TranslationStatus>(['manual', 'stale']);

/** One value Auto-fill has to write. */
export type RecordTranslationTarget = {
  path: string;
  locale: Locale;
  sourceValue: string;
  /** No value yet: the translation adds bytes to the storage. */
  isMissing: boolean;
};

/** Inputs of {@link getRecordTranslationTargets}. */
export type RecordTranslationTargetsInput = {
  record: {
    data: Record<string, unknown>;
    sourceLocale: Locale;
    translations?: RecordTranslations;
  };
  /** Translatable paths to consider. */
  paths: string[];
  locales: Locale[];
  /** Also retranslate values written by hand and outdated ones. */
  overwriteManual?: boolean;
};

/**
 * Values of a record Auto-fill has to write: missing, waiting or failed
 * locales of each translatable field. Values written by hand are kept, as for
 * dictionaries, unless `overwriteManual`.
 *
 * @param input - Record, fields and target locales.
 */
export const getRecordTranslationTargets = ({
  record,
  paths,
  locales,
  overwriteManual = false,
}: RecordTranslationTargetsInput): RecordTranslationTarget[] => {
  const targets: RecordTranslationTarget[] = [];

  for (const path of paths) {
    // Values inside arrays have no translation state of their own
    if (path.includes('[]')) continue;

    const values = getAtPath(record.data, path);

    if (!isPlainObject(values)) continue;

    const sourceValue = values[record.sourceLocale];

    if (typeof sourceValue !== 'string' || sourceValue.trim() === '') continue;

    const fieldTranslations = record.translations?.[path] ?? {};

    for (const locale of locales) {
      if (locale === record.sourceLocale) continue;

      const isMissing = values[locale] === undefined || values[locale] === '';
      const status = fieldTranslations[locale]?.status;
      const isSelected =
        isMissing ||
        (status !== undefined && FILLED_STATUSES.has(status)) ||
        (overwriteManual &&
          status !== undefined &&
          OVERWRITTEN_STATUSES.has(status));

      if (isSelected) {
        targets.push({ path, locale, sourceValue, isMissing });
      }
    }
  }

  return targets;
};
