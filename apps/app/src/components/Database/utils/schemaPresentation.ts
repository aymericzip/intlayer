import type {
  DatabaseTableAPI,
  DatabaseTableVersionAPI,
} from '@intlayer/backend-contract/database';
import {
  classifySchemaChange,
  getFieldKind,
  INTLAYER_METADATA_KEY,
  isReferenceMetadata,
  isTranslatableMetadata,
  type JsonSchemaNode,
  type NormalizedPublicRead,
  type SchemaChangeReport,
  type TableDefinition,
  unwrapNullable,
} from '@intlayer/db/core';

/** Indentation of the generated TypeScript type. */
const INDENT = '  ';

/** Whether a property name needs quotes in TypeScript. */
const formatPropertyName = (name: string): string =>
  /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) ? name : JSON.stringify(name);

/**
 * TypeScript type of a value schema, as the SDK types a record read without
 * locale: a translatable field is a string per locale, `id()` an `Id<'table'>`
 * and `z.date()` a `Date`.
 *
 * @param schema - Any node.
 * @param depth - Nesting level, for indentation.
 */
const toTypeScript = (schema: JsonSchemaNode, depth: number): string => {
  const { schema: valueSchema, nullable } = unwrapNullable(schema);
  const withNull = (type: string): string =>
    nullable ? `${type} | null` : type;
  const metadata = valueSchema[INTLAYER_METADATA_KEY] as Parameters<
    typeof isReferenceMetadata
  >[0];

  if (isReferenceMetadata(metadata)) {
    return withNull(`Id<'${metadata.ref}'>`);
  }
  if (isTranslatableMetadata(metadata)) {
    return withNull('Partial<Record<Locale, string>>');
  }

  switch (getFieldKind(valueSchema)) {
    case 'string':
      return withNull('string');
    case 'number':
    case 'integer':
      return withNull('number');
    case 'boolean':
      return withNull('boolean');
    case 'date':
      return withNull('Date');
    case 'enum':
    case 'literal':
      return withNull(
        (valueSchema.enum ?? [valueSchema.const])
          .map((value) => JSON.stringify(value))
          .join(' | ')
      );
    case 'array': {
      const itemType = toTypeScript(valueSchema.items ?? {}, depth);

      return withNull(
        itemType.includes(' ') ? `(${itemType})[]` : `${itemType}[]`
      );
    }
    case 'object':
      return withNull(toObjectType(valueSchema, depth));
    default:
      return withNull('unknown');
  }
};

/** TypeScript type of an object schema. */
const toObjectType = (schema: JsonSchemaNode, depth: number): string => {
  const requiredFields = new Set(schema.required ?? []);
  const indentation = INDENT.repeat(depth + 1);
  const properties = Object.entries(schema.properties ?? {}).map(
    ([name, propertySchema]) =>
      `${indentation}${formatPropertyName(name)}${
        requiredFields.has(name) ? '' : '?'
      }: ${toTypeScript(propertySchema, depth + 1)};`
  );

  return properties.length
    ? `{\n${properties.join('\n')}\n${INDENT.repeat(depth)}}`
    : 'Record<string, never>';
};

/**
 * TypeScript type of the records of a table, copied from the schema page
 * (UI-50).
 *
 * @param typeName - Name of the type (`BlogPost`).
 * @param schema - JSON Schema of the table.
 */
export const jsonSchemaToTypeScript = (
  typeName: string,
  schema: JsonSchemaNode
): string => `type ${typeName} = ${toObjectType(schema, 0)};`;

/**
 * Name of the generated type: the table name in PascalCase.
 *
 * @param table - Table name (`blogPost`, `blog_post`).
 */
export const getTypeName = (table: string): string =>
  table
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ''}${part.slice(1)}`)
    .join('');

/** A table version in the form compared by the push (`TableDefinition`). */
const toTableDefinition = (
  table: Pick<DatabaseTableAPI, 'name' | 'options'>,
  version: DatabaseTableVersionAPI
): TableDefinition => {
  const options = version.options ?? table.options;

  return {
    name: table.name,
    jsonSchema: version.jsonSchema,
    schemaHash: version.schemaHash,
    options: {
      ...options,
      // Validated by the backend at push time; kept as JSON on the wire
      publicRead: options.publicRead as NormalizedPublicRead,
    },
  };
};

/**
 * Diff between two versions of a table, with the classification of the push
 * (UI-51): the same comparison as `intlayer config push`.
 *
 * @param table - Table, for its name and current options.
 * @param fromVersion - Older version.
 * @param toVersion - Newer version.
 */
export const diffTableVersions = (
  table: Pick<DatabaseTableAPI, 'name' | 'options'>,
  fromVersion: DatabaseTableVersionAPI,
  toVersion: DatabaseTableVersionAPI
): SchemaChangeReport =>
  classifySchemaChange(
    toTableDefinition(table, fromVersion),
    toTableDefinition(table, toVersion)
  );
