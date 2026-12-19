import { extname } from 'node:path';
import type { ParserPlugin } from '@babel/parser';

/** TypeScript extensions where `<T>` is a generic or a type assertion, never JSX. */
const NON_JSX_TYPESCRIPT_EXTENSIONS = new Set(['.ts', '.mts', '.cts']);

const TYPESCRIPT_EXTENSIONS = new Set([
  ...NON_JSX_TYPESCRIPT_EXTENSIONS,
  '.tsx',
]);

/**
 * Decorator syntax of Angular, Lit and MobX classes. The legacy grammar is the
 * only one accepting parameter decorators (`constructor(@Inject(TOKEN) token)`).
 */
const DECORATOR_PLUGINS: ParserPlugin[] = [
  'decorators-legacy',
  'decoratorAutoAccessors',
];

/** Comments and whitespace a file starts with. */
const LEADING_COMMENTS_REGEX = /^(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/;

/** Whether a JavaScript file opts into Flow (`// @flow` before any code). */
const isFlowFile = (code: string): boolean =>
  /@flow\b/.test(LEADING_COMMENTS_REGEX.exec(code)?.[0] ?? '');

/**
 * Babel parser plugins for a source file. `.ts` files are parsed without
 * `jsx`, which would read `<T>(value: T) => value` as an unclosed element;
 * JavaScript marked `// @flow` with the Flow grammar, which TypeScript's
 * rejects (`?string`, `{| exact |}`).
 *
 * @param code - Source of the file, to detect its Flow pragma.
 */
export const getParserPlugins = (
  filePath?: string,
  code?: string
): ParserPlugin[] => {
  if (filePath && NON_JSX_TYPESCRIPT_EXTENSIONS.has(extname(filePath)))
    return ['typescript', ...DECORATOR_PLUGINS];

  if (
    code &&
    !TYPESCRIPT_EXTENSIONS.has(extname(filePath ?? '')) &&
    isFlowFile(code)
  )
    return ['jsx', 'flow', ...DECORATOR_PLUGINS];

  return ['jsx', 'typescript', ...DECORATOR_PLUGINS];
};
