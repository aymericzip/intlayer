import type { ContentPath, ContentRule } from '@intlayer/types/contentRule';
import { FILE_EXTENSIONS } from '../defaultValues/content';

/** What precedes the format of a content declaration: `hero.content.ts`. */
export const DEFAULT_DECLARATION_SUFFIX = '.content';

/** Formats a content declaration can be written in: `.ts`, `.md`… */
export const DECLARATION_FORMATS: string[] = FILE_EXTENSIONS.map((extension) =>
  extension.slice(DEFAULT_DECLARATION_SUFFIX.length)
);

/**
 * `.i18n` in `./{{fileName}}.i18n.ts`. A path ending with a single message
 * format (`./{{key}}.messages.json`) designates message files instead.
 */
const SUFFIX_EXPRESSION =
  /[^/](\.[A-Za-z][\w-]*)\.(?:[cm]?[jt]s|[jt]sx|mdx?|ya?ml|\{\{\s*format\s*\}\}|\*|\{(?=[\w,]*\b(?:[cm]?[jt]s|[jt]sx|mdx?|ya?ml)\b)[\w,]+\})$/;

/** A glob covering the components of the whole project: `**\/*`, `**\/*.tsx`. */
const WHOLE_PROJECT_EXPRESSION = /^(?:\.?\/)?\*\*(?:\/\*(?:\.[^/]+)?)?$/;

/** A glob covering the declarations of the whole project: `**\/*.i18n.ts`. */
const WHOLE_PROJECT_CONTENT_EXPRESSION = /^(?:\.?\/)?\*\*\/\*\.[^/]+$/;

type PathFunction = Extract<ContentPath, (...parameters: never[]) => unknown>;

/** Each variable of a path replaced by its placeholder. */
const PLACEHOLDERS = new Proxy({} as Parameters<PathFunction>[0], {
  get: (_target, name) => `{{${String(name)}}}`,
});

/**
 * Suffix of the content declarations a path designates, `undefined` for the
 * path of message files, or without a suffix (`./{{fileName}}.ts`).
 */
export const getPathDeclarationSuffix = (path: unknown): string | undefined => {
  let template = path;

  if (typeof path === 'function') {
    try {
      template = (path as PathFunction)(PLACEHOLDERS);
    } catch {
      // Needs real values: resolved, and reported when invalid, with its rule
      return undefined;
    }

    // An asynchronous path cannot be awaited here
    if (template instanceof Promise) {
      template.catch(() => undefined);

      return undefined;
    }
  }

  return typeof template === 'string'
    ? SUFFIX_EXPRESSION.exec(template)?.[1]
    : undefined;
};

/** Suffixes of the `content` and `fill` paths of a rule. */
const getRuleSuffixes = ({ content, fill }: ContentRule): string[] =>
  [
    content,
    ...(typeof fill === 'object' && fill !== null
      ? Object.values(fill)
      : [fill]),
  ].flatMap((path) => getPathDeclarationSuffix(path) ?? []);

/** Whether a rule covers the project, and not some of its directories only. */
const isWholeProjectRule = ({ code, content }: ContentRule): boolean => {
  if (code === undefined) {
    return (
      typeof content === 'string' &&
      WHOLE_PROJECT_CONTENT_EXPRESSION.test(content)
    );
  }

  // A function names directories from the project root
  return [code]
    .flat()
    .some(
      (pattern) =>
        typeof pattern === 'string' && WHOLE_PROJECT_EXPRESSION.test(pattern)
    );
};

const suffixesByRules = new WeakMap<readonly ContentRule[], string[]>();

/**
 * Suffixes of the content declarations of a project, read from the paths of
 * its rules. The first one is the default: `.content`, unless a rule covering
 * the whole project sets another one, which replaces it.
 *
 * @example
 * getDeclarationSuffixes([]); // ['.content']
 * getDeclarationSuffixes([
 *   { code: '**\/*', content: './{{componentName}}.i18n.ts' },
 * ]); // ['.i18n']
 * getDeclarationSuffixes([
 *   { code: 'src/shop/**', content: './{{componentName}}.i18n.ts' },
 * ]); // ['.content', '.i18n']
 */
export const getDeclarationSuffixes = (
  rules: readonly ContentRule[] = []
): string[] => {
  const cachedSuffixes = suffixesByRules.get(rules);

  if (cachedSuffixes) return cachedSuffixes;

  // As for the rules themselves, the last of two equally precise ones applies
  const projectSuffix = rules
    .filter(isWholeProjectRule)
    .map(({ content }) => getPathDeclarationSuffix(content))
    .findLast((suffix) => suffix !== undefined);
  const suffixes = [
    ...new Set([
      projectSuffix ?? DEFAULT_DECLARATION_SUFFIX,
      ...rules.flatMap(getRuleSuffixes),
    ]),
  ];

  suffixesByRules.set(rules, suffixes);

  return suffixes;
};

/**
 * Extensions of the content declarations of a project, those of the default
 * suffix first.
 *
 * @example
 * getDeclarationExtensions(configuration.content.rules);
 * // ['.content.ts', '.content.js', …]
 */
export const getDeclarationExtensions = (
  rules?: readonly ContentRule[]
): string[] =>
  getDeclarationSuffixes(rules).flatMap((suffix) =>
    DECLARATION_FORMATS.map((format) => `${suffix}${format}`)
  );

/**
 * Whether a file is named as a content declaration of the project, wherever
 * it is.
 *
 * @param filePath - Absolute or relative path, or file name.
 */
export const hasDeclarationExtension = (
  filePath: string,
  rules?: readonly ContentRule[]
): boolean =>
  getDeclarationExtensions(rules).some((extension) =>
    filePath.endsWith(extension)
  );
