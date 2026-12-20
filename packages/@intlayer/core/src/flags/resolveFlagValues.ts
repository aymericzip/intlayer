import type {
  FlagDeclaration,
  FlagsConfig,
  FlagValue,
  FlagValues,
} from '@intlayer/types/flag';

/**
 * Whether `candidate` is a valid value of the flag `declaration`: a boolean
 * for a boolean flag, one of `values` for a string flag.
 *
 * @param declaration - Declaration of the flag.
 * @param candidate - Value to check.
 */
export const isValidFlagValue = (
  declaration: FlagDeclaration,
  candidate: unknown
): candidate is FlagValue =>
  declaration.type === 'boolean'
    ? typeof candidate === 'boolean'
    : typeof candidate === 'string' && declaration.values.includes(candidate);

/**
 * Value of a flag when no source sets one: its `default`, else `false` for a
 * boolean flag and the first of `values` for a string flag.
 *
 * @param declaration - Declaration of the flag.
 */
export const getFlagDefaultValue = (
  declaration: FlagDeclaration
): FlagValue => {
  if (declaration.type === 'boolean') return declaration.default ?? false;

  return declaration.default !== undefined &&
    declaration.values.includes(declaration.default)
    ? declaration.default
    : (declaration.values[0] ?? '');
};

/** Values of a source (values file, backend…), by key, not validated yet. */
export type FlagValueSource =
  | Readonly<Record<string, unknown>>
  | null
  | undefined;

/** A value a source sets that its flag declaration does not allow. */
export type InvalidFlagValue = {
  key: string;
  value: unknown;
  /** Position of the source in the list given to `resolveFlagValues`. */
  sourceIndex: number;
};

export type ResolveFlagValuesOptions = {
  /** Called for each invalid value met, before the next source is tried. */
  onInvalidValue?: (invalidValue: InvalidFlagValue) => void;
};

/**
 * Values of the declared flags: for each key, the first valid value among
 * `sources` (by priority), else its default. Keys that are not declared are
 * dropped.
 *
 * @param declarations - The `flags` of the configuration.
 * @param sources - Values by priority, highest first.
 * @param options - Reporting of the invalid values.
 *
 * @example
 * ```ts
 * resolveFlagValues(configuration.flags, [backendValues, fileValues]);
 * ```
 */
export const resolveFlagValues = (
  declarations: FlagsConfig | undefined,
  sources: readonly FlagValueSource[],
  options: ResolveFlagValuesOptions = {}
): FlagValues => {
  const values: FlagValues = {};

  for (const [key, declaration] of Object.entries(declarations ?? {})) {
    let resolvedValue: FlagValue | undefined;

    for (const [sourceIndex, source] of sources.entries()) {
      if (!source || !Object.prototype.hasOwnProperty.call(source, key)) {
        continue;
      }

      const candidate = source[key];

      if (isValidFlagValue(declaration, candidate)) {
        resolvedValue = candidate;
        break;
      }

      options.onInvalidValue?.({ key, value: candidate, sourceIndex });
    }

    values[key] = resolvedValue ?? getFlagDefaultValue(declaration);
  }

  return values;
};
