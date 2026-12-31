import type { Pathnames } from 'next-i18next';

/** A parameter of a route pattern: `[name]`, or `[...name]` for a catch-all. */
type RouteParameter = { name: string; isCatchAll: boolean };

/**
 * A parsed route pattern. `literals` surround the parameters: `literals[n]`
 * precedes `parameters[n]`, and the last one ends the route.
 */
type RoutePattern = {
  literals: string[];
  parameters: RouteParameter[];
  expression: RegExp;
};

type ParameterValues = Record<string, string>;

/** An internal route and its translation in one language. */
type RouteTranslation = { internal: string; localized: string };

const routePatterns = new Map<string, RoutePattern>();

const escapeForRegExp = (text: string): string =>
  text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');

/** Parses a route pattern (`/blog/[slug]`) once and caches it. */
const parsePattern = (pattern: string): RoutePattern => {
  const known = routePatterns.get(pattern);
  if (known) return known;

  const literals: string[] = [];
  const parameters: RouteParameter[] = [];
  let source = '';
  let literalStart = 0;

  for (const { 0: segment, 1: name = '', index } of pattern.matchAll(
    /\[([^\]]+)\]/g
  )) {
    const isCatchAll = name.startsWith('...');
    const literal = pattern.slice(literalStart, index);

    literals.push(literal);
    parameters.push({ name: isCatchAll ? name.slice(3) : name, isCatchAll });
    source += `${escapeForRegExp(literal)}(${isCatchAll ? '.+' : '[^/]+'})`;
    literalStart = index + segment.length;
  }

  const ending = pattern.slice(literalStart);
  const routePattern: RoutePattern = {
    literals: [...literals, ending],
    parameters,
    expression: new RegExp(`^${source}${escapeForRegExp(ending)}$`),
  };

  routePatterns.set(pattern, routePattern);
  return routePattern;
};

/** Decoded `path` without trailing slash; malformed escapes stay literal. */
const toComparablePath = (path: string): string => {
  let decodedPath = path;
  try {
    decodedPath = decodeURI(path);
  } catch {
    // Compared as written.
  }
  return decodedPath.length > 1 && decodedPath.endsWith('/')
    ? decodedPath.slice(0, -1)
    : decodedPath;
};

/** Writes parameter values into a route pattern. */
const buildPath = (pattern: string, values: ParameterValues): string => {
  const { literals, parameters } = parsePattern(pattern);

  return literals
    .map((literal, index) => {
      const parameter = parameters[index];
      return literal + ((parameter && values[parameter.name]) ?? '');
    })
    .join('');
};

/** Static routes come first, then parameters, then catch-alls. */
const getSpecificity = (pattern: string): number => {
  const { parameters } = parsePattern(pattern);
  if (parameters.length === 0) return 0;
  return parameters.some(({ isCatchAll }) => isCatchAll) ? 2 : 1;
};

const sortedRoutes = new WeakMap<Pathnames, string[]>();

/** Internal routes of `pathnames`, the most specific ones first. */
const getSortedRoutes = (pathnames: Pathnames): string[] => {
  let routes = sortedRoutes.get(pathnames);

  if (!routes) {
    routes = Object.keys(pathnames).sort(
      (first, second) => getSpecificity(first) - getSpecificity(second)
    );
    sortedRoutes.set(pathnames, routes);
  }

  return routes;
};

/**
 * Moves a path from one side of its route translation to the other, or
 * returns `undefined` when no translated route matches it.
 */
const translatePath = (
  path: string,
  language: string,
  pathnames: Pathnames | undefined,
  from: keyof RouteTranslation,
  to: keyof RouteTranslation
): string | undefined => {
  if (!pathnames) return undefined;

  const comparablePath = toComparablePath(path);

  for (const internal of getSortedRoutes(pathnames)) {
    const localized = pathnames[internal]?.[language];
    if (!localized) continue;

    const route: RouteTranslation = { internal, localized };
    const { expression, parameters } = parsePattern(route[from]);
    const values = expression.exec(comparablePath)?.slice(1);

    if (values) {
      return buildPath(
        route[to],
        Object.fromEntries(
          parameters.map(({ name }, index) => [name, values[index] ?? ''])
        )
      );
    }
  }

  return undefined;
};

/**
 * The internal route of a public path in `language` (`/kontakt` →
 * `/contact`), or `undefined` when it is not a translated route.
 */
export const toInternalPath = (
  path: string,
  language: string,
  pathnames: Pathnames | undefined
): string | undefined =>
  translatePath(path, language, pathnames, 'localized', 'internal');

/**
 * The public path in `language` of an internal route (`/contact` →
 * `/kontakt`); unchanged without a translation.
 */
export const toLocalizedPath = (
  path: string,
  language: string,
  pathnames: Pathnames | undefined
): string =>
  translatePath(path, language, pathnames, 'internal', 'localized') ?? path;

/** Parameters of a pattern in a comparable form, whatever their order. */
const getParameterSignature = (pattern: string): string =>
  parsePattern(pattern)
    .parameters.map(({ name, isCatchAll }) => `${isCatchAll}:${name}`)
    .sort()
    .join();

/** @throws When a pattern is relative or has an optional catch-all. */
const assertSupportedPattern = (pattern: string): void => {
  if (!pattern.startsWith('/')) {
    throw new Error(
      `next-i18next: the pathname "${pattern}" is relative, add a leading slash`
    );
  }
  if (pattern.includes('[[')) {
    throw new Error(
      `next-i18next: the pathname "${pattern}" has an optional catch-all segment, which cannot be translated`
    );
  }
};

/**
 * Throws for a `pathnames` entry that is not absolute, uses an optional
 * catch-all, or whose translation uses other parameters than its route.
 */
export const validatePathnames = (pathnames: Pathnames): void => {
  for (const [internal, translations] of Object.entries(pathnames)) {
    assertSupportedPattern(internal);

    for (const [language, localized] of Object.entries(translations)) {
      assertSupportedPattern(localized);

      if (
        getParameterSignature(localized) !== getParameterSignature(internal)
      ) {
        throw new Error(
          `next-i18next: the "${language}" pathname "${localized}" and its route "${internal}" have different parameters`
        );
      }
    }
  }
};
