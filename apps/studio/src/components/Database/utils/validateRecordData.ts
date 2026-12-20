import type { JsonSchemaNode } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { FormFieldDescriptor } from './formFields';

/** Rule a value breaks, displayed under its field (UI-31). */
export type FieldIssueCode =
  | 'required'
  | 'type'
  | 'minLength'
  | 'maxLength'
  | 'minimum'
  | 'maximum'
  | 'pattern'
  | 'enum'
  | 'minItems'
  | 'maxItems'
  | 'format'
  /** Error returned by the server for this field (`UNIQUE_CONSTRAINT_FAILED`…). */
  | 'server';

/** One broken rule. */
export type FieldIssue = {
  code: FieldIssueCode;
  /** Limit of the rule (`maxLength`…). */
  limit?: number;
  /** Locale of the value, for a translatable field. */
  locale?: Locale;
  /** Server error code, for `server`. */
  serverCode?: string;
};

/** Issues by field path (`title`, `seo.description`, `items.0.label`). */
export type RecordIssues = Record<string, FieldIssue>;

/** Formats JSON Schema `format` values checked in the browser. */
const FORMAT_PATTERNS: Record<string, RegExp> = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  uri: /^[a-z][a-z0-9+.-]*:\S+$/i,
  url: /^[a-z][a-z0-9+.-]*:\S+$/i,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
};

/** Whether a value is empty for a `required` check. */
const isEmptyValue = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/**
 * Checks a string against the rules of its schema.
 *
 * @returns The first broken rule, if any.
 */
const validateString = (
  value: string,
  schema: JsonSchemaNode
): FieldIssue | undefined => {
  if (schema.minLength !== undefined && value.length < schema.minLength) {
    return { code: 'minLength', limit: schema.minLength };
  }
  if (schema.maxLength !== undefined && value.length > schema.maxLength) {
    return { code: 'maxLength', limit: schema.maxLength };
  }
  if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) {
    return { code: 'pattern' };
  }

  const formatPattern = schema.format
    ? FORMAT_PATTERNS[schema.format]
    : undefined;

  if (formatPattern && !formatPattern.test(value)) return { code: 'format' };
  if (
    (schema.format === 'date-time' || schema.format === 'date') &&
    Number.isNaN(Date.parse(value))
  ) {
    return { code: 'format' };
  }

  return undefined;
};

/**
 * Checks a number against the rules of its schema.
 *
 * @returns The first broken rule, if any.
 */
const validateNumber = (
  value: number,
  schema: JsonSchemaNode,
  integer: boolean
): FieldIssue | undefined => {
  if (!Number.isFinite(value) || (integer && !Number.isInteger(value))) {
    return { code: 'type' };
  }
  if (schema.minimum !== undefined && value < schema.minimum) {
    return { code: 'minimum', limit: schema.minimum };
  }
  if (
    schema.exclusiveMinimum !== undefined &&
    value <= schema.exclusiveMinimum
  ) {
    return { code: 'minimum', limit: schema.exclusiveMinimum };
  }
  if (schema.maximum !== undefined && value > schema.maximum) {
    return { code: 'maximum', limit: schema.maximum };
  }
  if (
    schema.exclusiveMaximum !== undefined &&
    value >= schema.exclusiveMaximum
  ) {
    return { code: 'maximum', limit: schema.exclusiveMaximum };
  }

  return undefined;
};

/** Context of a validation. */
type ValidationContext = {
  sourceLocale: Locale;
  issues: RecordIssues;
};

/** Validates one non-translatable value, recursively for objects and arrays. */
const validateValue = (
  field: Pick<FormFieldDescriptor, 'control' | 'schema'>,
  value: unknown,
  path: string,
  context: ValidationContext
): void => {
  const { control, schema } = field;
  const report = (issue: FieldIssue | undefined): void => {
    if (issue) context.issues[path] = issue;
  };

  switch (control.control) {
    case 'input':
    case 'textarea':
    case 'markdown':
    case 'reference':
      if (typeof value !== 'string') return report({ code: 'type' });
      return report(validateString(value, schema));
    case 'date':
      if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
        return report({ code: 'format' });
      }
      return;
    case 'number':
      if (typeof value !== 'number') return report({ code: 'type' });
      return report(validateNumber(value, schema, control.integer));
    case 'switch':
      if (typeof value !== 'boolean') return report({ code: 'type' });
      return;
    case 'select':
      if (!control.options.includes(String(value))) {
        return report({ code: 'enum' });
      }
      return;
    case 'object':
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return report({ code: 'type' });
      }
      validateFields(
        control.fields,
        value as Record<string, unknown>,
        context,
        path
      );
      return;
    case 'array':
    case 'referenceList': {
      if (!Array.isArray(value)) return report({ code: 'type' });
      if (schema.minItems !== undefined && value.length < schema.minItems) {
        return report({ code: 'minItems', limit: schema.minItems });
      }
      if (schema.maxItems !== undefined && value.length > schema.maxItems) {
        return report({ code: 'maxItems', limit: schema.maxItems });
      }
      if (control.control === 'array') {
        value.forEach((item, index) => {
          validateValue(
            { control: control.item, schema: control.itemSchema },
            item,
            `${path}.${index}`,
            context
          );
        });
      }
      return;
    }
    case 'json':
      return;
  }
};

/**
 * Validates the fields of an object.
 *
 * @param pathPrefix - Actual path of the object (`links.0`), empty at the root.
 */
const validateFields = (
  fields: FormFieldDescriptor[],
  data: Record<string, unknown>,
  context: ValidationContext,
  pathPrefix = ''
): void => {
  for (const field of fields) {
    const value = data[field.name];
    const path = pathPrefix ? `${pathPrefix}.${field.name}` : field.name;

    if (field.translatable) {
      const localizedValues =
        typeof value === 'object' && value !== null
          ? (value as Partial<Record<Locale, unknown>>)
          : {};

      // Only the source locale is required: Auto-fill writes the others
      if (
        field.required &&
        isEmptyValue(localizedValues[context.sourceLocale])
      ) {
        context.issues[path] = {
          code: 'required',
          locale: context.sourceLocale,
        };
        continue;
      }

      for (const [locale, localizedValue] of Object.entries(localizedValues)) {
        if (isEmptyValue(localizedValue)) continue;

        const issue =
          typeof localizedValue === 'string'
            ? validateString(localizedValue, field.schema)
            : { code: 'type' as const };

        if (issue) {
          context.issues[path] = { ...issue, locale: locale as Locale };
          break;
        }
      }
      continue;
    }

    if (isEmptyValue(value)) {
      if (field.required && !(field.nullable && value === null)) {
        context.issues[path] = { code: 'required' };
      }
      continue;
    }

    validateValue(field, value, path, context);
  }
};

/**
 * Validates a record in the browser with the rules of its JSON Schema, the
 * ones the server applies (UI-31): required fields, types, lengths, bounds,
 * patterns, formats, enums and array sizes. Translatable fields hold one
 * value per locale; only the source locale is required.
 *
 * @param fields - Fields of the form.
 * @param data - Content being edited.
 * @param sourceLocale - Source locale of the record.
 * @returns The issues by field path, empty when the record is valid.
 */
export const validateRecordData = (
  fields: FormFieldDescriptor[],
  data: Record<string, unknown>,
  sourceLocale: Locale
): RecordIssues => {
  const context: ValidationContext = { sourceLocale, issues: {} };

  validateFields(fields, data, context);

  return context.issues;
};
