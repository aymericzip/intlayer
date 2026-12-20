import type { ZodType } from 'zod';
import { hashCanonicalJson, toCanonicalJson } from '../core/canonicalJson';
import {
  getIntlayerFieldMetadata,
  INTLAYER_METADATA_KEY,
} from '../core/fieldMetadata';
import type { DateMetadata, JsonSchemaNode } from '../core/jsonSchema';
import type { SchemaIssue } from '../core/schemaIssues';

/** Result of {@link serializeTableSchema}. */
export type SerializedTableSchema = {
  /** Canonical JSON Schema: sorted keys, closed objects, no `$schema`. */
  jsonSchema: JsonSchemaNode;
  /** `sha256:<hex>` of the canonical JSON Schema: the schema version. */
  schemaHash: string;
  /** `.describe()` of the root schema. */
  description?: string;
  /** Constructs lost by the serialization (`refine`, `transform`…). */
  warnings: SchemaIssue[];
};

/** Internal definition of a zod schema, read structurally (any zod 4 copy). */
type ZodDefinition = {
  type?: string;
  checks?: { _zod?: { def?: { check?: string } } }[];
  shape?: Record<string, unknown>;
  element?: unknown;
  innerType?: unknown;
  options?: unknown[];
  left?: unknown;
  right?: unknown;
  in?: unknown;
  out?: unknown;
  keyType?: unknown;
  valueType?: unknown;
  items?: unknown[];
  rest?: unknown;
};

/** Reads the internal definition of a zod schema. */
const getZodDefinition = (schema: unknown): ZodDefinition | undefined =>
  (schema as { _zod?: { def?: ZodDefinition } } | undefined)?._zod?.def;

/** Zod wrappers whose child sits in `innerType`. */
const WRAPPER_TYPES = new Set([
  'optional',
  'nullable',
  'default',
  'prefault',
  'catch',
  'readonly',
  'nonoptional',
  'success',
]);

/**
 * Lists the constructs of a zod schema that JSON Schema cannot express: they
 * are validated by the SDK only, never by the backend (spec §4.2).
 *
 * @param schema - Zod schema to inspect.
 * @param path - Dotted path of `schema`.
 * @param report - Receives each non-serializable construct with its path.
 */
const findNonSerializableConstructs = (
  schema: unknown,
  path: string,
  report: (path: string, construct: string) => void
): void => {
  const definition = getZodDefinition(schema);

  if (!definition) return;

  if (definition.checks?.some((check) => check._zod?.def?.check === 'custom')) {
    report(path, 'refine');
  }

  const childPath = (segment: string): string =>
    path ? `${path}.${segment}` : segment;

  switch (definition.type) {
    case 'transform':
    case 'custom':
    case 'lazy':
      report(path, definition.type);
      return;
    case 'pipe': {
      const isTransform = [definition.in, definition.out].some(
        (child) => getZodDefinition(child)?.type === 'transform'
      );

      if (isTransform) {
        report(path, 'transform');
        return;
      }

      findNonSerializableConstructs(definition.in, path, report);
      findNonSerializableConstructs(definition.out, path, report);
      return;
    }
    case 'object':
      for (const [name, child] of Object.entries(definition.shape ?? {})) {
        findNonSerializableConstructs(child, childPath(name), report);
      }
      return;
    case 'array':
      findNonSerializableConstructs(definition.element, `${path}[]`, report);
      return;
    case 'union':
      for (const option of definition.options ?? []) {
        findNonSerializableConstructs(option, path, report);
      }
      return;
    case 'intersection':
      findNonSerializableConstructs(definition.left, path, report);
      findNonSerializableConstructs(definition.right, path, report);
      return;
    case 'record':
      findNonSerializableConstructs(definition.valueType, path, report);
      return;
    case 'tuple':
      for (const item of definition.items ?? []) {
        findNonSerializableConstructs(item, path, report);
      }
      findNonSerializableConstructs(definition.rest, path, report);
      return;
    default:
      if (definition.type && WRAPPER_TYPES.has(definition.type)) {
        findNonSerializableConstructs(definition.innerType, path, report);
      }
  }
};

/** Closes every object of a JSON Schema: unknown fields are refused. */
const closeObjects = (schema: JsonSchemaNode): JsonSchemaNode => {
  const closedSchema: JsonSchemaNode = { ...schema };

  if (closedSchema.type === 'object' && closedSchema.properties) {
    closedSchema.additionalProperties ??= false;
    closedSchema.properties = Object.fromEntries(
      Object.entries(closedSchema.properties).map(([name, child]) => [
        name,
        closeObjects(child),
      ])
    );
  }

  if (closedSchema.items) closedSchema.items = closeObjects(closedSchema.items);
  if (closedSchema.anyOf)
    closedSchema.anyOf = closedSchema.anyOf.map(closeObjects);
  if (closedSchema.oneOf)
    closedSchema.oneOf = closedSchema.oneOf.map(closeObjects);

  return closedSchema;
};

/** Sorts `required` arrays so their order never changes the hash. */
const sortRequired = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortRequired);
  if (typeof value !== 'object' || value === null) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      key === 'required' && Array.isArray(entry)
        ? [...entry].sort()
        : sortRequired(entry),
    ])
  );
};

/** Context given by zod to the `override` hook of `toJSONSchema`. */
type OverrideContext = {
  zodSchema: unknown;
  jsonSchema: Record<string, unknown>;
};

/** Schema exposing zod 4's `toJSONSchema` method. */
type JsonSchemaSerializable = {
  toJSONSchema?: (parameters: Record<string, unknown>) => unknown;
};

/**
 * Converts the zod schema of a table to its canonical JSON Schema and hashes
 * it (spec §4.3).
 *
 * - `translatable()` and `id()` metadata is copied into an `intlayer` key,
 *   read through each schema's own `.meta()`: it survives two zod copies.
 * - `z.date()` becomes an ISO 8601 string marked `intlayer: { date: true }`.
 * - The input shape is serialized: fields with a `default` are optional.
 * - Every object is closed (`additionalProperties: false`).
 * - `refine`, `transform`, `custom`, `lazy` are reported as warnings.
 *
 * @param tableName - Key of the schema in `schemas`, used in warnings.
 * @param schema - Zod schema of the table.
 */
export const serializeTableSchema = async (
  tableName: string,
  schema: ZodType
): Promise<SerializedTableSchema> => {
  const toJsonSchema = (schema as JsonSchemaSerializable).toJSONSchema;

  if (typeof toJsonSchema !== 'function') {
    throw new TypeError(
      `Schema "${tableName}" is not a zod 4 schema: toJSONSchema() is missing.`
    );
  }

  const rawJsonSchema = toJsonSchema.call(schema, {
    io: 'input',
    unrepresentable: 'any',
    override: (context: OverrideContext) => {
      const definition = getZodDefinition(context.zodSchema);

      if (definition?.type === 'date') {
        const dateMetadata: DateMetadata = { date: true };

        context.jsonSchema.type = 'string';
        context.jsonSchema.format = 'date-time';
        context.jsonSchema[INTLAYER_METADATA_KEY] = dateMetadata;
        return;
      }

      const metadata = getIntlayerFieldMetadata(context.zodSchema);

      if (metadata) context.jsonSchema[INTLAYER_METADATA_KEY] = metadata;
    },
  }) as JsonSchemaNode & { $schema?: string };

  const { $schema: _draft, ...schemaWithoutDraft } = rawJsonSchema;
  const jsonSchema = JSON.parse(
    toCanonicalJson(sortRequired(closeObjects(schemaWithoutDraft)))
  ) as JsonSchemaNode;

  const warnings: SchemaIssue[] = [];
  const reportedPaths = new Set<string>();

  findNonSerializableConstructs(schema, '', (path, construct) => {
    const key = `${path}:${construct}`;

    if (reportedPaths.has(key)) return;

    reportedPaths.add(key);
    warnings.push({
      severity: 'warning',
      code: 'NON_SERIALIZABLE',
      table: tableName,
      ...(path ? { path } : {}),
      message: `${construct} cannot be expressed in JSON Schema: only the SDK validates it, never the backend.`,
    });
  });

  return {
    jsonSchema,
    schemaHash: await hashCanonicalJson(jsonSchema),
    ...(jsonSchema.description ? { description: jsonSchema.description } : {}),
    warnings,
  };
};
