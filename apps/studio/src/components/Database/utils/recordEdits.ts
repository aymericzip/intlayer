import { isPlainObject, type PlainObject } from '@intlayer/db/core';
import type { FormFieldDescriptor } from './formFields';

/**
 * Edits of a record, by top-level field. A translatable field holds only the
 * locales edited, so a save never touches the others: Auto-fill may write
 * them meanwhile, and a write in a locale turns it `manual` (spec §7.3).
 */
export type RecordEdits = Record<string, unknown>;

/** Names of the translatable top-level fields. */
const getTranslatableNames = (fields: FormFieldDescriptor[]): Set<string> =>
  new Set(
    fields.filter((field) => field.translatable).map((field) => field.name)
  );

/**
 * Content displayed by the form: the saved content with the edits on top.
 *
 * @param savedData - Content as saved (read without locale).
 * @param edits - Edits of the user.
 * @param fields - Top-level fields of the form.
 */
export const mergeRecordEdits = (
  savedData: PlainObject,
  edits: RecordEdits,
  fields: FormFieldDescriptor[]
): PlainObject => {
  const translatableNames = getTranslatableNames(fields);

  return Object.fromEntries(
    [...new Set([...Object.keys(savedData), ...Object.keys(edits)])].map(
      (name) => {
        if (!(name in edits)) return [name, savedData[name]];
        if (!translatableNames.has(name)) return [name, edits[name]];

        const savedValue = isPlainObject(savedData[name])
          ? savedData[name]
          : {};

        return [name, { ...savedValue, ...(edits[name] as PlainObject) }];
      }
    )
  );
};

/**
 * Records one change in the edits. For a translatable field, only the
 * locales whose value differs from the saved one are kept; an edit equal to
 * the saved value is dropped, so the form is no longer dirty.
 *
 * @param edits - Current edits.
 * @param field - Top-level field changed.
 * @param nextValue - Value of the whole field after the change.
 * @param savedValue - Saved value of the field.
 */
export const applyFieldEdit = (
  edits: RecordEdits,
  field: Pick<FormFieldDescriptor, 'name' | 'translatable'>,
  nextValue: unknown,
  savedValue: unknown
): RecordEdits => {
  const { [field.name]: _previousEdit, ...otherEdits } = edits;

  if (field.translatable) {
    const saved = isPlainObject(savedValue) ? savedValue : {};
    const next = isPlainObject(nextValue) ? nextValue : {};
    const changedLocales = Object.fromEntries(
      Object.entries(next).filter(([locale, value]) => saved[locale] !== value)
    );

    return Object.keys(changedLocales).length
      ? { ...otherEdits, [field.name]: changedLocales }
      : otherEdits;
  }

  return JSON.stringify(nextValue) === JSON.stringify(savedValue)
    ? otherEdits
    : { ...otherEdits, [field.name]: nextValue };
};

/**
 * Edits left once a save succeeds: those made while it was running.
 *
 * @param edits - Current edits.
 * @param savedEdits - Edits the save sent.
 */
export const removeSavedEdits = (
  edits: RecordEdits,
  savedEdits: RecordEdits
): RecordEdits =>
  Object.fromEntries(
    Object.entries(edits).filter(([name, value]) => value !== savedEdits[name])
  );

/**
 * Initial content of a new record: the defaults of the schema; translatable
 * fields start empty.
 *
 * @param fields - Top-level fields of the form.
 */
export const getNewRecordData = (fields: FormFieldDescriptor[]): PlainObject =>
  Object.fromEntries(
    fields.flatMap((field) => {
      if (field.translatable) return [[field.name, {}]];
      if (field.schema.default !== undefined) {
        return [[field.name, field.schema.default]];
      }
      if (field.control.control === 'switch' && field.required) {
        return [[field.name, false]];
      }

      return [];
    })
  );

/** Payload of a failed request, as the API client throws it. */
export type RequestErrorPayload = {
  status?: number;
  code?: string;
  /** Field concerned (`UNIQUE_CONSTRAINT_FAILED`…). */
  field?: string;
};

/**
 * Reads the status, code and field of an error thrown by `@intlayer/api`.
 *
 * @param error - Error thrown by a mutation.
 */
export const getRequestErrorPayload = (error: unknown): RequestErrorPayload => {
  if (typeof error !== 'object' || error === null) return {};

  const { status, code, data } = error as {
    status?: unknown;
    code?: unknown;
    data?: unknown;
  };
  const payload = isPlainObject(data) ? data : {};

  return {
    ...(typeof status === 'number' ? { status } : {}),
    ...(typeof code === 'string' ? { code } : {}),
    ...(typeof payload.field === 'string' ? { field: payload.field } : {}),
  };
};
