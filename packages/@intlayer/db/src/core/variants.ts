import type {
  DictionaryVariantChain,
  DictionaryVariantValue,
} from '@intlayer/types/dictionary';
import { hashCanonicalJson } from './canonicalJson';
import { DatabaseError } from './DatabaseError';
import { isPlainObject, type PlainObject } from './paths';
import type { NormalizedVariantsOptions } from './tableDefinition';

/** Variant of a record: a name (`'short_title'`) or an object (`{ tenant: 'school1' }`). */
export type RecordVariantValue = DictionaryVariantValue;

/**
 * Variant selector of a read: one value, or a preference chain tried left to
 * right. `'default'` designates the base record.
 */
export type RecordVariantChain = DictionaryVariantChain;

/** Name designating the base record. */
export const DEFAULT_VARIANT = 'default';

/** Prefix of the key of an object variant. */
const OBJECT_VARIANT_KEY_PREFIX = 'sha256:';

/**
 * Key identifying a variant in storage and URLs: the name of a named variant,
 * `sha256:<hex>` of the canonical JSON of an object variant. Two objects with
 * the same entries in another order give the same key.
 *
 * @param variant - Variant value.
 */
export const getVariantKey = async (
  variant: RecordVariantValue
): Promise<string> =>
  typeof variant === 'string' ? variant : hashCanonicalJson(variant);

/** Whether a variant key designates an object variant. */
export const isObjectVariantKey = (variantKey: string): boolean =>
  variantKey.startsWith(OBJECT_VARIANT_KEY_PREFIX);

/**
 * Turns a selector into the ordered list of variant keys to try, without
 * `'default'` (the base is always the last resort).
 *
 * @param chain - Selector of the read, possibly undefined.
 */
export const getVariantKeyChain = async (
  chain: RecordVariantChain | undefined
): Promise<string[]> => {
  if (chain === undefined) return [];

  const values: readonly RecordVariantValue[] = Array.isArray(chain)
    ? chain
    : [chain as RecordVariantValue];
  const keys: string[] = [];

  for (const value of values) {
    if (value === DEFAULT_VARIANT) break;

    keys.push(await getVariantKey(value));
  }

  return [...new Set(keys)];
};

/**
 * Picks the variant to serve: the first key of the chain the record has.
 *
 * @param keyChain - Keys from {@link getVariantKeyChain}.
 * @param availableKeys - Variant keys the record has.
 * @returns The chosen key, or `null` for the base record.
 */
export const pickVariantKey = (
  keyChain: string[],
  availableKeys: ReadonlySet<string>
): string | null =>
  keyChain.find((variantKey) => availableKeys.has(variantKey)) ?? null;

/**
 * Applies the fields a variant overrides on its base record, field by field.
 * Absent fields are inherited; a translatable field is replaced as a whole,
 * with its own translations.
 *
 * @param baseData - Content of the base record.
 * @param variantData - Overridden fields only.
 */
export const mergeVariantData = (
  baseData: PlainObject,
  variantData: PlainObject
): PlainObject => {
  const mergedData: PlainObject = { ...baseData };

  for (const [field, value] of Object.entries(variantData)) {
    if (value !== undefined) mergedData[field] = value;
  }

  return mergedData;
};

/** Context of {@link assertVariantAllowed}. */
export type AssertVariantAllowedOptions = {
  table: string;
  options: NormalizedVariantsOptions;
};

/**
 * Checks that a table accepts a variant before it is written.
 *
 * @param variant - Variant to write.
 * @param context - Table name and variant options.
 * @throws DatabaseError `INVALID_ARGUMENTS` when the variant is refused.
 */
export const assertVariantAllowed = (
  variant: RecordVariantValue,
  { table, options }: AssertVariantAllowedOptions
): void => {
  const refuse = (reason: string): never => {
    throw new DatabaseError('INVALID_ARGUMENTS', { table, reason }, reason);
  };

  if (!options.enabled) refuse(`Table "${table}" does not accept variants.`);

  if (typeof variant === 'string') {
    if (variant === DEFAULT_VARIANT) {
      refuse('"default" designates the base record.');
    }
    if (options.names && !options.names.includes(variant)) {
      refuse(`Variant "${variant}" is not declared for table "${table}".`);
    }

    return;
  }

  if (!isPlainObject(variant) || Object.keys(variant).length === 0) {
    refuse('An object variant needs at least one entry.');
  }
  if (!options.objects) {
    refuse(`Table "${table}" does not accept object variants.`);
  }
};

/**
 * Fields a variant cannot override in V1: `unique` fields and references, so
 * uniqueness and relations never depend on the variant read (spec §8.3).
 *
 * @param variantData - Fields of the variant.
 * @param protectedFields - Unique and reference fields of the table.
 * @returns The overridden protected fields.
 */
export const findProtectedVariantFields = (
  variantData: PlainObject,
  protectedFields: ReadonlySet<string>
): string[] =>
  Object.keys(variantData).filter((field) => protectedFields.has(field));
