import {
  getFieldKind,
  INTLAYER_METADATA_KEY,
  isReferenceMetadata,
  isTranslatableMetadata,
  type JsonSchemaNode,
  type TranslatableMetadata,
  unwrapNullable,
} from '@intlayer/db/core';

/** Beyond this `maxLength`, a text is edited in a text area (UI-30). */
export const TEXT_AREA_MIN_MAX_LENGTH = 200;

/** Control editing one value, generated from its JSON Schema (UI-30). */
export type FormControl =
  | { control: 'input'; format?: string }
  | { control: 'textarea' }
  | { control: 'markdown' }
  | { control: 'number'; integer: boolean }
  | { control: 'switch' }
  | { control: 'select'; options: string[] }
  | { control: 'date'; withTime: boolean }
  | { control: 'object'; fields: FormFieldDescriptor[] }
  | {
      control: 'array';
      item: FormControl;
      itemSchema: JsonSchemaNode;
      maxItems?: number;
    }
  | { control: 'reference'; table: string }
  | { control: 'referenceList'; table: string; maxItems?: number }
  | { control: 'json' };

/** One field of the generated form. */
export type FormFieldDescriptor = {
  name: string;
  /** Dotted path from the record root. */
  path: string;
  required: boolean;
  nullable: boolean;
  /** Multilingual field: one value per locale (UI-32). */
  translatable?: TranslatableMetadata;
  control: FormControl;
  /** Value schema, without its `null` branch. */
  schema: JsonSchemaNode;
  description?: string;
};

/** Intlayer metadata of a node, if any. */
const getMetadata = (schema: JsonSchemaNode) =>
  schema[INTLAYER_METADATA_KEY] as Parameters<typeof isTranslatableMetadata>[0];

/**
 * Control of a text value: markdown editor, text area beyond
 * {@link TEXT_AREA_MIN_MAX_LENGTH} characters of `maxLength`, input otherwise.
 */
const getTextControl = (
  schema: JsonSchemaNode,
  translatable: TranslatableMetadata | undefined
): FormControl => {
  const format = translatable?.format ?? schema.format;

  if (format === 'markdown') return { control: 'markdown' };
  if (format === 'html') return { control: 'textarea' };
  if (format === 'date-time' || format === 'date') {
    return { control: 'date', withTime: format === 'date-time' };
  }
  if ((schema.maxLength ?? 0) > TEXT_AREA_MIN_MAX_LENGTH) {
    return { control: 'textarea' };
  }

  return {
    control: 'input',
    ...(schema.format ? { format: schema.format } : {}),
  };
};

/**
 * Generates the control of a value from its schema (already unwrapped from
 * `null`): `string`, `number`, `boolean`, `enum`, date, object, array and
 * references. Shapes the form cannot edit field by field fall back to a raw
 * JSON editor.
 *
 * @param schema - Value schema.
 * @param path - Dotted path of the value, for nested fields.
 */
export const getFormControl = (
  schema: JsonSchemaNode,
  path: string
): FormControl => {
  const metadata = getMetadata(schema);

  if (isReferenceMetadata(metadata)) {
    return { control: 'reference', table: metadata.ref };
  }

  const kind = getFieldKind(schema);

  switch (kind) {
    case 'string':
      return getTextControl(
        schema,
        isTranslatableMetadata(metadata) ? metadata : undefined
      );
    case 'number':
    case 'integer':
      return { control: 'number', integer: kind === 'integer' };
    case 'boolean':
      return { control: 'switch' };
    case 'date':
      return { control: 'date', withTime: true };
    case 'enum':
      return { control: 'select', options: (schema.enum ?? []).map(String) };
    case 'object':
      return { control: 'object', fields: getFormFields(schema, path) };
    case 'array': {
      const itemSchema = unwrapNullable(schema.items ?? {}).schema;
      const itemMetadata = getMetadata(itemSchema);

      if (isReferenceMetadata(itemMetadata)) {
        return {
          control: 'referenceList',
          table: itemMetadata.ref,
          ...(schema.maxItems === undefined
            ? {}
            : { maxItems: schema.maxItems }),
        };
      }

      return {
        control: 'array',
        item: getFormControl(itemSchema, `${path}[]`),
        itemSchema,
        ...(schema.maxItems === undefined ? {} : { maxItems: schema.maxItems }),
      };
    }
    default:
      return { control: 'json' };
  }
};

/**
 * Generates the fields of an object schema (the record root, or a nested
 * object), in declaration order.
 *
 * @param objectSchema - Schema of type `object`.
 * @param pathPrefix - Path of the object, empty at the root.
 */
export const getFormFields = (
  objectSchema: JsonSchemaNode,
  pathPrefix = ''
): FormFieldDescriptor[] => {
  const requiredFields = new Set(objectSchema.required ?? []);

  return Object.entries(objectSchema.properties ?? {}).map(
    ([name, propertySchema]) => {
      const { schema, nullable } = unwrapNullable(propertySchema);
      const path = pathPrefix ? `${pathPrefix}.${name}` : name;
      const metadata = getMetadata(schema);

      return {
        name,
        path,
        required: requiredFields.has(name) && schema.default === undefined,
        nullable,
        ...(isTranslatableMetadata(metadata) ? { translatable: metadata } : {}),
        control: getFormControl(schema, path),
        schema,
        ...(schema.description ? { description: schema.description } : {}),
      };
    }
  );
};
