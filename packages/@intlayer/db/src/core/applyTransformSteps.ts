import type { Locale } from '@intlayer/types/allLocales';
import { DatabaseError } from './DatabaseError';
import { getAtPath, isPlainObject, type PlainObject, setAtPath } from './paths';
import type { TransformStep } from './transformSteps';
import type { RecordTranslations } from './translations';

/** Content of a record a migration transforms. */
export type TransformableRecord = {
  data: PlainObject;
  translations: RecordTranslations;
  sourceLocale: Locale;
};

/** Options of {@link applyTransformSteps}. */
export type ApplyTransformStepsOptions = {
  /** Table, for the error messages. */
  table: string;
  /** Hash of a source value, recorded by `toTranslatable`. */
  hashValue: (value: string) => string;
  /** ISO 8601 date of the migration. */
  now: string;
};

/** Raises the failure of one step on one record. */
const failStep = (
  table: string,
  step: TransformStep,
  message: string
): never => {
  throw new DatabaseError(
    'VALIDATION_FAILED',
    { table, step: step.type, field: 'field' in step ? step.field : step.from },
    message
  );
};

/**
 * Moves the translation states of a path and its children to another path:
 * the translations follow the data (spec §5.5.1).
 */
const moveTranslations = (
  translations: RecordTranslations,
  fromPath: string,
  toPath: string | null
): RecordTranslations =>
  Object.fromEntries(
    Object.entries(translations).flatMap(([path, states]) => {
      if (path !== fromPath && !path.startsWith(`${fromPath}.`)) {
        return [[path, states]];
      }
      if (toPath === null) return [];

      return [[`${toPath}${path.slice(fromPath.length)}`, states]];
    })
  );

/** Casts a value, or `undefined` when it cannot be. */
const castValue = (
  value: unknown,
  to: 'string' | 'number' | 'boolean'
): unknown => {
  switch (to) {
    case 'string':
      return typeof value === 'object' ? undefined : String(value);
    case 'number': {
      if (typeof value === 'number') return value;
      if (typeof value === 'boolean') return value ? 1 : 0;

      const parsed = typeof value === 'string' ? Number(value.trim()) : NaN;

      return value === '' || Number.isNaN(parsed) ? undefined : parsed;
    }
    case 'boolean':
      if (typeof value === 'boolean') return value;
      if (value === 'true' || value === 1 || value === '1') return true;
      if (value === 'false' || value === 0 || value === '0') return false;

      return undefined;
  }
};

/** Applies one step to a record. */
const applyStep = (
  record: TransformableRecord,
  step: TransformStep,
  options: ApplyTransformStepsOptions
): TransformableRecord => {
  const { data, translations, sourceLocale } = record;

  switch (step.type) {
    case 'rename': {
      const value = getAtPath(data, step.from);

      if (value === undefined) return record;

      return {
        ...record,
        data: setAtPath(setAtPath(data, step.from, undefined), step.to, value),
        translations: moveTranslations(translations, step.from, step.to),
      };
    }
    case 'wrap': {
      const value = getAtPath(data, step.field);

      if (value === undefined || value === null) return record;

      return {
        ...record,
        data: setAtPath(data, step.field, {
          ...step.defaults,
          [step.into]: value,
        }),
        translations: moveTranslations(
          translations,
          step.field,
          `${step.field}.${step.into}`
        ),
      };
    }
    case 'unwrap': {
      const value = getAtPath(data, step.field);

      if (value === undefined || value === null) return record;
      if (!isPlainObject(value)) {
        return failStep(
          options.table,
          step,
          `"${step.field}" is not an object: it cannot be unwrapped.`
        );
      }

      const innerPath = `${step.field}.${step.from}`;
      // Only the states of the kept key survive, moved to the field itself
      const keptTranslations = Object.fromEntries(
        Object.entries(translations).filter(
          ([path]) =>
            path === innerPath ||
            path.startsWith(`${innerPath}.`) ||
            (path !== step.field && !path.startsWith(`${step.field}.`))
        )
      );

      return {
        ...record,
        data: setAtPath(data, step.field, value[step.from]),
        translations: moveTranslations(keptTranslations, innerPath, step.field),
      };
    }
    case 'toArray': {
      const value = getAtPath(data, step.field);

      if (value === undefined || value === null || Array.isArray(value)) {
        return record;
      }

      return { ...record, data: setAtPath(data, step.field, [value]) };
    }
    case 'cast': {
      const value = getAtPath(data, step.field);

      if (value === undefined || value === null) return record;

      const castedValue = castValue(value, step.to);

      if (castedValue === undefined) {
        return failStep(
          options.table,
          step,
          `"${step.field}" (${JSON.stringify(value)}) cannot be cast to ${step.to}.`
        );
      }

      return { ...record, data: setAtPath(data, step.field, castedValue) };
    }
    case 'toTranslatable': {
      const value = getAtPath(data, step.field);

      if (value === undefined || value === null || isPlainObject(value)) {
        return record;
      }
      if (typeof value !== 'string') {
        return failStep(
          options.table,
          step,
          `"${step.field}" is not a string: it cannot become translatable.`
        );
      }

      return {
        ...record,
        data: setAtPath(data, step.field, { [sourceLocale]: value }),
        translations: {
          ...translations,
          [step.field]: {
            [sourceLocale]: {
              status: 'source',
              sourceHash: options.hashValue(value),
              updatedAt: options.now,
            },
          },
        },
      };
    }
    case 'fromTranslatable': {
      const value = getAtPath(data, step.field);

      if (!isPlainObject(value)) return record;

      return {
        ...record,
        data: setAtPath(data, step.field, value[sourceLocale]),
        translations: moveTranslations(translations, step.field, null),
      };
    }
    case 'setDefault': {
      const value = getAtPath(data, step.field);

      if (value !== undefined && value !== null) return record;

      return { ...record, data: setAtPath(data, step.field, step.value) };
    }
    case 'mapEnum': {
      const value = getAtPath(data, step.field);

      if (typeof value !== 'string' || !Object.hasOwn(step.mapping, value)) {
        return record;
      }

      return {
        ...record,
        data: setAtPath(data, step.field, step.mapping[value]),
      };
    }
    case 'drop':
      return {
        ...record,
        data: setAtPath(data, step.field, undefined),
        translations: moveTranslations(translations, step.field, null),
      };
  }
};

/**
 * Applies the declarative steps of a migration to a record (spec §5.5.1).
 * The translation states follow the data: `wrap` on a translatable field
 * moves `translations.title` to `translations['title.text']`. Nothing is
 * retranslated.
 *
 * @param record - Content, translation states and source locale.
 * @param steps - Steps, in order.
 * @param options - Table, hash function and date.
 * @throws DatabaseError `VALIDATION_FAILED` when a step cannot be applied
 * (`cast` of `"abc"` to a number…).
 */
export const applyTransformSteps = (
  record: TransformableRecord,
  steps: TransformStep[],
  options: ApplyTransformStepsOptions
): TransformableRecord =>
  steps.reduce(
    (currentRecord, step) => applyStep(currentRecord, step, options),
    record
  );
