import { toCanonicalJson } from './canonicalJson';
import {
  analyzeTableSchema,
  type FieldKind,
  type JsonSchemaNode,
  type TableField,
} from './jsonSchema';
import type { TableDefinition } from './tableDefinition';
import type { TransformStep } from './transformSteps';

/** What changed between two versions of a table. */
export type SchemaChangeKind =
  | 'fieldAdded'
  | 'fieldRemoved'
  | 'typeChanged'
  | 'constraintWidened'
  | 'constraintNarrowed'
  | 'madeOptional'
  | 'madeRequired'
  | 'madeTranslatable'
  | 'madeMonolingual'
  | 'translatableOptionsChanged'
  | 'madeReference'
  | 'referenceRemoved'
  | 'referenceTargetChanged'
  | 'onDeleteChanged'
  | 'uniqueIndexAdded'
  | 'optionsChanged';

/** One change between two versions of a table. */
export type SchemaChange = {
  kind: SchemaChangeKind;
  /** Field path, absent for table-level changes. */
  path?: string;
  /**
   * `compatible`: applied as is. `incompatible`: existing records are checked
   * first, and a migration is needed when some of them fail (spec §5.3).
   */
  compatibility: 'compatible' | 'incompatible';
  /** Applying the change with `--force` loses data (other locales…). */
  dataLoss?: boolean;
  message: string;
};

/** Class of a push for one table (spec §5.2). */
export type SchemaChangeClass =
  | 'created'
  | 'unchanged'
  | 'compatible'
  | 'incompatible'
  | 'archived';

/** Diff of one table, displayed by the CLI and the CMS. */
export type SchemaChangeReport = {
  table: string;
  classification: SchemaChangeClass;
  changes: SchemaChange[];
  /** Transformations applied by the push itself, without a migration file. */
  generatedSteps: TransformStep[];
};

/** Keys whose higher value accepts fewer values. */
const LOWER_BOUND_KEYS = [
  'minLength',
  'minimum',
  'exclusiveMinimum',
  'minItems',
] as const;

/** Keys whose lower value accepts fewer values. */
const UPPER_BOUND_KEYS = [
  'maxLength',
  'maximum',
  'exclusiveMaximum',
  'maxItems',
] as const;

/** Keys whose addition or modification accepts fewer values. */
const EXACT_KEYS = ['pattern', 'format', 'multipleOf', 'const'] as const;

/** Kinds that only narrow a string (`string` → `enum` is narrowing). */
const STRING_SUBSET_KINDS = new Set<FieldKind>(['enum', 'literal']);

/** Direction of a constraint change. */
type ConstraintDirection = 'widened' | 'narrowed' | 'unchanged';

/** Compares the value constraints of two schemas of the same kind. */
const compareConstraints = (
  previous: JsonSchemaNode,
  next: JsonSchemaNode
): ConstraintDirection[] => {
  const directions: ConstraintDirection[] = [];

  for (const key of LOWER_BOUND_KEYS) {
    const previousValue = previous[key];
    const nextValue = next[key];

    if (previousValue === nextValue) continue;
    if (previousValue === undefined) directions.push('narrowed');
    else if (nextValue === undefined) directions.push('widened');
    else directions.push(nextValue > previousValue ? 'narrowed' : 'widened');
  }

  for (const key of UPPER_BOUND_KEYS) {
    const previousValue = previous[key];
    const nextValue = next[key];

    if (previousValue === nextValue) continue;
    if (previousValue === undefined) directions.push('narrowed');
    else if (nextValue === undefined) directions.push('widened');
    else directions.push(nextValue < previousValue ? 'narrowed' : 'widened');
  }

  for (const key of EXACT_KEYS) {
    const previousValue = previous[key];
    const nextValue = next[key];

    if (toCanonicalJson(previousValue) === toCanonicalJson(nextValue)) continue;
    directions.push(nextValue === undefined ? 'widened' : 'narrowed');
  }

  if (previous.enum || next.enum) {
    const previousValues = new Set(
      (previous.enum ?? []).map((value) => toCanonicalJson(value))
    );
    const nextValues = new Set(
      (next.enum ?? []).map((value) => toCanonicalJson(value))
    );

    if ([...previousValues].some((value) => !nextValues.has(value))) {
      directions.push('narrowed');
    } else if ([...nextValues].some((value) => !previousValues.has(value))) {
      directions.push('widened');
    }
  }

  return directions;
};

/** Compares the kinds of a field: widened, narrowed or changed. */
const compareKinds = (
  previous: TableField,
  next: TableField
): ConstraintDirection | 'changed' => {
  if (previous.kind === next.kind) return 'unchanged';
  if (previous.kind === 'integer' && next.kind === 'number') return 'widened';
  if (previous.kind === 'number' && next.kind === 'integer') return 'narrowed';
  if (STRING_SUBSET_KINDS.has(previous.kind) && next.kind === 'string') {
    return 'widened';
  }
  if (previous.kind === 'string' && STRING_SUBSET_KINDS.has(next.kind)) {
    return 'narrowed';
  }
  if (previous.kind === 'literal' && next.kind === 'enum') return 'widened';
  if (previous.kind === 'enum' && next.kind === 'literal') return 'narrowed';

  return 'changed';
};

/** Builds a change, defaulting to compatible. */
const createChange = (
  kind: SchemaChangeKind,
  compatibility: SchemaChange['compatibility'],
  message: string,
  path?: string,
  dataLoss?: boolean
): SchemaChange => ({
  kind,
  compatibility,
  message,
  ...(path ? { path } : {}),
  ...(dataLoss ? { dataLoss } : {}),
});

/** Changes between two versions of the same field. */
const compareFields = (
  previous: TableField,
  next: TableField
): { changes: SchemaChange[]; generatedSteps: TransformStep[] } => {
  const changes: SchemaChange[] = [];
  const generatedSteps: TransformStep[] = [];
  const { path } = next;
  const kindDirection = compareKinds(previous, next);

  if (kindDirection === 'changed') {
    changes.push(
      createChange(
        'typeChanged',
        'incompatible',
        `Type changed from ${previous.kind} to ${next.kind}.`,
        path
      )
    );

    return { changes, generatedSteps };
  }

  const directions = [
    ...(kindDirection === 'unchanged' ? [] : [kindDirection]),
    ...compareConstraints(previous.schema, next.schema),
  ];

  if (directions.includes('narrowed')) {
    changes.push(
      createChange(
        'constraintNarrowed',
        'incompatible',
        'Constraint narrowed: existing values may no longer be valid.',
        path
      )
    );
  } else if (directions.includes('widened')) {
    changes.push(
      createChange(
        'constraintWidened',
        'compatible',
        'Constraint widened.',
        path
      )
    );
  }

  const previousRequired = !previous.optional && !previous.nullable;
  const nextRequired = !next.optional && !next.nullable;

  if (!previousRequired && nextRequired) {
    if (next.hasDefault) {
      changes.push(
        createChange(
          'madeRequired',
          'compatible',
          'Field made required: missing values receive the default.',
          path
        )
      );
      generatedSteps.push({
        type: 'setDefault',
        field: path,
        value: next.schema.default,
      });
    } else {
      changes.push(
        createChange(
          'madeRequired',
          'incompatible',
          'Field made required without a default.',
          path
        )
      );
    }
  } else if (previousRequired && !nextRequired) {
    changes.push(
      createChange('madeOptional', 'compatible', 'Field made optional.', path)
    );
  }

  if (!previous.translatable && next.translatable) {
    changes.push(
      createChange(
        'madeTranslatable',
        'compatible',
        'Field made translatable: existing values move under the source locale.',
        path
      )
    );
    generatedSteps.push({ type: 'toTranslatable', field: path });
  } else if (previous.translatable && !next.translatable) {
    changes.push(
      createChange(
        'madeMonolingual',
        'incompatible',
        'Field made monolingual: with --force, only the source locale is kept.',
        path,
        true
      )
    );
  } else if (
    previous.translatable &&
    next.translatable &&
    toCanonicalJson(previous.translatable) !==
      toCanonicalJson(next.translatable)
  ) {
    changes.push(
      createChange(
        'translatableOptionsChanged',
        'compatible',
        'Translatable options changed (format, Auto-fill).',
        path
      )
    );
  }

  const previousReference = previous.reference;
  const nextReference = next.reference;

  if (!previousReference && nextReference) {
    changes.push(
      createChange(
        'madeReference',
        'incompatible',
        `Field now references "${nextReference.ref}": every value must point to an existing record.`,
        path
      )
    );
  } else if (previousReference && !nextReference) {
    changes.push(
      createChange(
        'referenceRemoved',
        'compatible',
        'Field no longer a reference.',
        path
      )
    );
  } else if (previousReference && nextReference) {
    if (previousReference.ref !== nextReference.ref) {
      changes.push(
        createChange(
          'referenceTargetChanged',
          'incompatible',
          `Reference target changed from "${previousReference.ref}" to "${nextReference.ref}".`,
          path
        )
      );
    } else if (previousReference.onDelete !== nextReference.onDelete) {
      changes.push(
        createChange(
          'onDeleteChanged',
          'compatible',
          `onDelete changed from ${previousReference.onDelete} to ${nextReference.onDelete}.`,
          path
        )
      );
    }
  }

  return { changes, generatedSteps };
};

/** Whether `path` sits under one of `parentPaths`. */
const isDescendantOf = (path: string, parentPaths: Set<string>): boolean =>
  [...parentPaths].some(
    (parentPath) =>
      path.startsWith(`${parentPath}.`) || path.startsWith(`${parentPath}[]`)
  );

/** Unique indexes of a table, as canonical strings. */
const getUniqueIndexes = (definition: TableDefinition): Set<string> =>
  new Set(
    definition.options.indexes
      .filter((index) => index.unique)
      .map((index) => index.fields.join(','))
  );

/**
 * Classifies the push of one table (spec §5.2): created, unchanged, compatible
 * (applied as is), incompatible (existing records checked first) or archived.
 *
 * @param previous - Current version on the backend, `null` for a new table.
 * @param next - Version pushed, `null` when the table left the configuration.
 */
export const classifySchemaChange = (
  previous: TableDefinition | null,
  next: TableDefinition | null
): SchemaChangeReport => {
  const table = next?.name ?? previous?.name ?? '';

  if (!next) {
    return {
      table,
      classification: 'archived',
      changes: [],
      generatedSteps: [],
    };
  }

  if (!previous) {
    return {
      table,
      classification: 'created',
      changes: [],
      generatedSteps: [],
    };
  }

  const changes: SchemaChange[] = [];
  const generatedSteps: TransformStep[] = [];

  if (previous.schemaHash !== next.schemaHash) {
    const previousFields = analyzeTableSchema(previous.jsonSchema).fieldsByPath;
    const nextFields = analyzeTableSchema(next.jsonSchema).fieldsByPath;
    const replacedPaths = new Set<string>();

    for (const [path, nextField] of nextFields) {
      if (isDescendantOf(path, replacedPaths)) continue;

      const previousField = previousFields.get(path);

      if (!previousField) {
        replacedPaths.add(path);

        const isFilled = nextField.optional || nextField.hasDefault;

        changes.push(
          createChange(
            'fieldAdded',
            isFilled ? 'compatible' : 'incompatible',
            isFilled
              ? 'Field added.'
              : 'Required field added without a default.',
            path
          )
        );

        if (!nextField.optional && nextField.hasDefault) {
          generatedSteps.push({
            type: 'setDefault',
            field: path,
            value: nextField.schema.default,
          });
        }
        continue;
      }

      const comparison = compareFields(previousField, nextField);

      if (comparison.changes.some((change) => change.kind === 'typeChanged')) {
        replacedPaths.add(path);
      }

      changes.push(...comparison.changes);
      generatedSteps.push(...comparison.generatedSteps);
    }

    for (const path of previousFields.keys()) {
      if (nextFields.has(path) || isDescendantOf(path, replacedPaths)) {
        continue;
      }

      replacedPaths.add(path);
      changes.push(
        createChange(
          'fieldRemoved',
          'incompatible',
          'Field removed: its values are dropped by a migration.',
          path
        )
      );
    }
  }

  const previousUniqueIndexes = getUniqueIndexes(previous);

  for (const uniqueIndex of getUniqueIndexes(next)) {
    if (!previousUniqueIndexes.has(uniqueIndex)) {
      changes.push(
        createChange(
          'uniqueIndexAdded',
          'incompatible',
          `Unique index on ${uniqueIndex}: existing duplicates are checked first.`
        )
      );
    }
  }

  const { indexes: _previousIndexes, ...previousOptions } = previous.options;
  const { indexes: _nextIndexes, ...nextOptions } = next.options;

  if (
    toCanonicalJson(previousOptions) !== toCanonicalJson(nextOptions) ||
    toCanonicalJson(previous.options.indexes) !==
      toCanonicalJson(next.options.indexes) ||
    previous.description !== next.description
  ) {
    changes.push(
      createChange(
        'optionsChanged',
        'compatible',
        'Table options changed (indexes, relations, Auto-fill…).'
      )
    );
  }

  const classification: SchemaChangeClass =
    changes.length === 0
      ? 'unchanged'
      : changes.some((change) => change.compatibility === 'incompatible')
        ? 'incompatible'
        : 'compatible';

  return { table, classification, changes, generatedSteps };
};
