/**
 * Declarative data transformations of a migration (spec §5.5.1). Plain data,
 * so the backend can store them in `database_table_versions` and replay them
 * itself, batch after batch.
 */
export type TransformStep =
  | { type: 'rename'; from: string; to: string }
  | {
      type: 'wrap';
      field: string;
      into: string;
      defaults?: Record<string, unknown>;
    }
  | { type: 'unwrap'; field: string; from: string }
  | { type: 'toArray'; field: string }
  | {
      type: 'cast';
      field: string;
      to: 'string' | 'number' | 'boolean';
      /** Original type, which makes a cast to string invertible. */
      from?: 'number' | 'boolean';
    }
  | { type: 'toTranslatable'; field: string; autoFill?: boolean }
  | { type: 'fromTranslatable'; field: string }
  | { type: 'setDefault'; field: string; value: unknown }
  | { type: 'mapEnum'; field: string; mapping: Record<string, string> }
  | { type: 'drop'; field: string };

/** Type of a {@link TransformStep}. */
export type TransformStepType = TransformStep['type'];

/**
 * Builders of {@link TransformStep}s, used in migration files.
 *
 * @example
 * ```ts
 * steps: [transform.wrap('title', { into: 'text', defaults: { emphasis: false } })]
 * ```
 */
export const transform = {
  /** `name` → `title`. Invertible. */
  rename: (from: string, to: string): TransformStep => ({
    type: 'rename',
    from,
    to,
  }),
  /** `"Crous"` → `{ text: "Crous", emphasis: false }`. Invertible (`unwrap`). */
  wrap: (
    field: string,
    options: { into: string; defaults?: Record<string, unknown> }
  ): TransformStep => ({
    type: 'wrap',
    field,
    into: options.into,
    ...(options.defaults ? { defaults: options.defaults } : {}),
  }),
  /** `{ text: "Crous", emphasis: false }` → `"Crous"`. Other keys are lost. */
  unwrap: (field: string, options: { from: string }): TransformStep => ({
    type: 'unwrap',
    field,
    from: options.from,
  }),
  /** `"promo"` → `["promo"]`. */
  toArray: (field: string): TransformStep => ({ type: 'toArray', field }),
  /**
   * `12` → `"12"`, `"12"` → `12`. A value that cannot be cast fails the record.
   * A cast to string is invertible when `from` is given.
   */
  cast: (
    field: string,
    to: 'string' | 'number' | 'boolean',
    options: { from?: 'number' | 'boolean' } = {}
  ): TransformStep => ({
    type: 'cast',
    field,
    to,
    ...(options.from ? { from: options.from } : {}),
  }),
  /** `"Crous"` → `{ [sourceLocale]: "Crous" }`. Invertible. */
  toTranslatable: (
    field: string,
    options: { autoFill?: boolean } = {}
  ): TransformStep => ({
    type: 'toTranslatable',
    field,
    ...(options.autoFill !== undefined ? { autoFill: options.autoFill } : {}),
  }),
  /** Keeps the value of `sourceLocale`; other locales are lost. */
  fromTranslatable: (field: string): TransformStep => ({
    type: 'fromTranslatable',
    field,
  }),
  /** Fills a missing or `null` value. */
  setDefault: (field: string, value: unknown): TransformStep => ({
    type: 'setDefault',
    field,
    value,
  }),
  /** `'draft'` → `'unpublished'`. Invertible when the mapping is a bijection. */
  mapEnum: (field: string, mapping: Record<string, string>): TransformStep => ({
    type: 'mapEnum',
    field,
    mapping,
  }),
  /** Removes a field. */
  drop: (field: string): TransformStep => ({ type: 'drop', field }),
};

/**
 * Inverse of a step, used to serve version N-1 to an application not yet
 * deployed (spec §5.5.2).
 *
 * @param step - Step to invert.
 * @returns The inverse step, or `null` when information is lost.
 */
export const invertTransformStep = (
  step: TransformStep
): TransformStep | null => {
  switch (step.type) {
    case 'rename':
      return { type: 'rename', from: step.to, to: step.from };
    case 'wrap':
      return { type: 'unwrap', field: step.field, from: step.into };
    case 'cast':
      return step.to === 'string' && step.from
        ? { type: 'cast', field: step.field, to: step.from }
        : null;
    case 'toTranslatable':
      return { type: 'fromTranslatable', field: step.field };
    case 'setDefault':
      // The filled value stays valid for the previous version: nothing to undo.
      return step;
    case 'mapEnum': {
      const targets = Object.values(step.mapping);

      if (new Set(targets).size !== targets.length) return null;

      return {
        type: 'mapEnum',
        field: step.field,
        mapping: Object.fromEntries(
          Object.entries(step.mapping).map(([from, to]) => [to, from])
        ),
      };
    }
    case 'unwrap':
    case 'toArray':
    case 'fromTranslatable':
    case 'drop':
      return null;
  }
};

/**
 * Inverse of a list of steps, applied in reverse order.
 *
 * @param steps - Steps of a migration.
 * @returns The inverse steps, or `null` when one of them cannot be inverted.
 */
export const invertTransformSteps = (
  steps: TransformStep[]
): TransformStep[] | null => {
  const inverseSteps: TransformStep[] = [];

  for (const step of [...steps].reverse()) {
    const inverseStep = invertTransformStep(step);

    if (!inverseStep) return null;

    inverseSteps.push(inverseStep);
  }

  return inverseSteps;
};
