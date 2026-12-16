import { DatabaseError } from '../core/DatabaseError';
import {
  getIntlayerFieldMetadata,
  isTranslatableMetadata,
} from '../core/fieldMetadata';
import { isPlainObject, omitKey, type PlainObject } from '../core/paths';
import type { WriteKind } from './createDatabaseClient';

/** Result of `safeParse`, read structurally (any zod 4 copy). */
type SafeParseResult = {
  success: boolean;
  data?: unknown;
  error?: { issues?: unknown[] };
};

/** Surface of a zod schema used to validate writes. */
export type ValidationSchema = {
  safeParse: (data: unknown) => SafeParseResult;
};

/** Surface of a zod object schema. */
type ObjectSchema = ValidationSchema & {
  shape?: Record<string, unknown>;
  partial?: () => ValidationSchema;
};

/** Unwraps `optional`, `nullable`, `default`… down to the field's own schema. */
const unwrapFieldSchema = (schema: unknown): unknown => {
  let current = schema;

  for (let depth = 0; depth < 8; depth += 1) {
    const definition = (
      current as { _zod?: { def?: { innerType?: unknown } } } | undefined
    )?._zod?.def;

    if (!definition?.innerType) return current;

    current = definition.innerType;
  }

  return current;
};

/** Raises `VALIDATION_FAILED` with the zod issues. */
const validationFailed = (
  table: string,
  issues: unknown[] | undefined,
  field?: string
): never => {
  throw new DatabaseError(
    'VALIDATION_FAILED',
    { table, issues: issues ?? [], ...(field ? { field } : {}) },
    `Invalid data for table "${table}"${field ? ` (field "${field}")` : ''}.`
  );
};

/**
 * Builds the validator of the server SDK from the zod schemas of the
 * configuration. It runs what the backend cannot (`refine`, `transform`,
 * spec §4.2) and sends the parsed output.
 *
 * A translatable field written as `{ en, fr }` is checked locale by locale
 * against the field schema, then put back as a map in the output.
 *
 * @param schemas - Zod schemas by table name.
 */
export const createWriteValidator =
  (schemas: Record<string, unknown>) =>
  async (
    table: string,
    data: PlainObject,
    kind: WriteKind
  ): Promise<PlainObject> => {
    const tableSchema = schemas[table] as ObjectSchema | undefined;

    if (!tableSchema || typeof tableSchema.safeParse !== 'function') {
      return data;
    }

    const shape = tableSchema.shape ?? {};
    const localizedFields: PlainObject = {};
    let validationData: PlainObject = { ...data };

    for (const [field, value] of Object.entries(data)) {
      const fieldSchema = unwrapFieldSchema(shape[field]) as
        | ValidationSchema
        | undefined;

      if (
        !isPlainObject(value) ||
        !fieldSchema ||
        !isTranslatableMetadata(getIntlayerFieldMetadata(fieldSchema))
      ) {
        continue;
      }

      const localeValues = Object.values(value);

      for (const localeValue of localeValues) {
        const result = fieldSchema.safeParse(localeValue);

        if (!result.success)
          validationFailed(table, result.error?.issues, field);
      }

      localizedFields[field] = value;

      validationData =
        localeValues.length > 0
          ? { ...validationData, [field]: localeValues[0] }
          : omitKey(validationData, field);
    }

    const schema =
      kind === 'insert' || !tableSchema.partial
        ? tableSchema
        : tableSchema.partial();
    const result = schema.safeParse(validationData);

    if (!result.success) validationFailed(table, result.error?.issues);

    const parsedData = isPlainObject(result.data) ? result.data : data;

    // A partial parse fills defaults: keep only the fields that were written.
    const writtenData =
      kind === 'insert'
        ? parsedData
        : Object.fromEntries(
            Object.entries(parsedData).filter(([field]) => field in data)
          );

    return { ...writtenData, ...localizedFields };
  };
