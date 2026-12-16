import { DatabaseError } from './DatabaseError';
import type { FieldKind, TableSchemaAnalysis } from './jsonSchema';
import { DATABASE_LIMITS } from './limits';
import { isPlainObject } from './paths';

/** Operators of the filter DSL (spec §9.3). */
export type FilterOperator =
  | 'eq'
  | 'ne'
  | 'in'
  | 'nin'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'exists'
  | 'contains'
  | 'has';

/** Scalar accepted in a filter. */
export type FilterScalar = string | number | boolean | null | Date;

/** Operators applied to one field. */
export type FieldFilterInput = Partial<
  Record<Exclude<FilterOperator, 'in' | 'nin' | 'exists'>, FilterScalar> &
    Record<'in' | 'nin', FilterScalar[]> &
    Record<'exists', boolean>
>;

/**
 * Untyped `where` clause, as received over HTTP. A scalar is a shorthand for
 * `{ eq: value }`.
 */
export type WhereInput = {
  and?: WhereInput[];
  or?: WhereInput[];
  [field: string]: FilterScalar | FieldFilterInput | WhereInput[] | undefined;
};

/** Condition on one field, validated. */
export type FilterCondition = {
  type: 'condition';
  /** Dotted path of the field. */
  field: string;
  operator: FilterOperator;
  value: FilterScalar | FilterScalar[];
  kind: FieldKind | 'system';
  /** Locale whose value is compared, for a translatable field. */
  locale?: string;
};

/** Validated filter tree, translated by each adapter into its native query. */
export type FilterNode =
  | { type: 'and'; conditions: FilterNode[] }
  | { type: 'or'; conditions: FilterNode[] }
  | FilterCondition;

/** Fields every record has, usable in `where` and `orderBy`. */
export const SYSTEM_FIELDS = {
  _id: 'system',
  _createdAt: 'date',
  _updatedAt: 'date',
} as const;

/** Name of a system field. */
export type SystemField = keyof typeof SYSTEM_FIELDS;

/** Kind of a system field, `undefined` for any other name. */
const getSystemFieldKind = (field: string): FieldKind | 'system' | undefined =>
  Object.hasOwn(SYSTEM_FIELDS, field)
    ? SYSTEM_FIELDS[field as SystemField]
    : undefined;

/** Context of {@link parseFilter}. */
export type ParseFilterOptions = {
  /** Locale of the request: filters on translatable fields compare its value. */
  locale: string;
};

const OPERATORS = new Set<FilterOperator>([
  'eq',
  'ne',
  'in',
  'nin',
  'gt',
  'gte',
  'lt',
  'lte',
  'exists',
  'contains',
  'has',
]);

/** Kinds that support range comparisons. */
const ORDERED_KINDS = new Set<FieldKind | 'system'>([
  'string',
  'number',
  'integer',
  'date',
  'enum',
  'literal',
  'system',
]);

/** Kinds that hold text. */
const TEXT_KINDS = new Set<FieldKind | 'system'>(['string', 'enum', 'literal']);

/** Raises an `INVALID_ARGUMENTS` error about the filter. */
const invalidFilter = (reason: string, field?: string): never => {
  throw new DatabaseError(
    'INVALID_ARGUMENTS',
    { reason, ...(field ? { field } : {}) },
    `Invalid filter${field ? ` on "${field}"` : ''}: ${reason}`
  );
};

/** Whether a value is a scalar accepted in a filter. */
const isFilterScalar = (value: unknown): value is FilterScalar =>
  value === null ||
  value instanceof Date ||
  ['string', 'number', 'boolean'].includes(typeof value);

/** Converts an ISO string to a date for a date field; keeps other values. */
const coerceScalar = (
  value: FilterScalar,
  kind: FieldKind | 'system',
  field: string
): FilterScalar => {
  if (kind !== 'date' || typeof value !== 'string') return value;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    invalidFilter(`"${value}" is not a valid date.`, field);
  }

  return date;
};

/** Walk state of {@link parseFilter}. */
type ParseState = {
  conditionCount: number;
};

/** Validates one operator of one field. */
const parseCondition = (
  field: string,
  operator: string,
  rawValue: unknown,
  kind: FieldKind | 'system',
  locale: string | undefined
): FilterCondition => {
  if (!OPERATORS.has(operator as FilterOperator)) {
    invalidFilter(`unknown operator "${operator}".`, field);
  }

  const filterOperator = operator as FilterOperator;
  const createCondition = (
    value: FilterScalar | FilterScalar[]
  ): FilterCondition => ({
    type: 'condition',
    field,
    operator: filterOperator,
    value,
    kind,
    ...(locale ? { locale } : {}),
  });

  switch (filterOperator) {
    case 'in':
    case 'nin': {
      if (!Array.isArray(rawValue) || !rawValue.every(isFilterScalar)) {
        return invalidFilter(
          `"${operator}" expects an array of scalars.`,
          field
        );
      }
      if (rawValue.length > DATABASE_LIMITS.maxInValues) {
        return invalidFilter(
          `"${operator}" accepts at most ${DATABASE_LIMITS.maxInValues} values.`,
          field
        );
      }

      return createCondition(
        rawValue.map((value) => coerceScalar(value, kind, field))
      );
    }
    case 'exists':
      if (typeof rawValue !== 'boolean') {
        return invalidFilter('"exists" expects a boolean.', field);
      }

      return createCondition(rawValue);
    case 'contains':
      if (!TEXT_KINDS.has(kind) || typeof rawValue !== 'string') {
        return invalidFilter(
          '"contains" applies a string to a text field.',
          field
        );
      }

      return createCondition(rawValue);
    case 'has':
      if (kind !== 'array' || !isFilterScalar(rawValue)) {
        return invalidFilter(
          '"has" applies a scalar to an array field.',
          field
        );
      }

      return createCondition(rawValue);
    case 'gt':
    case 'gte':
    case 'lt':
    case 'lte':
      if (!ORDERED_KINDS.has(kind) || !isFilterScalar(rawValue)) {
        return invalidFilter(
          `"${operator}" applies to strings, numbers and dates.`,
          field
        );
      }

      return createCondition(coerceScalar(rawValue, kind, field));
    case 'eq':
    case 'ne':
      if (!isFilterScalar(rawValue)) {
        return invalidFilter(`"${operator}" expects a scalar.`, field);
      }

      return createCondition(coerceScalar(rawValue, kind, field));
  }
};

/** Parses one level of a `where` clause. */
const parseWhere = (
  where: unknown,
  analysis: TableSchemaAnalysis,
  options: ParseFilterOptions,
  state: ParseState,
  depth: number
): FilterNode[] => {
  if (!isPlainObject(where)) {
    return invalidFilter('"where" must be an object.');
  }
  if (depth > DATABASE_LIMITS.maxFilterDepth) {
    return invalidFilter(
      `"and" / "or" nest at most ${DATABASE_LIMITS.maxFilterDepth} levels.`
    );
  }

  const nodes: FilterNode[] = [];

  for (const [key, rawValue] of Object.entries(where)) {
    if (rawValue === undefined) continue;

    if (key === 'and' || key === 'or') {
      if (!Array.isArray(rawValue)) {
        return invalidFilter(`"${key}" expects an array.`);
      }

      nodes.push({
        type: key,
        conditions: rawValue.map((child) => ({
          type: 'and',
          conditions: parseWhere(child, analysis, options, state, depth + 1),
        })),
      });
      continue;
    }

    const systemKind = getSystemFieldKind(key);
    const tableField = analysis.fieldsByPath.get(key);

    if (!systemKind && (!tableField || tableField.insideArray)) {
      return invalidFilter('unknown field.', key);
    }

    const kind: FieldKind | 'system' = systemKind ?? tableField?.kind ?? 'any';

    if (kind === 'object') {
      return invalidFilter(
        'filter on a nested field with its dotted path.',
        key
      );
    }

    const locale = tableField?.translatable ? options.locale : undefined;
    const operators = isPlainObject(rawValue)
      ? Object.entries(rawValue)
      : [['eq', rawValue] as const];

    for (const [operator, operand] of operators) {
      if (operand === undefined) continue;

      state.conditionCount += 1;

      if (state.conditionCount > DATABASE_LIMITS.maxFilterConditions) {
        return invalidFilter(
          `a filter holds at most ${DATABASE_LIMITS.maxFilterConditions} conditions.`
        );
      }

      nodes.push(parseCondition(key, operator, operand, kind, locale));
    }
  }

  return nodes;
};

/**
 * Validates a `where` clause against the table schema and turns it into a
 * {@link FilterNode} tree (spec §9.3). The DSL is closed: unknown fields and
 * operators, raw MongoDB operators (`$gt`) and object values are refused,
 * which rules out NoSQL injection.
 *
 * @param where - Clause received from the SDK or the CMS.
 * @param analysis - Analyzed table schema.
 * @param options - Locale used for translatable fields.
 * @returns The tree, or `null` for an empty clause.
 */
export const parseFilter = (
  where: unknown,
  analysis: TableSchemaAnalysis,
  options: ParseFilterOptions
): FilterNode | null => {
  if (where === undefined || where === null) return null;

  const conditions = parseWhere(
    where,
    analysis,
    options,
    { conditionCount: 0 },
    1
  );

  if (conditions.length === 0) return null;
  if (conditions.length === 1) return conditions[0] ?? null;

  return { type: 'and', conditions };
};

/** Direction of a sort. */
export type SortDirection = 'asc' | 'desc';

/** One validated sort key. */
export type SortKey = {
  field: string;
  direction: SortDirection;
  kind: FieldKind | 'system';
  /** Locale whose value is sorted, for a translatable field. */
  locale?: string;
};

/**
 * Validates an `orderBy` clause (`{ price: 'asc' }`). Keys are applied in
 * order; `_id` is always appended by the adapters to make cursors stable.
 *
 * @param orderBy - Clause received from the SDK or the CMS.
 * @param analysis - Analyzed table schema.
 * @param options - Locale used for translatable fields.
 */
export const parseOrderBy = (
  orderBy: unknown,
  analysis: TableSchemaAnalysis,
  options: ParseFilterOptions
): SortKey[] => {
  if (orderBy === undefined || orderBy === null) return [];
  if (!isPlainObject(orderBy)) {
    return invalidFilter('"orderBy" must be an object.');
  }

  return Object.entries(orderBy).map(([field, direction]) => {
    if (direction !== 'asc' && direction !== 'desc') {
      return invalidFilter('sort direction is "asc" or "desc".', field);
    }

    const systemKind = getSystemFieldKind(field);
    const tableField = analysis.fieldsByPath.get(field);

    if (!systemKind && (!tableField || tableField.insideArray)) {
      return invalidFilter('unknown sort field.', field);
    }

    const kind: FieldKind | 'system' = systemKind ?? tableField?.kind ?? 'any';

    if (!ORDERED_KINDS.has(kind) && kind !== 'boolean') {
      return invalidFilter('this field cannot be sorted.', field);
    }

    return {
      field,
      direction,
      kind,
      ...(tableField?.translatable ? { locale: options.locale } : {}),
    };
  });
};
