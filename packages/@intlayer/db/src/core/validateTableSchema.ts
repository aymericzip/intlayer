import {
  analyzeTableSchema,
  getFieldKind,
  getSchemaDepth,
  type JsonSchemaNode,
  type TableField,
  type TableSchemaAnalysis,
} from './jsonSchema';
import { DATABASE_LIMITS } from './limits';
import type { SchemaIssue, SchemaIssues } from './schemaIssues';

/** Context of {@link validateTableSchema}. */
export type ValidateTableSchemaOptions = {
  /** Number of locales of the project, to estimate the record size. */
  localeCount: number;
  /** Tables declared in `database.tables`, to check reference targets. */
  declaredTables?: ReadonlySet<string>;
  /** Largest record accepted. Default: the shared storage limit. */
  maxRecordBytes?: number;
};

/** Whether a field name is refused (§4.2): `_` prefix, `.` or `$`. */
export const isForbiddenFieldName = (name: string): boolean =>
  name.startsWith('_') || name.includes('.') || name.includes('$');

/** Builds an issue of the table being validated. */
const createIssueFactory =
  (table: string) =>
  (
    severity: SchemaIssue['severity'],
    code: SchemaIssue['code'],
    message: string,
    path?: string
  ): SchemaIssue => ({
    severity,
    code,
    table,
    message,
    ...(path ? { path } : {}),
  });

/** Checks applying to the reference carried by a field (§4.6). */
const validateReferenceField = (
  field: TableField,
  options: ValidateTableSchemaOptions,
  createIssue: ReturnType<typeof createIssueFactory>
): SchemaIssues => {
  const reference = field.reference;

  if (!reference) return [];

  const issues: SchemaIssues = [];

  if (field.depth > 0 || field.insideArray) {
    issues.push(
      createIssue(
        'error',
        'NESTED_REFERENCE',
        'References are supported on top-level fields only.',
        field.path
      )
    );
  }

  if (reference.many) {
    const maximumItems = field.schema.maxItems;

    if (maximumItems === undefined) {
      issues.push(
        createIssue(
          'error',
          'REFERENCE_ARRAY_WITHOUT_MAX',
          `An array of ids needs .max(n), with n ≤ ${DATABASE_LIMITS.maxReferenceArrayLength}.`,
          field.path
        )
      );
    } else if (maximumItems > DATABASE_LIMITS.maxReferenceArrayLength) {
      issues.push(
        createIssue(
          'error',
          'REFERENCE_ARRAY_TOO_LARGE',
          `An array of ids holds at most ${DATABASE_LIMITS.maxReferenceArrayLength} ids (received .max(${maximumItems})).`,
          field.path
        )
      );
    }
  }

  if (
    reference.onDelete === 'unlink' &&
    !reference.many &&
    !field.optional &&
    !field.nullable
  ) {
    issues.push(
      createIssue(
        'error',
        'UNLINK_ON_REQUIRED',
        "onDelete: 'unlink' needs an optional or nullable field, or an array of ids.",
        field.path
      )
    );
  }

  if (options.declaredTables && !options.declaredTables.has(reference.ref)) {
    issues.push(
      createIssue(
        'error',
        'UNKNOWN_REFERENCE_TABLE',
        `id('${reference.ref}') references a table missing from database.tables.`,
        field.path
      )
    );
  }

  return issues;
};

/** Checks applying to a translatable field (§4.5, §6.4 n°1). */
const validateTranslatableField = (
  field: TableField,
  createIssue: ReturnType<typeof createIssueFactory>
): SchemaIssues => {
  if (!field.translatable) return [];

  const issues: SchemaIssues = [];

  if (field.kind !== 'string') {
    issues.push(
      createIssue(
        'error',
        'TRANSLATABLE_NOT_STRING',
        'translatable() applies to string fields only.',
        field.path
      )
    );
  }

  if (field.insideArray) {
    issues.push(
      createIssue(
        'error',
        'TRANSLATABLE_IN_ARRAY',
        'Translatable fields inside arrays are not supported yet.',
        field.path
      )
    );
  }

  return issues;
};

/**
 * Size, in bytes, that the strings bounded by `.max()` can reach: Σ `.max()`,
 * × locales plus translation metadata for translatable fields. Strings without
 * `.max()` have no cap of their own: they share the room left, checked on the
 * real size at every write.
 *
 * @param analysis - Analyzed table schema.
 * @param localeCount - Number of locales of the project.
 */
export const estimateBoundedRecordBytes = (
  analysis: TableSchemaAnalysis,
  localeCount: number
): number =>
  analysis.fields
    .filter((field) => field.kind === 'string' && !field.insideArray)
    .reduce((total, field) => {
      const maximumLength = field.schema.maxLength;

      if (maximumLength === undefined) return total;
      if (!field.translatable) return total + maximumLength;

      return (
        total +
        (maximumLength + DATABASE_LIMITS.translationMetadataBytes) * localeCount
      );
    }, 0);

/**
 * Checks the JSON Schema of one table against the V1 rules (spec §4.2, §4.5,
 * §4.6, §6.4). Runs in the CLI before the push and again in the backend, which
 * never trusts the client.
 *
 * @param tableName - Key of the schema in `schemas`.
 * @param tableSchema - JSON Schema produced by `serializeTableSchema`.
 * @param options - Locale count and declared tables.
 * @returns Errors (the push is refused) and warnings.
 */
export const validateTableSchema = (
  tableName: string,
  tableSchema: JsonSchemaNode,
  options: ValidateTableSchemaOptions
): SchemaIssues => {
  const createIssue = createIssueFactory(tableName);
  const issues: SchemaIssues = [];

  if (!DATABASE_LIMITS.tableNamePattern.test(tableName)) {
    issues.push(
      createIssue(
        'error',
        'INVALID_TABLE_NAME',
        'A table name starts with a letter and holds at most 64 letters, digits or underscores.'
      )
    );
  }

  if (getFieldKind(tableSchema) !== 'object') {
    issues.push(
      createIssue(
        'error',
        'ROOT_NOT_OBJECT',
        'A table schema must be a z.object().'
      )
    );

    return issues;
  }

  const analysis = analyzeTableSchema(tableSchema);

  for (const field of analysis.fields) {
    if (isForbiddenFieldName(field.name)) {
      issues.push(
        createIssue(
          'error',
          'FORBIDDEN_FIELD_NAME',
          'Field names cannot start with "_" or contain "." or "$".',
          field.path
        )
      );
    }

    if (field.kind === 'unsupported') {
      issues.push(
        createIssue(
          'error',
          'UNSUPPORTED_TYPE',
          'Unsupported type: use string, number, boolean, date, enum, literal, array or object.',
          field.path
        )
      );
    }

    if (field.kind === 'any') {
      issues.push(
        createIssue(
          'warning',
          'NON_SERIALIZABLE',
          'This field cannot be expressed in JSON Schema: only the SDK validates it.',
          field.path
        )
      );
    }

    issues.push(...validateTranslatableField(field, createIssue));
    issues.push(...validateReferenceField(field, options, createIssue));
  }

  if (getSchemaDepth(tableSchema) > DATABASE_LIMITS.maxSchemaDepth) {
    issues.push(
      createIssue(
        'error',
        'SCHEMA_TOO_DEEP',
        `A table schema nests at most ${DATABASE_LIMITS.maxSchemaDepth} levels.`
      )
    );
  }

  const boundedRecordBytes = estimateBoundedRecordBytes(
    analysis,
    options.localeCount
  );
  const recordByteLimit =
    options.maxRecordBytes ?? DATABASE_LIMITS.maxRecordBytesShared;

  if (boundedRecordBytes > recordByteLimit) {
    issues.push(
      createIssue(
        'warning',
        'DOCUMENT_TOO_LARGE',
        `A record may reach ${boundedRecordBytes} bytes with every locale filled, above the ${recordByteLimit} bytes limit. Lower the .max() of translatable fields.`
      )
    );
  }

  return issues;
};
