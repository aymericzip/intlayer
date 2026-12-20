import type { ProviderVariantBase } from '@intlayer/types/dictionary';
import { isPlainObject } from '../core/paths';
import type { RecordVariantChain } from '../core/variants';
import type { DatabaseTableName } from './types';

/**
 * Default variant of `createDB({ variant })`, with the shapes of the provider
 * of dictionaries: one value or chain for every table, or a map keyed by table
 * name with a `default` entry.
 */
export type DefaultVariantOption = ProviderVariantBase<DatabaseTableName>;

/**
 * Returns the function giving the default variant of a table. A plain object
 * is always read as the per-table map; nest an object variant under a key:
 * `{ default: { tenant: 'school1' } }`.
 *
 * @param variant - Option of `createDB`.
 */
export const createDefaultVariantResolver =
  (variant: DefaultVariantOption | undefined) =>
  (table: string): RecordVariantChain | undefined => {
    if (variant === undefined) return undefined;
    if (!isPlainObject(variant)) return variant as RecordVariantChain;

    const variantMap = variant as Partial<Record<string, RecordVariantChain>>;

    return variantMap[table] ?? variantMap.default;
  };
