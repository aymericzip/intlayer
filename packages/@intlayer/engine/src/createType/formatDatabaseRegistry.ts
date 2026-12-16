import type { DatabaseConfig } from '@intlayer/types/config';
import { zodToTsString } from './zodToTsString';

/** A zod 4 schema, read structurally so any zod copy works. */
type ZodSchemaLike = {
  _zod?: { def?: ZodDefinitionLike };
  def?: ZodDefinitionLike;
  meta?: () => Record<string, unknown> | undefined;
};

/** The part of a zod definition read here. */
type ZodDefinitionLike = {
  type?: string;
  innerType?: ZodSchemaLike;
  element?: ZodSchemaLike;
  shape?: Record<string, ZodSchemaLike>;
};

/**
 * Field metadata set by `translatable()` and `id()` of `@intlayer/db/schema`,
 * under the `intlayer` key of `.meta()`.
 */
type FieldMetadata = { translatable?: boolean; ref?: string };

/** Wrappers that keep the metadata on their inner schema. */
const WRAPPER_TYPES = new Set([
  'optional',
  'nullable',
  'default',
  'prefault',
  'readonly',
  'catch',
  'nonoptional',
]);

const getDefinition = (schema: ZodSchemaLike): ZodDefinitionLike =>
  schema._zod?.def ?? schema.def ?? {};

/** Schema under its optional, nullable and default wrappers. */
const unwrapSchema = (schema: ZodSchemaLike): ZodSchemaLike => {
  let current = schema;

  while (WRAPPER_TYPES.has(getDefinition(current).type ?? '')) {
    const innerType = getDefinition(current).innerType;

    if (!innerType) break;
    current = innerType;
  }

  return current;
};

/** Intlayer metadata of a field, read on the schema itself. */
const getFieldMetadata = (schema: ZodSchemaLike): FieldMetadata => {
  const metadata = schema.meta?.()?.intlayer;

  return typeof metadata === 'object' && metadata !== null
    ? (metadata as FieldMetadata)
    : {};
};

/** Target table of a reference field (`id()` or an array of `id()`). */
const getReferenceTarget = (schema: ZodSchemaLike): string | undefined => {
  const unwrapped = unwrapSchema(schema);
  const definition = getDefinition(unwrapped);
  const target =
    definition.type === 'array' && definition.element
      ? getFieldMetadata(unwrapSchema(definition.element)).ref
      : getFieldMetadata(unwrapped).ref;

  return typeof target === 'string' ? target : undefined;
};

/** Whether a field holds a list (array of ids). */
const isArrayField = (schema: ZodSchemaLike): boolean =>
  getDefinition(unwrapSchema(schema)).type === 'array';

/** Top-level fields of an object schema. */
const getShape = (schema: ZodSchemaLike): Record<string, ZodSchemaLike> =>
  getDefinition(unwrapSchema(schema)).shape ?? {};

/** Formats an object type literal from its entries. */
const formatObjectType = (entries: string[]): string =>
  entries.length ? `{ ${entries.join('; ')} }` : '{}';

/**
 * Formats the body of `__DatabaseRegistry`: per table of `database.tables`,
 * the shape of its schema (dates as `Date`), the translatable fields, the
 * target of each reference and the relations available to `include`. Tables
 * without a schema are skipped: `intlayer db push` reports them.
 *
 * @param schemas - `schemas` of the configuration.
 * @param database - `database` of the configuration.
 */
export const formatDatabaseRegistry = (
  schemas: Record<string, unknown> | undefined,
  database: DatabaseConfig | undefined
): string =>
  Object.entries(database?.tables ?? {})
    .flatMap(([tableName, tableConfig]) => {
      const schema = schemas?.[tableName] as ZodSchemaLike | undefined;

      if (!schema) return [];

      const shape = getShape(schema);
      const translatableFields = Object.entries(shape)
        .filter(
          ([, fieldSchema]) =>
            getFieldMetadata(unwrapSchema(fieldSchema)).translatable === true
        )
        .map(([fieldName]) => JSON.stringify(fieldName));
      const references = Object.entries(shape).flatMap(
        ([fieldName, fieldSchema]) => {
          const target = getReferenceTarget(fieldSchema);

          return target
            ? [`${JSON.stringify(fieldName)}: ${JSON.stringify(target)}`]
            : [];
        }
      );
      const relations = Object.entries(tableConfig.relations ?? {}).flatMap(
        ([relationName, relation]) => {
          const isInverse = relation.table !== undefined;
          const fieldSchema = isInverse
            ? getShape(schemas?.[relation.table ?? ''] ?? {})[relation.field]
            : shape[relation.field];
          const relatedTable = isInverse
            ? relation.table
            : fieldSchema && getReferenceTarget(fieldSchema);

          // Invalid relations are reported by `intlayer db push`.
          if (!fieldSchema || !relatedTable) return [];

          const isMany = isInverse || isArrayField(fieldSchema);

          return [
            `${JSON.stringify(relationName)}: { table: ${JSON.stringify(relatedTable)}; field: ${JSON.stringify(relation.field)}; inverse: ${isInverse}; many: ${isMany} }`,
          ];
        }
      );

      return [
        [
          `    ${JSON.stringify(tableName)}: {`,
          `      fields: ${zodToTsString(schema, { dateType: 'Date' })};`,
          `      translatable: ${translatableFields.join(' | ') || 'never'};`,
          `      references: ${formatObjectType(references)};`,
          `      relations: ${formatObjectType(relations)};`,
          `    };`,
        ].join('\n'),
      ];
    })
    .join('\n');
