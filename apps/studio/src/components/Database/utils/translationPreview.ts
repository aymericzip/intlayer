import type { DatabaseTableOptionsAPI } from '@intlayer/backend-contract/database';
import {
  type AutoFillTarget,
  applyTranslatableWrite,
  type FieldTranslations,
  type LocalizedValue,
  type TranslationStatus,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';

/**
 * Auto-fill settings of a field, as the backend derives them (spec §7.4).
 *
 * @param options - Options of the table.
 * @param fieldAutoFill - `autoFill` of `translatable()`, `true` by default.
 * @param projectLocales - Locales of the project, the default targets.
 */
export const getAutoFillTarget = (
  options: Pick<DatabaseTableOptionsAPI, 'autoFill'>,
  fieldAutoFill: boolean | undefined,
  projectLocales: Locale[]
): AutoFillTarget => {
  const tableAutoFill = options.autoFill ?? false;
  const settings = typeof tableAutoFill === 'object' ? tableAutoFill : {};

  return {
    enabled: Boolean(tableAutoFill) && fieldAutoFill !== false,
    locales: settings.locales ?? projectLocales,
    overwriteManual: settings.overwriteManual ?? false,
  };
};

/** Inputs of {@link previewTranslatableEdit}. */
export type TranslatableEditInput = {
  savedValue: LocalizedValue | undefined;
  savedTranslations: FieldTranslations | undefined;
  draftValue: LocalizedValue | undefined;
  sourceLocale: Locale;
  autoFill: AutoFillTarget;
};

/** Statuses a field will have once saved, shown before saving. */
export type TranslatableEditPreview = {
  /** Status per locale after the save. */
  statuses: Partial<Record<Locale, TranslationStatus>>;
  /** Locales edited in the draft. */
  changedLocales: Locale[];
  /** Translations that become `stale` or `pending` (UI-34). */
  invalidatedCount: number;
};

/** Statuses that a source change turns into a retranslation. */
const INVALIDATED_STATUSES: ReadonlySet<TranslationStatus | undefined> =
  new Set(['stale', 'pending']);

/**
 * Predicts the statuses of a translatable field after saving the draft, with
 * the same rules as the backend (spec §7.3): an edited locale becomes
 * `manual` (UI-33); an edited source sends the other translations back to
 * `pending` or `stale` (UI-34).
 *
 * @param input - Saved and edited values, source locale and Auto-fill.
 */
export const previewTranslatableEdit = ({
  savedValue,
  savedTranslations,
  draftValue,
  sourceLocale,
  autoFill,
}: TranslatableEditInput): TranslatableEditPreview => {
  const changedValues = Object.fromEntries(
    Object.entries(draftValue ?? {}).filter(
      ([locale, value]) => savedValue?.[locale as Locale] !== value
    )
  ) as LocalizedValue;
  const changedLocales = Object.keys(changedValues) as Locale[];

  const { translations } = applyTranslatableWrite({
    previousValue: savedValue,
    previousTranslations: savedTranslations,
    input: changedValues,
    locale: sourceLocale,
    sourceLocale,
    autoFill,
    // Any hash differing from the saved one: only edited values are written
    hashValue: (value) => `preview:${value}`,
    now: new Date(0).toISOString(),
  });

  const statuses = Object.fromEntries(
    Object.entries(translations).map(([locale, state]) => [
      locale,
      state?.status,
    ])
  ) as Partial<Record<Locale, TranslationStatus>>;

  const invalidatedCount = (Object.keys(statuses) as Locale[]).filter(
    (locale) =>
      locale !== sourceLocale &&
      !changedLocales.includes(locale) &&
      INVALIDATED_STATUSES.has(statuses[locale]) &&
      // A translation that existed: locales never translated are not counted
      savedTranslations?.[locale]?.status !== undefined &&
      savedTranslations[locale]?.status !== statuses[locale]
  ).length;

  return { statuses, changedLocales, invalidatedCount };
};
