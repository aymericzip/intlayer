import type {
  ExperimentRuleDeclaration,
  ExperimentsConfig,
  FlagAudience,
  FlagContext,
  FlagDecision,
  FlagDecisions,
  FlagDefinition,
  FlagDefinitions,
  FlagExperimentArm,
  FlagRule,
  FlagValue,
  FlagValues,
} from '@intlayer/types/flag';

/** Number of buckets a visitor is spread on (0.01 % steps). */
export const FLAG_BUCKET_COUNT = 10_000;

/**
 * FNV-1a 32-bit hash: small and stable across runtimes, so the server and the
 * browser put a visitor in the same bucket. Not for cryptographic use.
 *
 * @param input - String to hash.
 * @returns An unsigned 32-bit integer.
 */
export const hashFlagString = (input: string): number => {
  let hash = 0x811c9dc5;

  for (let index = 0; index < input.length; index++) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return hash >>> 0;
};

/**
 * Finalizer of MurmurHash3: spreads every input bit over the whole hash.
 * FNV-1a alone keeps the buckets of some salts correlated, which would tie the
 * arms of two experiments together.
 *
 * @param hash - Unsigned 32-bit integer.
 * @returns An unsigned 32-bit integer.
 */
const mixHash = (hash: number): number => {
  let mixed = hash ^ (hash >>> 16);

  mixed = Math.imul(mixed, 0x85ebca6b);
  mixed ^= mixed >>> 13;
  mixed = Math.imul(mixed, 0xc2b2ae35);
  mixed ^= mixed >>> 16;

  return mixed >>> 0;
};

/**
 * Stable bucket of a visitor for a salt, in `[0, FLAG_BUCKET_COUNT)`.
 *
 * @param visitorId - Anonymous id of the visitor.
 * @param salt - Separates the buckets of two rules or two experiments.
 *
 * @example
 * getBucket('visitor-1', 'new-checkout'); // same number on every call
 */
export const getBucket = (visitorId: string, salt: string): number =>
  mixHash(hashFlagString(`${salt}:${visitorId}`)) % FLAG_BUCKET_COUNT;

/**
 * Whether `pathname` matches `pattern`, where `*` matches any run of
 * characters.
 *
 * @param pattern - Pattern such as `/blog/*`.
 * @param pathname - Pathname of the page.
 */
const matchesUrlPattern = (pattern: string, pathname: string): boolean => {
  const [firstPart = '', ...otherParts] = pattern.split('*');

  if (otherParts.length === 0) return pattern === pathname;
  if (!pathname.startsWith(firstPart)) return false;

  let position = firstPart.length;

  for (const [partIndex, part] of otherParts.entries()) {
    const isLastPart = partIndex === otherParts.length - 1;

    if (isLastPart) {
      // The suffix must not overlap what the previous parts matched
      return (
        part === '' ||
        (pathname.length - part.length >= position && pathname.endsWith(part))
      );
    }

    const partPosition = pathname.indexOf(part, position);

    if (partPosition === -1) return false;

    position = partPosition + part.length;
  }

  return true;
};

/**
 * Whether the visitor belongs to the audience. A criterion the context cannot
 * answer (no locale known, for instance) does not match.
 *
 * @param audience - Audience of a rule; `undefined` matches everyone.
 * @param context - Visitor.
 */
export const matchesFlagAudience = (
  audience: FlagAudience | undefined,
  context: FlagContext
): boolean => {
  if (!audience) return true;

  const { locales, countries, urlPatterns, devices } = audience;

  if (locales?.length) {
    const locale = context.locale?.toLowerCase();

    if (
      !locale ||
      !locales.some((listedLocale) => {
        const normalizedLocale = listedLocale.toLowerCase();

        return (
          locale === normalizedLocale ||
          locale.startsWith(`${normalizedLocale}-`)
        );
      })
    ) {
      return false;
    }
  }

  if (countries?.length) {
    const country = context.country?.toUpperCase();

    if (
      !country ||
      !countries.some(
        (listedCountry) => listedCountry.toUpperCase() === country
      )
    ) {
      return false;
    }
  }

  if (urlPatterns?.length) {
    const { url } = context;

    if (!url || !urlPatterns.some((pattern) => matchesUrlPattern(pattern, url)))
      return false;
  }

  if (devices?.length && (!context.device || !devices.includes(context.device)))
    return false;

  return true;
};

/**
 * Arm of the bucket, spread on the cumulated weights.
 *
 * @param arms - Arms of the experiment.
 * @param bucket - Bucket of the visitor.
 */
const pickArm = (
  arms: readonly FlagExperimentArm[],
  bucket: number
): { arm: FlagExperimentArm; armIndex: number } | undefined => {
  const totalWeight = arms.reduce(
    (sum, arm) => sum + Math.max(arm.weight ?? 1, 0),
    0
  );
  const target = (bucket / FLAG_BUCKET_COUNT) * totalWeight;

  let cumulatedWeight = 0;

  for (const [armIndex, arm] of arms.entries()) {
    cumulatedWeight += Math.max(arm.weight ?? 1, 0);

    if (target < cumulatedWeight) return { arm, armIndex };
  }

  const lastArm = arms.at(-1);

  return lastArm ? { arm: lastArm, armIndex: arms.length - 1 } : undefined;
};

/**
 * Value served to a visitor: the first rule that applies, else `value`, the
 * value of the environment. Pure: the server and the browser decide alike.
 *
 * Without `visitorId`, rollouts and experiments are skipped (a build or a
 * script still gets an answer).
 *
 * @param key - Key of the flag (salt of its rollouts).
 * @param value - Value of the environment.
 * @param definition - Rules of the flag.
 * @param context - Visitor.
 *
 * @example
 * evaluateFlag('new-checkout', false, { rules: [{ kind: 'rollout', percentage: 20, value: true }] }, { visitorId });
 */
export const evaluateFlag = (
  key: string,
  value: FlagValue,
  definition: FlagDefinition | undefined,
  context: FlagContext
): FlagDecision => {
  const forcedValue = context.forced?.[key];

  if (forcedValue !== undefined && typeof forcedValue === typeof value) {
    return { value: forcedValue, isForced: true };
  }

  for (const [ruleIndex, rule] of (definition?.rules ?? []).entries()) {
    if (rule.kind === 'target') {
      if (matchesFlagAudience(rule.when, context)) {
        return { value: rule.value, ruleIndex };
      }
      continue;
    }

    const { visitorId } = context;

    if (!visitorId || !matchesFlagAudience(rule.when, context)) continue;

    if (rule.kind === 'rollout') {
      const threshold = (rule.percentage / 100) * FLAG_BUCKET_COUNT;

      if (getBucket(visitorId, `${key}:${rule.id ?? ruleIndex}`) < threshold) {
        return { value: rule.value, ruleIndex };
      }
      continue;
    }

    const allocation = ((rule.allocation ?? 100) / 100) * FLAG_BUCKET_COUNT;

    if (getBucket(visitorId, `${rule.experiment}:allocation`) >= allocation) {
      continue;
    }

    const picked = pickArm(rule.arms, getBucket(visitorId, rule.experiment));

    if (!picked) continue;

    const { arm, armIndex } = picked;

    return {
      value: arm.value,
      ruleIndex,
      experiment: rule.experiment,
      isControl: armIndex === 0,
    };
  }

  return { value };
};

/**
 * Decisions for every flag of `values`.
 *
 * @param values - Values of the environment, by key.
 * @param definitions - Rules of the flags that have any.
 * @param context - Visitor.
 */
export const evaluateFlags = (
  values: FlagValues,
  definitions: FlagDefinitions | undefined,
  context: FlagContext
): FlagDecisions => {
  const decisions: FlagDecisions = {};

  for (const [key, value] of Object.entries(values)) {
    decisions[key] = evaluateFlag(key, value, definitions?.[key], context);
  }

  return decisions;
};

/**
 * Variant a flag value serves on the content it drives: the value itself for
 * a string flag (`'default'` serves the default entry), the flag key for
 * `true`. `undefined` when the default entry is served.
 *
 * @param key - Key of the flag.
 * @param value - Value decided for the visitor.
 */
export const getFlagContentVariant = (
  key: string,
  value: FlagValue | undefined
): string | undefined => {
  if (value === true) return key;
  if (typeof value === 'string' && value !== '' && value !== 'default') {
    return value;
  }

  return undefined;
};

/**
 * Key of the flag driving each dictionary, from the definitions.
 *
 * @param definitions - Definitions of the flags.
 */
export const getDictionaryFlagKeys = (
  definitions: FlagDefinitions | undefined
): Map<string, string> => getContentFlagKeys(definitions, 'dictionaries');

/**
 * Key of the flag driving each database table, from the definitions.
 *
 * @param definitions - Definitions of the flags.
 */
export const getTableFlagKeys = (
  definitions: FlagDefinitions | undefined
): Map<string, string> => getContentFlagKeys(definitions, 'tables');

/**
 * Key of the flag driving each dictionary or table.
 *
 * @param definitions - Definitions of the flags.
 * @param field - `dictionaries` or `tables`.
 */
const getContentFlagKeys = (
  definitions: FlagDefinitions | undefined,
  field: 'dictionaries' | 'tables'
): Map<string, string> => {
  const contentFlagKeys = new Map<string, string>();

  for (const [flagKey, definition] of Object.entries(definitions ?? {})) {
    for (const name of definition.content?.[field] ?? []) {
      contentFlagKeys.set(name, flagKey);
    }
  }

  return contentFlagKeys;
};

/**
 * Runtime rule of a declared rule:
 * - a rollout gets its position as `id`, so the rules the CMS places before
 *   it never move its visitors;
 * - an experiment rule without `experiment` is named after its experiment.
 *
 * @param rule - Rule of `experiments.<key>.rules`.
 * @param position - Position of the rule among the declared rules of its flag.
 * @param experimentKey - Key of the experiment declaring the rule.
 */
const toFlagRule = (
  rule: ExperimentRuleDeclaration,
  position: number,
  experimentKey: string
): FlagRule => {
  if (rule.kind === 'rollout') return { id: String(position), ...rule };
  if (rule.kind === 'experiment') {
    return { ...rule, experiment: rule.experiment ?? experimentKey };
  }

  return rule;
};

/**
 * Definitions of the flags that experiments give rules or content: what the
 * runtime needs beyond the values. The experiments of one flag apply in their
 * declaration order.
 *
 * @param experiments - The `experiments` of the configuration.
 */
export const buildFlagDefinitions = (
  experiments: ExperimentsConfig | undefined
): FlagDefinitions => {
  const definitions: FlagDefinitions = {};

  for (const [experimentKey, experiment] of Object.entries(experiments ?? {})) {
    const definition: FlagDefinition = definitions[experiment.flag] ?? {};

    if (experiment.rules?.length) {
      const previousRules = definition.rules ?? [];

      definition.rules = [
        ...previousRules,
        ...experiment.rules.map((rule, ruleIndex) =>
          toFlagRule(rule, previousRules.length + ruleIndex, experimentKey)
        ),
      ];
    }
    if (experiment.dictionaries?.length) {
      definition.content = {
        ...definition.content,
        dictionaries: [
          ...(definition.content?.dictionaries ?? []),
          ...experiment.dictionaries,
        ],
      };
    }
    if (experiment.database?.length) {
      definition.content = {
        ...definition.content,
        tables: [...(definition.content?.tables ?? []), ...experiment.database],
      };
    }

    if (definition.rules || definition.content) {
      definitions[experiment.flag] = definition;
    }
  }

  return definitions;
};
