/**
 * Declaration of an on/off feature flag in `intlayer.config.ts`.
 *
 * @example
 * ```ts
 * flags: { 'new-checkout': { type: 'boolean', default: true } }
 * ```
 */
export type BooleanFlagDeclaration = {
  type: 'boolean';
  /**
   * Value served when neither `.intlayer` nor the CMS sets one.
   *
   * Default: `false`
   */
  default?: boolean;
  /** Purpose of the flag, shown in the CMS. */
  description?: string;
};

/**
 * Declaration of a feature flag whose value is one of a fixed list of strings.
 *
 * @example
 * ```ts
 * flags: { 'pricing-layout': { type: 'string', values: ['grid', 'list'] } }
 * ```
 */
export type StringFlagDeclaration<Value extends string = string> = {
  type: 'string';
  /** Allowed values: not empty, no duplicates. */
  values: readonly Value[];
  /**
   * Value served when neither `.intlayer` nor the CMS sets one. One of `values`.
   *
   * Default: the first of `values`
   */
  default?: Value;
  /** Purpose of the flag, shown in the CMS. */
  description?: string;
};

/** Declaration of a feature flag, by type. */
export type FlagDeclaration = BooleanFlagDeclaration | StringFlagDeclaration;

/** Type of a feature flag value. */
export type FlagType = FlagDeclaration['type'];

/** Feature flags of the project, by key. */
export type FlagsConfig = Record<string, FlagDeclaration>;

/** Value of a feature flag. */
export type FlagValue = boolean | string;

/** Values of the feature flags, by key. */
export type FlagValues = Record<string, FlagValue>;

/** Pattern a feature flag key must match. */
export const FLAG_KEY_PATTERN: RegExp = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Longest accepted feature flag key. */
export const FLAG_KEY_MAX_LENGTH: number = 100;
