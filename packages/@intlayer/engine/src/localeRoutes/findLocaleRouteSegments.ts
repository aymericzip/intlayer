import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { FileRouter, RouteConvention, RouteSource } from './fileRouters';

/** A route segment holding the locale. */
export type FoundLocaleSegment = {
  /** As written in the routes: `{-$locale}`, `[[locale]]`, `:locale?`. */
  segment: string;
  /** Route parameter: `locale`. */
  param: string;
  /** Whether URLs without it match too. */
  isOptional: boolean;
  /** File declaring it, from the project root, with `/` separators. */
  filePath: string;
};

/** Locale segments declared by the routes of a project. */
export type LocaleRoutesScan = {
  /** First route source found, the one messages point to. */
  source: RouteSource;
  segments: FoundLocaleSegment[];
};

/** Route parameters taken for the locale. */
export const LOCALE_PARAMS: readonly string[] = [
  'locale',
  'lang',
  'language',
  'lng',
];

/** Depth of route groups and pathless layouts searched for the locale segment. */
const MAX_DEPTH = 4;

type SegmentMatcher = (
  segment: string,
  filePath: string
) => FoundLocaleSegment | undefined;

const createSegmentMatcher =
  (
    convention: RouteConvention,
    localeParams: ReadonlySet<string>,
    baseDir: string
  ): SegmentMatcher =>
  (segment, filePath) => {
    for (const { pattern, isOptional } of convention.segments) {
      const param = pattern.exec(segment)?.groups?.param;

      if (param && localeParams.has(param.toLowerCase())) {
        return {
          segment,
          param,
          isOptional,
          filePath: normalizePath(relative(baseDir, filePath)),
        };
      }
    }

    return undefined;
  };

/**
 * First URL segment of a route file or directory name, `undefined` when it
 * adds none (route groups, pathless layouts).
 */
const getUrlSegment = (
  name: string,
  isDirectory: boolean,
  convention: RouteConvention
): string | undefined => {
  const baseName = isDirectory ? name : name.replace(/\.[^.]+$/, '');
  const segments = convention.isFlat ? baseName.split('.') : [baseName];

  return segments.find((segment) => !convention.transparentName?.test(segment));
};

const findInDirectory = (
  directory: string,
  convention: RouteConvention,
  matchSegment: SegmentMatcher,
  depth = 0
): FoundLocaleSegment[] =>
  readdirSync(directory, { withFileTypes: true })
    // Sorted: the first segment found is the one reported
    .sort((entryA, entryB) => (entryA.name < entryB.name ? -1 : 1))
    .flatMap((entry) => {
      if (
        entry.name.startsWith('.') ||
        convention.ignoredName?.test(entry.name)
      ) {
        return [];
      }

      const entryPath = join(directory, entry.name);
      const isDirectory = entry.isDirectory();
      const urlSegment = getUrlSegment(entry.name, isDirectory, convention);

      if (urlSegment === undefined) {
        return isDirectory && convention.isNested && depth < MAX_DEPTH
          ? findInDirectory(entryPath, convention, matchSegment, depth + 1)
          : [];
      }

      return matchSegment(urlSegment, entryPath) ?? [];
    });

/** Route paths in the string literals of a route config file: `route(':locale?/about', …)`. */
const findInFile = (
  filePath: string,
  convention: RouteConvention,
  matchSegment: SegmentMatcher
): FoundLocaleSegment[] =>
  [...readFileSync(filePath, 'utf8').matchAll(/(["'`])([^"'`\n]*)\1/g)].flatMap(
    ([, , literal = '']) => {
      const urlSegment = literal
        .split('/')
        .find(
          (segment) =>
            segment !== '' && !convention.transparentName?.test(segment)
        );

      return urlSegment ? (matchSegment(urlSegment, filePath) ?? []) : [];
    }
  );

/**
 * Locale segments declared by the routes of the project in `baseDir`, found
 * at the root of its routes or under route groups and pathless layouts.
 * `undefined` when the router declares no route in files there.
 *
 * @param localeParams - Route parameters taken for the locale.
 */
export const findLocaleRouteSegments = (
  baseDir: string,
  router: FileRouter,
  localeParams: readonly string[] = LOCALE_PARAMS
): LocaleRoutesScan | undefined => {
  const sources = router.sources.filter(
    ({ path, markerPath }) =>
      existsSync(join(baseDir, path)) &&
      (!markerPath || existsSync(join(baseDir, markerPath)))
  );
  const [firstSource] = sources;

  if (!firstSource) return undefined;

  const localeParamSet = new Set(
    localeParams.map((param) => param.toLowerCase())
  );

  const segments = sources.flatMap(({ path, kind, convention }) => {
    const matchSegment = createSegmentMatcher(
      convention,
      localeParamSet,
      baseDir
    );

    try {
      return kind === 'file'
        ? findInFile(join(baseDir, path), convention, matchSegment)
        : findInDirectory(join(baseDir, path), convention, matchSegment);
    } catch {
      return [];
    }
  });

  return { source: firstSource, segments };
};
