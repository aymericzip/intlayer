import type {
  DatabaseTableOptionsAPI,
  DatabaseVariantValue,
} from '@intlayer/backend-contract/database';
import {
  DEFAULT_VARIANT,
  isPlainObject,
  type TableField,
} from '@intlayer/db/core';

/**
 * Fields a variant cannot override (spec §8.3, UI-42): `unique` fields and
 * references, so that uniqueness and relations never depend on the variant.
 *
 * @param fields - Top-level fields of the table.
 * @param options - Options of the table.
 */
export const getProtectedVariantFields = (
  fields: TableField[],
  options: Pick<DatabaseTableOptionsAPI, 'indexes'>
): Set<string> => {
  const uniqueFields = options.indexes
    .filter((index) => index.unique)
    .flatMap((index) => index.fields);

  return new Set([
    ...uniqueFields,
    ...fields.filter((field) => field.reference).map((field) => field.path),
  ]);
};

/** Why a variant name is refused. */
export type VariantNameIssue = 'empty' | 'reserved' | 'notAllowed' | 'exists';

/**
 * Checks a named variant before adding it to a record (UI-41): only the
 * names allowed by the configuration, never `default`.
 *
 * @param name - Name typed or picked.
 * @param options - Variants options of the table.
 * @param existingKeys - Variant keys the record already has.
 */
export const getVariantNameIssue = (
  name: string,
  options: Pick<DatabaseTableOptionsAPI, 'variants'>,
  existingKeys: string[]
): VariantNameIssue | null => {
  const trimmedName = name.trim();

  if (!trimmedName) return 'empty';
  if (trimmedName === DEFAULT_VARIANT) return 'reserved';
  if (options.variants.names && !options.variants.names.includes(trimmedName)) {
    return 'notAllowed';
  }
  if (existingKeys.includes(trimmedName)) return 'exists';

  return null;
};

/**
 * Label of a variant tab: its name, or a summary of an object variant
 * (`tenant: school1`).
 *
 * @param variant - Variant value.
 */
export const formatVariantLabel = (variant: DatabaseVariantValue): string =>
  typeof variant === 'string'
    ? variant
    : Object.entries(variant)
        .map(([key, value]) => `${key}: ${String(value)}`)
        .join(', ');

/**
 * Fields of the base record a variant replaces, as listed before applying
 * it to the base (UI-41).
 *
 * @param variantData - Fields overridden by the variant.
 */
export const getOverriddenFields = (
  variantData: Record<string, unknown>
): string[] =>
  Object.entries(variantData)
    .filter(([, value]) => value !== undefined)
    .map(([field]) => field);

/**
 * Whether a value is an object variant (`{ tenant: 'school1' }`).
 *
 * @param variant - Variant value.
 */
export const isObjectVariant = (
  variant: DatabaseVariantValue
): variant is Record<string, string | number> => isPlainObject(variant);

/** One criterion of a composed variant, as typed in the form. */
export type VariantDimension = { key: string; value: string };

/**
 * Object variant built from criteria (`{ country: 'fr', target: 'MARKETING' }`).
 * `null` when no criterion is filled, a row is half filled or a key repeats.
 *
 * @param dimensions - Rows typed in the form, empty rows ignored.
 */
export const toObjectVariant = (
  dimensions: VariantDimension[]
): Record<string, string> | null => {
  const filledDimensions = dimensions
    .map(({ key, value }) => ({ key: key.trim(), value: value.trim() }))
    .filter(({ key, value }) => key || value);

  if (
    filledDimensions.length === 0 ||
    filledDimensions.some(({ key, value }) => !key || !value) ||
    new Set(filledDimensions.map(({ key }) => key)).size !==
      filledDimensions.length
  ) {
    return null;
  }

  return Object.fromEntries(
    filledDimensions.map(({ key, value }) => [key, value])
  );
};
