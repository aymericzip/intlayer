import { escapeRegExp } from '@intlayer/config/utils';
import fg from 'fast-glob';

/** Part of a path segment. */
type PatternToken =
  | { type: 'literal'; value: string }
  /** `*` or `?` */
  | { type: 'wildcard'; value: '*' | '?' }
  /** `[a-z]` */
  | { type: 'characterClass'; value: string }
  /** `{{key}}` */
  | { type: 'variable'; name: string };

/** Segment matching any number of directories. */
const GLOBSTAR = '**';

const TOKEN_EXPRESSION = /\{\{\s*(\w+)\s*\}\}|\*+|\?|\[[^\]/]+\]/g;

const VARIABLE_EXPRESSION = /\{\{\s*(\w+)\s*\}\}/g;

/** Variables whose value spans several segments. */
const DIRECTORY_VARIABLES: ReadonlySet<string> = new Set(['componentDirPath']);

/**
 * Names of the `{{variable}}` placeholders of a pattern.
 *
 * @example
 * getPatternVariables('/locales/{{locale}}/{{key}}.json'); // ['locale', 'key']
 */
export const getPatternVariables = (pattern: string): string[] =>
  [...pattern.matchAll(VARIABLE_EXPRESSION)].map(([, name]) => name!);

/**
 * Splits a segment into literals, wildcards and variables. A segment made of
 * brackets only is a literal: `[locale]` is a route folder of Next.js.
 */
const tokenizeSegment = (segment: string): PatternToken[] => {
  if (/^\[.*\]$/.test(segment)) return [{ type: 'literal', value: segment }];

  const tokens: PatternToken[] = [];
  let lastIndex = 0;

  const pushLiteral = (value: string) => {
    if (value) tokens.push({ type: 'literal', value });
  };

  for (const match of segment.matchAll(TOKEN_EXPRESSION)) {
    const [text, variableName] = match;

    pushLiteral(segment.slice(lastIndex, match.index));
    lastIndex = match.index + text.length;

    if (variableName) tokens.push({ type: 'variable', name: variableName });
    else if (text.startsWith('['))
      tokens.push({ type: 'characterClass', value: text });
    else tokens.push({ type: 'wildcard', value: text === '?' ? '?' : '*' });
  }

  pushLiteral(segment.slice(lastIndex));

  return tokens;
};

/**
 * Expands the `{a,b}` alternatives of a pattern, `{{variable}}` left as is.
 *
 * @example
 * expandBraces('src/*.{ts,tsx}'); // ['src/*.ts', 'src/*.tsx']
 */
export const expandBraces = (pattern: string): string[] => {
  const match = /(?<!\{)\{([^{}]*,[^{}]*)\}(?!\})/.exec(pattern);

  if (!match) return [pattern];

  const before = pattern.slice(0, match.index);
  const after = pattern.slice(match.index + match[0].length);

  return match[1]!
    .split(',')
    .flatMap((alternative) => expandBraces(before + alternative + after));
};

/**
 * How precise a pattern is, most significant criterion first: literal
 * segments, literal characters, then fewer `**`, then fewer wildcards and
 * variables.
 */
export type Specificity = readonly [
  literalSegments: number,
  literalCharacters: number,
  globstars: number,
  wildcards: number,
];

/** A brace-free glob, whose `{{variable}}` placeholders are captured. */
export type PathPattern = {
  /** Pattern, from the project root. */
  source: string;
  expression: RegExp;
  specificity: Specificity;
};

const removeLeadingDot = (pattern: string): string =>
  pattern.replace(/^(?:\.\/)+/, '');

const getSpecificity = (segments: string[]): Specificity => {
  let literalSegments = 0;
  let literalCharacters = 0;
  let globstars = 0;
  let wildcards = 0;

  for (const segment of segments) {
    if (segment === GLOBSTAR) {
      globstars++;
      wildcards++;
      continue;
    }

    const tokens = tokenizeSegment(segment);
    const literals = tokens.filter(({ type }) => type === 'literal');

    if (literals.length === tokens.length) literalSegments++;

    wildcards += tokens.length - literals.length;

    for (const token of literals) {
      if (token.type === 'literal') literalCharacters += token.value.length;
    }
  }

  return [literalSegments, literalCharacters, -globstars, -wildcards];
};

/**
 * Compares the precision of two patterns: positive when the first one is the
 * most precise, 0 when they are equally precise.
 */
export const compareSpecificity = (
  first: Specificity,
  second: Specificity
): number => {
  for (const [index, value] of first.entries()) {
    const difference = value - second[index]!;

    if (difference !== 0) return difference;
  }

  return 0;
};

const getTokenExpression = (
  token: PatternToken,
  capturedVariables: Set<string>
): string => {
  switch (token.type) {
    case 'literal':
      return escapeRegExp(token.value);
    case 'wildcard':
      return token.value === '?' ? '[^/]' : '[^/]*';
    case 'characterClass':
      return token.value.replace(/^\[!/, '[^').replaceAll('\\', '\\\\');
    case 'variable': {
      // The same variable has the same value everywhere in the path
      if (capturedVariables.has(token.name)) return `\\k<${token.name}>`;

      capturedVariables.add(token.name);

      return DIRECTORY_VARIABLES.has(token.name)
        ? `(?<${token.name}>.+?)`
        : `(?<${token.name}>[^/]+?)`;
    }
  }
};

/**
 * Compiles a brace-free glob. `{{variable}}` matches one path segment or a
 * part of it, and is captured under its name.
 */
export const compilePathPattern = (pattern: string): PathPattern => {
  const source = removeLeadingDot(pattern);
  const segments = source.split('/').filter(Boolean);
  const capturedVariables = new Set<string>();

  const expression = segments
    .map((segment, index) => {
      const isLast = index === segments.length - 1;

      if (segment === GLOBSTAR) return isLast ? '.+' : '(?:[^/]+/)*';

      const segmentExpression = tokenizeSegment(segment)
        .map((token) => getTokenExpression(token, capturedVariables))
        .join('');

      return isLast ? segmentExpression : `${segmentExpression}/`;
    })
    .join('');

  return {
    source,
    expression: new RegExp(`^${expression}$`),
    specificity: getSpecificity(segments),
  };
};

/**
 * Matches a path against a pattern.
 *
 * @param relativePath - Path from the project root, with `/` separators.
 * @returns The value of each variable, or `undefined` without a match.
 */
export const matchPathPattern = (
  relativePath: string,
  pattern: PathPattern
): Record<string, string> | undefined => {
  const match = pattern.expression.exec(relativePath);

  return match ? { ...match.groups } : undefined;
};

/**
 * Most precise of the patterns a path matches.
 *
 * @param relativePath - Path from the project root, with `/` separators.
 */
export const findMostSpecificMatch = <Pattern extends PathPattern>(
  relativePath: string,
  patterns: readonly Pattern[]
): Pattern | undefined => {
  let bestMatch: Pattern | undefined;

  for (const pattern of patterns) {
    if (!pattern.expression.test(relativePath)) continue;

    if (
      !bestMatch ||
      compareSpecificity(pattern.specificity, bestMatch.specificity) > 0
    ) {
      bestMatch = pattern;
    }
  }

  return bestMatch;
};

/**
 * Pattern handed to `fast-glob` to list the files a {@link PathPattern} may
 * match: variables become wildcards, and the characters of the literals that
 * are glob syntax (`(marketing)`, `[locale]`) are escaped.
 */
export const toGlob = (pattern: string): string =>
  removeLeadingDot(pattern)
    .split('/')
    .map((segment) => {
      if (segment === GLOBSTAR) return segment;

      return tokenizeSegment(segment)
        .map((token) => {
          if (token.type === 'literal') return fg.escapePath(token.value);
          if (token.type === 'variable') {
            return DIRECTORY_VARIABLES.has(token.name) ? GLOBSTAR : '*';
          }

          return token.value;
        })
        .join('');
    })
    .join('/');

/**
 * Directory a pattern starts from, before its first wildcard or variable.
 *
 * @example
 * getStaticDirectory('src/i18n/{{locale}}/*.json'); // 'src/i18n'
 */
export const getStaticDirectory = (pattern: string): string => {
  const segments = removeLeadingDot(pattern).split('/');
  const firstDynamicIndex = segments.findIndex(
    (segment) =>
      segment === GLOBSTAR ||
      tokenizeSegment(segment).some(({ type }) => type !== 'literal')
  );

  return segments
    .slice(0, firstDynamicIndex === -1 ? -1 : firstDynamicIndex)
    .join('/');
};

/**
 * Pattern of the directories holding the files of a pattern.
 *
 * @example
 * getDirectoryPattern('src/**\/*.tsx'); // 'src/**'
 */
export const getDirectoryPattern = (pattern: string): string => {
  const segments = removeLeadingDot(pattern).split('/');

  return (segments.at(-1) === GLOBSTAR ? segments : segments.slice(0, -1)).join(
    '/'
  );
};

/**
 * Joins a relative path to a pattern of directories, resolving `./` and `../`.
 *
 * @example
 * joinPattern('src/**', './{{locale}}/{{key}}.json');
 * // 'src/**\/{{locale}}/{{key}}.json'
 */
export const joinPattern = (
  directoryPattern: string,
  relativePath: string
): string => {
  const segments = directoryPattern.split('/').filter(Boolean);

  for (const segment of relativePath.split('/')) {
    if (segment === '' || segment === '.') continue;

    // The parent of any depth of directories is still any depth
    if (segment === '..' && segments.at(-1) === GLOBSTAR) continue;

    if (segment === '..' && segments.length > 0 && segments.at(-1) !== '..') {
      segments.pop();
    } else {
      segments.push(segment);
    }
  }

  return segments.join('/');
};

/**
 * Path another pattern gives for the same wildcards and variables: the
 * French file of an English one, for instance.
 *
 * @example
 * transposePath('src/a/en/hero.json', 'src/**\/en/{{key}}.json', 'src/**\/fr/{{key}}.json');
 * // 'src/a/fr/hero.json'
 * @returns `undefined` when the patterns do not have the same wildcards.
 */
export const transposePath = (
  relativePath: string,
  fromPattern: string,
  toPattern: string
): string | undefined => {
  // Wildcards are named by position, so that they are captured too
  const getSegments = (pattern: string) => {
    let wildcardCount = 0;

    return pattern
      .split('/')
      .filter(Boolean)
      .map((segment) =>
        segment === GLOBSTAR
          ? { globstar: `globstar${wildcardCount++}` }
          : {
              tokens: tokenizeSegment(segment).map((token) =>
                token.type === 'wildcard' || token.type === 'characterClass'
                  ? {
                      type: 'variable' as const,
                      name: `wildcard${wildcardCount++}`,
                    }
                  : token
              ),
            }
      );
  };

  const fromSegments = getSegments(fromPattern);
  const capturedVariables = new Set<string>();
  const expression = fromSegments
    .map((segment, index) => {
      const separator = index === fromSegments.length - 1 ? '' : '/';

      return segment.globstar
        ? `(?<${segment.globstar}>(?:[^/]+/)*)`
        : `${segment
            .tokens!.map((token) =>
              getTokenExpression(token, capturedVariables)
            )
            .join('')}${separator}`;
    })
    .join('');

  const match = new RegExp(`^${expression}$`).exec(relativePath);

  if (!match) return undefined;

  // No groups at all when both paths are literal
  const values = match.groups ?? {};

  const toSegments = getSegments(toPattern);
  let transposedPath = '';

  for (const [index, segment] of toSegments.entries()) {
    if (segment.globstar) {
      if (values[segment.globstar] === undefined) return undefined;
      transposedPath += values[segment.globstar];
      continue;
    }

    for (const token of segment.tokens!) {
      const value =
        token.type === 'variable'
          ? values[token.name]
          : token.type === 'literal'
            ? token.value
            : undefined;

      if (value === undefined) return undefined;
      transposedPath += value;
    }

    if (index < toSegments.length - 1) transposedPath += '/';
  }

  return transposedPath;
};
