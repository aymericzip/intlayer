import type {
  DatabaseRecordAPI,
  DatabaseVariantAPI,
  RecordActorAPI,
} from '@intlayer/backend-contract/database';
import {
  getAtPath,
  getLocaleFallbackChain,
  localizeRecordData,
  mergeVariantData,
  type PlainObject,
  type RecordTranslations,
  setAtPath,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { DatabaseActor, RecordDocument } from '@/types/database.types';
import { type TableContext, toWireValue } from './tableContext';

/** How a record is read (spec §7.6, §8.3). */
export type RecordReadOptions = {
  /** Resolve translatable fields to this locale, with fallback. */
  locale?: Locale;
  fallbackLocale?: Locale;
  /** Fields to return (dotted paths). */
  select?: string[];
  /** Return the status of each translatable field in `locale`. */
  withTranslationStatus?: boolean;
  /** A variant chain was requested: the response says which one was served. */
  withVariant?: boolean;
};

/** Copies an actor to its wire form. */
const toActorAPI = (
  actor: DatabaseActor | undefined
): RecordActorAPI | undefined =>
  actor ? { kind: actor.kind, id: actor.id } : undefined;

/**
 * Translation states of a record served through a variant: a field the
 * variant overrides takes the states of the variant (spec §8.3).
 */
const mergeVariantTranslations = (
  baseTranslations: RecordTranslations,
  variant: RecordDocument
): RecordTranslations => {
  const overriddenFields = new Set(Object.keys(variant.data));
  const isOverridden = (path: string): boolean =>
    overriddenFields.has(path.split('.')[0] ?? path);

  return {
    ...Object.fromEntries(
      Object.entries(baseTranslations).filter(([path]) => !isOverridden(path))
    ),
    ...Object.fromEntries(
      Object.entries(variant.translations ?? {}).filter(([path]) =>
        isOverridden(path)
      )
    ),
  };
};

/** Keeps the selected paths of a record content. */
const selectFields = (data: PlainObject, select: string[]): PlainObject =>
  select.reduce<PlainObject>((selectedData, path) => {
    const value = getAtPath(data, path);

    return value === undefined
      ? selectedData
      : setAtPath(selectedData, path, value);
  }, {});

/**
 * Builds the wire form of a stored record: the variant served merged in,
 * translatable fields resolved to the requested locale, selected fields only
 * and dates as ISO strings.
 *
 * @param context - Table.
 * @param record - Stored base record.
 * @param variant - Variant served, `null` for the base record.
 * @param options - Locale, selection and statuses.
 */
export const toRecordAPI = (
  context: TableContext,
  record: RecordDocument,
  variant: RecordDocument | null,
  options: RecordReadOptions = {}
): DatabaseRecordAPI => {
  let data = variant
    ? mergeVariantData(record.data, variant.data)
    : record.data;
  const translations = variant
    ? mergeVariantTranslations(record.translations ?? {}, variant)
    : (record.translations ?? {});
  let translationStatuses: DatabaseRecordAPI['translationStatuses'];

  if (options.locale) {
    const localized = localizeRecordData(
      data,
      translations,
      context.analysis.translatablePaths,
      getLocaleFallbackChain({
        locale: options.locale,
        fallbackLocale: options.fallbackLocale,
        defaultLocale: context.locales.defaultLocale,
        sourceLocale: record.sourceLocale,
      })
    );

    data = localized.data;
    if (options.withTranslationStatus) translationStatuses = localized.statuses;
  }

  if (options.select?.length) data = selectFields(data, options.select);

  const createdBy = toActorAPI(record.createdBy);
  const updatedBy = toActorAPI(variant?.updatedBy ?? record.updatedBy);

  return {
    _id: record._id.toHexString(),
    table: record.table,
    data: toWireValue(data) as PlainObject,
    sourceLocale: record.sourceLocale,
    ...(options.locale ? {} : { translations }),
    ...(translationStatuses ? { translationStatuses } : {}),
    ...(options.withVariant ? { variant: variant?.variant ?? null } : {}),
    schemaVersion: record.schemaVersion,
    schemaValid: record.schemaValid,
    createdAt: record.createdAt.toISOString(),
    updatedAt: (variant?.updatedAt ?? record.updatedAt).toISOString(),
    ...(createdBy ? { createdBy } : {}),
    ...(updatedBy ? { updatedBy } : {}),
  };
};

/**
 * Builds the wire form of a stored variant: its overridden fields only.
 *
 * @param variant - Stored variant.
 */
export const toVariantAPI = (variant: RecordDocument): DatabaseVariantAPI => ({
  variant: variant.variant ?? '',
  variantKey: variant.variantKey ?? '',
  data: toWireValue(variant.data) as PlainObject,
  translations: variant.translations ?? {},
  createdAt: variant.createdAt.toISOString(),
  updatedAt: variant.updatedAt.toISOString(),
});
