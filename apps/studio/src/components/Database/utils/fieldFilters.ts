import type { TableField, WhereInput } from '@intlayer/db/core';

/** Filter control generated for one field of the grid (UI-22). */
export type FieldFilterDescriptor =
  | { path: string; type: 'text'; translatable: boolean }
  | { path: string; type: 'number' }
  | { path: string; type: 'date' }
  | { path: string; type: 'enum'; options: string[] }
  | { path: string; type: 'boolean' }
  | { path: string; type: 'reference'; table: string; many: boolean };

/** Value typed in one filter control; empty values filter nothing. */
export type FieldFilterValue = {
  /** Text: part of the value, case insensitive. */
  contains?: string;
  /** Number or date: lower bound, included. */
  min?: string;
  /** Number or date: upper bound, included. */
  max?: string;
  /** Enum: accepted values. */
  values?: string[];
  /** Boolean: `'true'` or `'false'`. */
  equals?: 'true' | 'false';
  /** Reference: id of the referenced record. */
  referenceId?: string;
};

/** Values of every filter, by field path: serialized in the URL (UI-04). */
export type FilterState = Record<string, FieldFilterValue>;

/**
 * Generates the filter controls of a table from its top-level fields:
 * text, number or date range, enum list, boolean, reference search.
 * Objects, arrays of values and unsupported shapes get none.
 *
 * @param fields - Top-level fields of the table.
 */
export const getFieldFilterDescriptors = (
  fields: TableField[]
): FieldFilterDescriptor[] =>
  fields.flatMap((field): FieldFilterDescriptor[] => {
    if (field.reference) {
      return [
        {
          path: field.path,
          type: 'reference',
          table: field.reference.ref,
          many: field.reference.many,
        },
      ];
    }

    switch (field.kind) {
      case 'string':
        return [
          {
            path: field.path,
            type: 'text',
            translatable: Boolean(field.translatable),
          },
        ];
      case 'number':
      case 'integer':
        return [{ path: field.path, type: 'number' }];
      case 'date':
        return [{ path: field.path, type: 'date' }];
      case 'boolean':
        return [{ path: field.path, type: 'boolean' }];
      case 'enum':
        return [
          {
            path: field.path,
            type: 'enum',
            options: (field.schema.enum ?? []).map(String),
          },
        ];
      default:
        return [];
    }
  });

/** Turns a bound typed in a range control into the value compared. */
const parseBound = (
  bound: string | undefined,
  type: 'number' | 'date'
): number | string | undefined => {
  if (bound === undefined || bound.trim() === '') return undefined;
  if (type === 'date') return bound;

  const parsed = Number(bound);

  return Number.isNaN(parsed) ? undefined : parsed;
};

/**
 * Builds the `where` clause (spec §9.3) of the active filters, combined with
 * `and`. Returns `undefined` when no filter holds a value.
 *
 * @param descriptors - Filter controls of the table.
 * @param state - Values typed by the user.
 */
export const buildWhereInput = (
  descriptors: FieldFilterDescriptor[],
  state: FilterState,
  search = ''
): WhereInput | undefined => {
  const conditions: WhereInput[] = descriptors.flatMap(
    (descriptor): WhereInput[] => {
      const value = state[descriptor.path];

      if (!value) return [];

      switch (descriptor.type) {
        case 'text': {
          const text = value.contains?.trim();

          return text ? [{ [descriptor.path]: { contains: text } }] : [];
        }
        case 'number':
        case 'date': {
          const min = parseBound(value.min, descriptor.type);
          const max = parseBound(value.max, descriptor.type);

          if (min === undefined && max === undefined) return [];

          return [
            {
              [descriptor.path]: {
                ...(min === undefined ? {} : { gte: min }),
                ...(max === undefined ? {} : { lte: max }),
              },
            },
          ];
        }
        case 'enum':
          return value.values?.length
            ? [{ [descriptor.path]: { in: value.values } }]
            : [];
        case 'boolean':
          return value.equals
            ? [{ [descriptor.path]: { eq: value.equals === 'true' } }]
            : [];
        case 'reference': {
          const referenceId = value.referenceId?.trim();

          if (!referenceId) return [];

          return [
            {
              [descriptor.path]: descriptor.many
                ? { has: referenceId }
                : { eq: referenceId },
            },
          ];
        }
      }
    }
  );

  // Free text matches any text column. Explicit field filters still all apply.
  const contains = search.trim();
  if (contains) {
    const matches = descriptors.flatMap((descriptor) =>
      descriptor.type === 'text' ? [{ [descriptor.path]: { contains } }] : []
    );
    if (matches.length) conditions.push({ or: matches });
  }

  if (conditions.length === 0) return undefined;
  if (conditions.length === 1) return conditions[0];

  return { and: conditions };
};

/**
 * Whether a filter on a translatable text is active: the list must then be
 * read in one locale, the one the filter searches in (spec §9.3).
 *
 * @param descriptors - Filter controls of the table.
 * @param state - Values typed by the user.
 */
export const hasTranslatableTextFilter = (
  descriptors: FieldFilterDescriptor[],
  state: FilterState,
  search = ''
): boolean =>
  descriptors.some(
    (descriptor) =>
      descriptor.type === 'text' &&
      descriptor.translatable &&
      Boolean(search.trim() || state[descriptor.path]?.contains?.trim())
  );

/**
 * Reads the filter state from its URL form, ignoring malformed input.
 *
 * @param serialized - JSON from the `filters` search param.
 */
export const parseFilterState = (serialized: string): FilterState => {
  if (!serialized) return {};

  try {
    const parsed: unknown = JSON.parse(serialized);

    return typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
      ? (parsed as FilterState)
      : {};
  } catch {
    return {};
  }
};

/**
 * Serializes the filter state for the URL, dropping empty filters.
 *
 * @param state - Values typed by the user.
 */
export const serializeFilterState = (state: FilterState): string => {
  const activeEntries = Object.entries(state).filter(([, value]) =>
    Object.values(value).some((entry) =>
      Array.isArray(entry) ? entry.length > 0 : Boolean(entry)
    )
  );

  return activeEntries.length
    ? JSON.stringify(Object.fromEntries(activeEntries))
    : '';
};
