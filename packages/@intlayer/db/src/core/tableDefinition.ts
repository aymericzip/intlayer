import type {
  DatabaseTableConfig,
  DatabaseTableIndex,
} from '@intlayer/types/config';
import {
  type NormalizedOwnerRule,
  type NormalizedPublicRead,
  normalizeOwnerRule,
  normalizePublicRead,
} from './accessRules';
import type { JsonSchemaNode } from './jsonSchema';

/** Index in its explicit form. */
export type NormalizedTableIndex = {
  fields: string[];
  unique: boolean;
};

/** Variants accepted by a table, in their explicit form. */
export type NormalizedVariantsOptions = {
  enabled: boolean;
  /** Allowed names; `null` accepts any name. */
  names: string[] | null;
  objects: boolean;
};

/** Options of a table, in their explicit form. */
export type NormalizedTableOptions = Omit<
  DatabaseTableConfig,
  'indexes' | 'variants' | 'publicRead' | 'owner'
> & {
  indexes: NormalizedTableIndex[];
  variants: NormalizedVariantsOptions;
  publicRead: NormalizedPublicRead;
  owner: NormalizedOwnerRule | null;
};

/**
 * A table as pushed to the backend: its JSON Schema, the hash identifying the
 * schema version, and its options.
 */
export type TableDefinition = {
  name: string;
  description?: string;
  jsonSchema: JsonSchemaNode;
  /** `sha256:<hex>` of the canonical JSON Schema. */
  schemaHash: string;
  options: NormalizedTableOptions;
};

/**
 * Expands the `['price']` shorthand into `{ fields: ['price'], unique: false }`.
 *
 * @param index - Index as declared in the configuration.
 */
export const normalizeTableIndex = (
  index: DatabaseTableIndex
): NormalizedTableIndex =>
  Array.isArray(index)
    ? { fields: [...index], unique: false }
    : { fields: [...index.fields], unique: index.unique ?? false };

/**
 * Expands the table options declared in `database.tables` into their explicit
 * form.
 *
 * @param tableConfig - Options of the table, possibly undefined.
 */
export const normalizeTableOptions = (
  tableConfig: DatabaseTableConfig = {}
): NormalizedTableOptions => {
  const {
    indexes = [],
    variants = false,
    publicRead,
    owner,
    ...rest
  } = tableConfig;

  return {
    ...rest,
    indexes: indexes.map(normalizeTableIndex),
    publicRead: normalizePublicRead(publicRead),
    owner: normalizeOwnerRule(owner),
    variants:
      typeof variants === 'boolean'
        ? { enabled: variants, names: null, objects: variants }
        : {
            enabled: true,
            names: variants.names ?? null,
            objects: variants.objects ?? false,
          },
  };
};
