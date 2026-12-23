import {
  analyzeTableSchema,
  INTLAYER_METADATA_KEY,
  isDateNode,
  isPlainObject,
  type JsonSchemaNode,
  type NormalizedTableIndex,
  type TableDefinition,
  type TableSchemaAnalysis,
  unwrapNullable,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { type ZodType, z } from 'zod';
import type { DatabaseTableDocument } from '@/types/database.types';

/** Locales of the project, read from the environment or the project configuration. */
export type ProjectLocales = {
  locales: Locale[];
  defaultLocale: Locale;
};

/** What the record operations need to know about a table. */
export type TableContext = {
  document: DatabaseTableDocument;
  definition: TableDefinition;
  analysis: TableSchemaAnalysis;
  /** Validates the stored form of a record (spec §4.2). */
  validator: ZodType;
  /** Date fields outside arrays, revived by the SDK (`dateFields`). */
  dateFields: string[];
  /** Unique indexes of the table. */
  uniqueIndexes: NormalizedTableIndex[];
  /** Fields a variant cannot override: unique fields and references (spec §8.3). */
  protectedVariantFields: Set<string>;
  locales: ProjectLocales;
};

/**
 * Turns the JSON Schema of a table into the schema of its stored form: a
 * translatable field holds one value per locale, each checked against the
 * field schema. A required translatable field needs at least one locale.
 */
const toStoredSchema = (node: JsonSchemaNode): JsonSchemaNode => {
  const { schema, nullable } = unwrapNullable(node);
  const metadata = schema[INTLAYER_METADATA_KEY];

  if (isPlainObject(metadata) && 'translatable' in metadata) {
    const localizedSchema: JsonSchemaNode = {
      type: 'object',
      additionalProperties: schema,
      minProperties: 1,
    } as JsonSchemaNode;

    return nullable
      ? { anyOf: [localizedSchema, { type: 'null' }] }
      : localizedSchema;
  }

  if (schema.type === 'object' && schema.properties) {
    const storedObject: JsonSchemaNode = {
      ...schema,
      properties: Object.fromEntries(
        Object.entries(schema.properties).map(([name, property]) => [
          name,
          toStoredSchema(property),
        ])
      ),
    };

    return nullable
      ? { anyOf: [storedObject, { type: 'null' }] }
      : storedObject;
  }

  return node;
};

/**
 * Validators by serialized schema: a schema is compiled once per process. Not
 * by `schemaHash`, which the push sends: a project could reuse the hash of
 * another one and have its schema applied there.
 */
const validatorCache = new Map<string, ZodType>();

/** Most validators kept in memory. */
const VALIDATOR_CACHE_SIZE = 500;

/**
 * Validator of the stored form of a table, compiled from its JSON Schema with
 * `z.fromJSONSchema` (spec §6.1: the backend never trusts the client).
 *
 * @param definition - Table definition.
 */
export const getRecordValidator = (definition: TableDefinition): ZodType => {
  const cacheKey = JSON.stringify(definition.jsonSchema);
  const cachedValidator = validatorCache.get(cacheKey);

  if (cachedValidator) return cachedValidator;

  const validator = z.fromJSONSchema(
    toStoredSchema(definition.jsonSchema) as Parameters<
      typeof z.fromJSONSchema
    >[0]
  );

  if (validatorCache.size >= VALIDATOR_CACHE_SIZE) validatorCache.clear();
  validatorCache.set(cacheKey, validator);

  return validator;
};

/**
 * Converts the ISO strings of the date fields (`z.date()`) of a value into
 * dates, following the schema: dates are stored as BSON dates.
 *
 * @param value - Value in its wire form.
 * @param node - Schema of the value.
 */
export const reviveSchemaDates = (
  value: unknown,
  node: JsonSchemaNode
): unknown => {
  const { schema } = unwrapNullable(node);

  if (isDateNode(schema)) {
    return typeof value === 'string' ? new Date(value) : value;
  }

  if (schema.properties && isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([name, entry]) => {
        const property = schema.properties?.[name];

        return [name, property ? reviveSchemaDates(entry, property) : entry];
      })
    );
  }

  if (schema.items && Array.isArray(value)) {
    const itemSchema = schema.items;

    return value.map((entry) => reviveSchemaDates(entry, itemSchema));
  }

  return value;
};

/**
 * Converts every date of a stored value into its ISO string: the wire form
 * the validator checks.
 *
 * @param value - Stored value.
 */
export const toWireValue = (value: unknown): unknown => {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toWireValue);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, toWireValue(entry)])
    );
  }

  return value;
};

/** Definition of a stored table, as the core logic of `@intlayer/db` reads it. */
export const toTableDefinition = (
  document: Pick<
    DatabaseTableDocument,
    'name' | 'description' | 'jsonSchema' | 'schemaHash' | 'options'
  >
): TableDefinition => ({
  name: document.name,
  ...(document.description ? { description: document.description } : {}),
  jsonSchema: document.jsonSchema,
  schemaHash: document.schemaHash,
  options: document.options,
});

/**
 * Builds the context of a table for the record operations.
 *
 * @param document - Stored table.
 * @param locales - Locales of the project.
 */
export const createTableContext = (
  document: DatabaseTableDocument,
  locales: ProjectLocales
): TableContext => {
  const definition = toTableDefinition(document);
  const analysis = analyzeTableSchema(definition.jsonSchema);
  const uniqueIndexes = definition.options.indexes.filter(
    (index) => index.unique
  );

  return {
    document,
    definition,
    analysis,
    validator: getRecordValidator(definition),
    dateFields: analysis.fields
      .filter((field) => field.kind === 'date' && !field.insideArray)
      .map((field) => field.path),
    uniqueIndexes,
    protectedVariantFields: new Set([
      ...uniqueIndexes.flatMap((index) => index.fields),
      ...analysis.references.map((field) => field.path),
    ]),
    locales,
  };
};
