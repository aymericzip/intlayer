/** Device class a rule can target. */
export type FlagDevice = 'mobile' | 'tablet' | 'desktop';

/**
 * Visitors a rule applies to. Every listed criterion must match; an omitted
 * criterion matches everyone.
 */
export type FlagAudience = {
  /** Locales of the page (`'fr'`, `'en-GB'`). */
  locales?: readonly string[];
  /** ISO country codes (`'FR'`), read from the CDN headers on the server. */
  countries?: readonly string[];
  /** Pathnames; `*` matches any run of characters (`/blog/*`). */
  urlPatterns?: readonly string[];
  devices?: readonly FlagDevice[];
};

/** Serves `value` to every visitor of `when`. */
export type FlagTargetRule<Value extends FlagValue = FlagValue> = {
  kind: 'target';
  when: FlagAudience;
  value: Value;
};

/**
 * Serves `value` to a stable share of the visitors (of `when`, when set). A
 * visitor keeps the value while the percentage grows.
 */
export type FlagRolloutRule<Value extends FlagValue = FlagValue> = {
  kind: 'rollout';
  /**
   * Stable id of the rule: the visitors of the rollout stay the same when
   * other rules are added before it.
   *
   * Default: the position of the rule in the rules of its flag
   */
  id?: string;
  /** Share of the visitors, from 0 to 100. */
  percentage: number;
  value: Value;
  when?: FlagAudience;
};

/** One branch of an experiment. */
export type FlagExperimentArm<Value extends FlagValue = FlagValue> = {
  value: Value;
  /**
   * Relative weight of the arm.
   *
   * Default: `1`
   */
  weight?: number;
};

/**
 * Splits the visitors (of `when`, when set) between several values, and lets
 * analytics compare them. The first arm is the control.
 */
export type FlagExperimentRule<Value extends FlagValue = FlagValue> = {
  kind: 'experiment';
  /** Key of the experiment, reported with each exposure. */
  experiment: string;
  arms: readonly FlagExperimentArm<Value>[];
  /**
   * Share of the eligible visitors that enter the experiment, from 0 to 100.
   * The others get the next rules.
   *
   * Default: `100`
   */
  allocation?: number;
  when?: FlagAudience;
};

/** Rule of a feature flag. Rules are tried in order; the first that applies wins. */
export type FlagRule<Value extends FlagValue = FlagValue> =
  | FlagTargetRule<Value>
  | FlagRolloutRule<Value>
  | FlagExperimentRule<Value>;

/**
 * Experiment rule as declared in `experiments.<key>.rules`: `experiment`
 * defaults to the key of the experiment.
 */
export type ExperimentRuleOfDeclaration<Value extends FlagValue = FlagValue> =
  Omit<FlagExperimentRule<Value>, 'experiment'> & {
    /**
     * Key reported with each exposure.
     *
     * Default: the key of the experiment (`experiments.<key>`)
     */
    experiment?: string;
  };

/** Rule of `experiments.<key>.rules`. */
export type ExperimentRuleDeclaration<Value extends FlagValue = FlagValue> =
  | FlagTargetRule<Value>
  | FlagRolloutRule<Value>
  | ExperimentRuleOfDeclaration<Value>;

/**
 * Content a flag drives: the dictionaries (and database tables) whose variant
 * follows the value of the flag. The value is the name of the variant to serve.
 */
export type FlagContentBinding = {
  /** Keys of the dictionaries whose variant follows the flag. */
  dictionaries?: readonly string[];
  /** Names of the database tables whose variant follows the flag. */
  tables?: readonly string[];
};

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
   * Value served when neither `.intlayer` nor Intlayer Studio sets one.
   *
   * Default: `false`
   */
  default?: boolean;
  /** Purpose of the flag, shown in Intlayer Studio. */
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
   * Value served when neither `.intlayer` nor Intlayer Studio sets one. One of `values`.
   *
   * Default: the first of `values`
   */
  default?: Value;
  /** Purpose of the flag, shown in Intlayer Studio. */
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

/**
 * Experiment on a feature flag (`experiments.<key>`): who gets which value of
 * the flag, and the content that follows it.
 *
 * @example
 * ```ts
 * experiments: {
 *   'cta-copy': {
 *     flag: 'cta-copy',
 *     dictionaries: ['cta'],
 *     rules: [
 *       {
 *         kind: 'experiment',
 *         arms: [{ value: 'default' }, { value: 'urgent' }],
 *       },
 *     ],
 *   },
 * }
 * ```
 */
export type ExperimentDeclaration<Value extends FlagValue = FlagValue> = {
  /** Key of the flag (`flags.<key>`) the experiment serves. */
  flag: string;
  /**
   * Keys of the dictionaries whose variant follows the flag. A string flag
   * serves the variant named like its value (`'default'`: the default entry);
   * a boolean flag serves the variant named like the flag when `true`.
   */
  dictionaries?: readonly string[];
  /** Names of the database tables whose variant follows the flag. */
  database?: readonly string[];
  /** Per-visitor rules, tried in order before the value of the environment. */
  rules?: readonly ExperimentRuleDeclaration<Value>[];
  /** Purpose of the experiment. */
  description?: string;
};

/** Experiments of the project, by key. */
export type ExperimentsConfig = Record<string, ExperimentDeclaration>;

/** Values of the feature flags, by key. */
export type FlagValues = Record<string, FlagValue>;

/** Pattern a feature flag key must match. */
export const FLAG_KEY_PATTERN: RegExp = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Longest accepted feature flag key. */
export const FLAG_KEY_MAX_LENGTH: number = 100;

/**
 * What the runtime needs to decide a flag per visitor, beyond its value: its
 * rules and the content it drives. Written in the generated flags entry for
 * the flags that have any, and later served by live sync.
 */
export type FlagDefinition = {
  rules?: readonly FlagRule[];
  content?: FlagContentBinding;
  /**
   * Rules and content set in Intlayer Studio when the app was built. Replaced by
   * those of `intlayer live` while it is connected.
   */
  remote?: Omit<FlagDefinition, 'remote'>;
};

/** Definitions of the flags that have rules or drive content, by key. */
export type FlagDefinitions = Record<string, FlagDefinition>;

/** Visitor a flag is decided for. Every field is optional. */
export type FlagContext = {
  /** Stable anonymous id of the visitor: required by rollouts and experiments. */
  visitorId?: string;
  locale?: string;
  /** ISO country code. */
  country?: string;
  /** Pathname of the page. */
  url?: string;
  device?: FlagDevice;
  /** Values forced for QA (`?intlayer_force=key:value`), never measured. */
  forced?: Readonly<Record<string, FlagValue>>;
};

/** Value served to a visitor, and the rule that chose it. */
export type FlagDecision = {
  value: FlagValue;
  /** Position of the rule in `rules`; absent for the value of the environment. */
  ruleIndex?: number;
  /** Key of the experiment that chose the value. */
  experiment?: string;
  /** Whether the visitor is in the control arm (first arm) of `experiment`. */
  isControl?: boolean;
  /** Whether the value was forced for QA. */
  isForced?: boolean;
};

/** Decisions for every flag, by key. */
export type FlagDecisions = Record<string, FlagDecision>;
