import type { Pathnames } from 'next-i18next';

/** A route pattern compiled to a matcher plus its parameter names. */
type CompiledPattern = { expression: RegExp; parameterNames: string[] };

/** Matches `[param]` and `[...param]` segments of a route pattern. */
const PARAMETER_SEGMENT = /\[(\.\.\.)?([^\]]+)\]/g;

const compiledPatterns = new Map<string, CompiledPattern>();

/** Compiles a route pattern (`/blog/[slug]`) once and caches it. */
const compilePattern = (pattern: string): CompiledPattern => {
  const cached = compiledPatterns.get(pattern);
  if (cached) return cached;

  const parameterNames: string[] = [];
  const source = pattern
    .split(/(\[\.\.\.[^\]]+\]|\[[^\]]+\])/)
    .map((segment) => {
      const parameter = segment.match(/^\[(\.\.\.)?([^\]]+)\]$/);

      if (!parameter) return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      parameterNames.push(parameter[2]!);
      return parameter[1] ? '(.+)' : '([^/]+)';
    })
    .join('');
  const compiled = { expression: new RegExp(`^${source}$`), parameterNames };

  compiledPatterns.set(pattern, compiled);
  return compiled;
};

/** Parameters of `path` under `pattern`, or `undefined` when it does not match. */
const matchPattern = (
  pattern: string,
  path: string
): Record<string, string> | undefined => {
  const { expression, parameterNames } = compilePattern(pattern);

  let decodedPath = path;
  try {
    decodedPath = decodeURI(path);
  } catch {
    // Malformed escapes remain literal, as they do upstream.
  }
  if (decodedPath.length > 1) decodedPath = decodedPath.replace(/\/$/, '');

  const match = decodedPath.match(expression);
  if (!match) return undefined;

  return Object.fromEntries(
    parameterNames.map((name, index) => [name, match[index + 1]!])
  );
};

/** Writes `parameters` into a route pattern. */
const fillPattern = (
  pattern: string,
  parameters: Record<string, string>
): string =>
  pattern.replace(
    /\[(?:\.\.\.)?([^\]]+)\]/g,
    (_match, name: string) => parameters[name] ?? ''
  );

/** Match static routes before parameters and catch-all segments. */
const routePriority = (pattern: string): number =>
  pattern.includes('[...') ? 2 : pattern.includes('[') ? 1 : 0;

const orderedRoutes = new WeakMap<Pathnames, string[]>();

/** Internal routes of `pathnames`, static ones first. */
const getOrderedRoutes = (pathnames: Pathnames): string[] => {
  const cached = orderedRoutes.get(pathnames);
  if (cached) return cached;

  const routes = Object.keys(pathnames).sort(
    (first, second) => routePriority(first) - routePriority(second)
  );
  orderedRoutes.set(pathnames, routes);
  return routes;
};

/**
 * The internal route of a public path in `language` (`/kontakt` →
 * `/contact`), or `undefined` when it is not a translated route.
 */
export const toInternalPath = (
  path: string,
  language: string,
  pathnames: Pathnames | undefined
): string | undefined => {
  if (!pathnames) return undefined;

  for (const internal of getOrderedRoutes(pathnames)) {
    const localized = pathnames[internal]?.[language];
    if (!localized) continue;

    const parameters = matchPattern(localized, path);
    if (parameters) return fillPattern(internal, parameters);
  }

  return undefined;
};

/**
 * The public path in `language` of an internal route (`/contact` →
 * `/kontakt`); unchanged without a translation.
 */
export const toLocalizedPath = (
  path: string,
  language: string,
  pathnames: Pathnames | undefined
): string => {
  if (!pathnames) return path;

  for (const internal of getOrderedRoutes(pathnames)) {
    const localized = pathnames[internal]?.[language];
    if (!localized) continue;

    const parameters = matchPattern(internal, path);
    if (parameters) return fillPattern(localized, parameters);
  }

  return path;
};

/**
 * Throws for a `pathnames` entry that is not absolute, uses an optional
 * catch-all, or whose translation uses other parameters than its route.
 */
export const validatePathnames = (pathnames: Pathnames): void => {
  const getParameterSignature = (pattern: string): string =>
    [...pattern.matchAll(PARAMETER_SEGMENT)]
      .map((match) => `${match[1] ?? ''}${match[2]}`)
      .sort()
      .join(',');

  for (const internal of Object.keys(pathnames)) {
    for (const [language, localized] of Object.entries(pathnames[internal]!)) {
      for (const pattern of [internal, localized]) {
        if (pattern.includes('[[')) {
          throw new Error(
            `next-i18next: optional catch-all segments ([[...param]]) are not supported in pathnames ('${pattern}')`
          );
        }
        if (!pattern.startsWith('/')) {
          throw new Error(
            `next-i18next: pathnames must start with '/' ('${pattern}')`
          );
        }
      }

      if (
        getParameterSignature(internal) !== getParameterSignature(localized)
      ) {
        throw new Error(
          `next-i18next: pathnames['${internal}'].${language} ('${localized}') must use the same params as '${internal}'`
        );
      }
    }
  }
};
