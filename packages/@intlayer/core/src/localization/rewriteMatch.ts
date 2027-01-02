import type {
  RewriteObject,
  RewriteRules,
  RoutingConfig,
} from '@intlayer/types/config';

/**
 * Converts the route parameters of a pattern to the internal syntax:
 * `[slug]` → `:slug`, `[...slug]` → `:slug+`, `[[...slug]]` → `:slug*`,
 * `[[slug]]` → `:slug?`.
 */
const normalizePattern = (pattern: string): string => {
  const normalizedPattern = pattern.replace(
    /\[(\[)?(\.{3})?([^\]]+)\]\]?/g,
    (_match, optional?: string, catchAll?: string, name?: string) =>
      `:${name}${catchAll ? (optional ? '*' : '+') : optional ? '?' : ''}`
  );

  return normalizedPattern.startsWith('/')
    ? normalizedPattern
    : `/${normalizedPattern}`;
};

/**
 * Rules normalized from the legacy format, by configuration object: URLs are
 * localized link by link, always from the same configuration.
 */
const normalizedRulesCache = new WeakMap<object, RewriteRules>();

/**
 * Normalizes legacy Record format or extracts specialized rules from RewriteObject.
 *
 * Idempotent: already-normalized rules are handed back untouched, so a caller
 * holding resolved rules can pass them on without re-normalizing.
 */
export const getRewriteRules = <
  const Context extends keyof RewriteObject = 'url',
>(
  rewrite: RoutingConfig['rewrite'] | RewriteRules,
  context: Context = 'url' as Context
): RewriteRules | undefined => {
  if (
    !rewrite ||
    (process.env.INTLAYER_ROUTING_REWRITE_RULES &&
      process.env.INTLAYER_ROUTING_REWRITE_RULES === 'false')
  )
    return undefined;

  if (Array.isArray((rewrite as RewriteRules).rules)) {
    return rewrite as RewriteRules;
  }

  if ('url' in rewrite) {
    return (rewrite as RewriteObject)[context];
  }

  let normalizedRules = normalizedRulesCache.get(rewrite);

  if (!normalizedRules) {
    normalizedRules = {
      rules: Object.entries(
        rewrite as Record<string, Record<string, string | undefined>>
      ).map(([canonical, localized]) => ({
        canonical: normalizePattern(canonical),
        localized: Object.fromEntries(
          Object.entries(localized).flatMap(([locale, pattern]) =>
            pattern ? [[locale, normalizePattern(pattern)]] : []
          )
        ),
      })),
    };
    normalizedRulesCache.set(rewrite, normalizedRules);
  }

  return normalizedRules;
};

/** A pattern ready to be matched. */
type CompiledPattern = {
  regex: RegExp;
  /**
   * Literal text every matching path starts with. Comparing it first spares the
   * regex of the many rules a path has nothing in common with.
   */
  literalPrefix: string;
};

/**
 * Compiled patterns. Patterns come from the finite set of rewrite
 * rules, while URL localization runs per link, so compiling once pays off.
 * The regexes have no `g` flag, so sharing them is stateless.
 */
const compiledPatternCache = new Map<string, CompiledPattern>();

/** A route parameter, with its leading slash and its modifier. */
const PARAMETER_PATTERN = /(\/?):([^/\\*+?]+)([*+?]?)/g;

/** A route parameter, or a character with a meaning in a regex. */
const PARAMETER_OR_SPECIAL_CHARACTER_PATTERN = new RegExp(
  `${PARAMETER_PATTERN.source}|[.*+?^\${}()|[\\]\\\\]`,
  'g'
);

/** Regex of a route parameter, by modifier. An optional one takes its slash. */
const toParameterRegex = (slash: string, modifier: string): string => {
  if (modifier === '*') return slash ? '(?:/(.*))?' : '(.*)';
  if (modifier === '?') return slash ? '(?:/([^/]+))?' : '([^/]*)';

  return `${slash}${modifier === '+' ? '(.+)' : '([^/]+)'}`;
};

/**
 * Converts normalized pattern to Regex.
 * Internal syntax supports:
 * - :param -> ([^/]+) (one segment)
 * - :param* -> (.*) (zero or more segments)
 * - :param+ -> (.+) (one or more segments)
 * - :param? -> ([^/]*) (zero or one segment)
 *
 * Everything else is literal: the `.` of `/sitemap.html` only matches a dot.
 */
const compilePattern = (pattern: string): CompiledPattern => {
  const cachedPattern = compiledPatternCache.get(pattern);

  if (cachedPattern) return cachedPattern;

  // Paths are matched without their trailing slash
  const path = pattern.replace(/(.)\/$/, '$1');

  const regexString = path.replace(
    PARAMETER_OR_SPECIAL_CHARACTER_PATTERN,
    (match, slash: string, name: string | undefined, modifier: string) =>
      name === undefined ? `\\${match}` : toParameterRegex(slash, modifier)
  );

  const compiledPattern: CompiledPattern = {
    regex: new RegExp(`^${regexString}$`),
    // Without its slash: `/docs/:path*` also matches `/docs`
    literalPrefix: path.split(':', 1)[0]!.replace(/\/$/, ''),
  };
  compiledPatternCache.set(pattern, compiledPattern);

  return compiledPattern;
};

/** Names of the parameters of a pattern, in order. */
const getParameterNames = (pattern: string): string[] =>
  Array.from(pattern.matchAll(PARAMETER_PATTERN), ([, , name]) => name!);

/**
 * Replaces the route parameters of a pattern with the values extracted from
 * another one.
 *
 * Values go to the parameter of the same name, as a locale can order them
 * differently (`/:category/:id` → `/:id/:category`), or to the one at the same
 * position when the two patterns do not name the same parameters.
 *
 * @param pattern - The pattern to fill.
 * @param params - Values of the parameters of `sourcePattern`, in order.
 * @param sourcePattern - The pattern the values were extracted with.
 */
export const fillPath = (
  pattern: string,
  params: string[],
  sourcePattern: string
): string => {
  const sourceNames =
    params.length > 1 ? getParameterNames(sourcePattern) : undefined;
  const isMatchedByName =
    sourceNames !== undefined &&
    getParameterNames(pattern).every((name) => sourceNames.includes(name));
  let index = 0;

  return (
    pattern
      .replace(PARAMETER_PATTERN, (_match, slash: string, name: string) => {
        const position = isMatchedByName ? sourceNames.indexOf(name) : index++;

        return `${slash}${params[position] ?? ''}`;
      })
      .replace(/\/+/g, '/')
      .replace(/\/$/, '') || '/'
  );
};

/**
 * Extract values from a URL based on a pattern.
 */
export const extractParams = (
  url: string,
  pattern: string
): string[] | null => {
  const { regex, literalPrefix } = compilePattern(pattern);

  if (!url.startsWith(literalPrefix)) return null;

  const match = url.match(regex);
  return match ? match.slice(1) : null;
};
