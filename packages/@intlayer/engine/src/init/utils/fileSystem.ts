import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import {
  basename,
  dirname,
  extname,
  join,
  relative,
  resolve,
  sep,
} from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { escapeRegExp } from '@intlayer/config/utils';
import { ALL_LOCALES } from '@intlayer/types/allLocales';
import fg from 'fast-glob';

/**
 * Helper to check if a file exists
 */
export const exists = async (rootDir: string, filePath: string) => {
  try {
    await access(join(rootDir, filePath));
    return true;
  } catch {
    return false;
  }
};

/**
 * Helper to read a file
 */
export const readFileFromRoot = async (rootDir: string, filePath: string) =>
  await readFile(join(rootDir, filePath), 'utf8');

/**
 * Helper to write a file
 */
export const writeFileToRoot = async (
  rootDir: string,
  filePath: string,
  content: string
) => await writeFile(join(rootDir, filePath), content, 'utf8');

/**
 * Helper to ensure a directory exists
 */
export const ensureDirectory = async (rootDir: string, dirPath: string) => {
  try {
    await mkdir(join(rootDir, dirPath), { recursive: true });
  } catch {
    // Directory already exists or could not be created
  }
};

/**
 * Pattern type for locale JSON file organisation.
 * - 'nested': files are at `{base}/{locale}/{key}.json`
 * - 'flat':   files are at `{base}/{locale}.json`
 */
export type JsonLocalePatternType = 'nested' | 'flat';

/**
 * Detected locale JSON file pattern and the corresponding source template.
 * `template` uses `${locale}` and `${key}` as literal placeholders (not JS
 * expressions) so it can be embedded directly in a template-literal string.
 */
export type JsonLocalePattern = {
  type: JsonLocalePatternType;
  /**
   * Source path template for syncJSON `source` option.
   * Example nested: `./locales/${locale}/${key}.json`
   * Example flat:   `./locales/${locale}.json`
   */
  template: string;
  /**
   * Detected locales in the directory.
   */
  locales: string[];
};

/**
 * Set of all known locale string values from the intlayer Locales registry
 * (e.g. `'en'`, `'fr'`, `'zh-TW'`).  Keyed by the exact locale string so
 * `.has()` lookups are O(1) and common short directory names (`src`, `lib`,
 * `app`, …) are not mistaken for locales.
 */
const ALL_LOCALE_VALUES = new Set<string>(Object.values(ALL_LOCALES));

/**
 * Returns true when `segment` matches a known BCP-47 locale identifier, e.g.
 * `en`, `fr`, `zh-TW`, `pt-BR`, `en-US`.
 */
const isLocaleSegment = (segment: string): boolean =>
  ALL_LOCALE_VALUES.has(segment);

/** JSON filenames that are never locale translation files. */
const KNOWN_CONFIG_FILENAMES = new Set([
  'package.json',
  'tsconfig.json',
  'jsconfig.json',
  'biome.json',
  'turbo.json',
  'lerna.json',
  'vercel.json',
  'netlify.json',
  'babel.config.json',
  'jest.config.json',
  'vitest.config.json',
  '.eslintrc.json',
  '.prettierrc.json',
]);

/** Scripts that can export messages (`messages/en.ts`). */
const SCRIPT_GLOB = '**/*.{ts,mts,js,mjs}';

/** Directories whose scripts named after a locale hold messages. */
const MESSAGE_DIRECTORY_EXPRESSION =
  /(?:^|\/)(?:i18n|intl|langs?|languages?|locales?|messages|translations?)\//;

const TYPE_DECLARATION_EXPRESSION = /\.d(?:\.\w+)?\.[cm]?ts$/;

/** Name of the script gathering those of its directory. */
const BARREL_NAME = 'index';

const getBaseName = (file: string): string => basename(file, extname(file));

/**
 * How locale files are organised: `{base}/{locale}/{key}.json` (nested) or
 * `{base}/{locale}.json` (flat), whatever their extension.
 *
 * @returns `null` when no file is named after a locale.
 */
const getLocalePattern = (files: string[]): JsonLocalePattern | null => {
  const localizedFiles = files.flatMap((file) => {
    const parts = file.split('/');
    const localeDirectory = parts.at(-2) ?? '';
    const baseName = getBaseName(file);

    return [
      // Nested: …/{locale}/{key}.json — parent directory is a locale code
      ...(parts.length >= 3 && isLocaleSegment(localeDirectory)
        ? [
            {
              file,
              type: 'nested' as const,
              locale: localeDirectory,
              basePath: parts.slice(0, -2).join('/'),
            },
          ]
        : []),
      // Flat: …/{locale}.json — filename (without extension) is a locale code
      ...(parts.length >= 2 && isLocaleSegment(baseName)
        ? [
            {
              file,
              type: 'flat' as const,
              locale: baseName,
              basePath: parts.slice(0, -1).join('/'),
            },
          ]
        : []),
    ];
  });

  if (localizedFiles.length === 0) return null;

  const nestedFiles = localizedFiles.filter(({ type }) => type === 'nested');
  const type: JsonLocalePatternType =
    nestedFiles.length * 2 >= localizedFiles.length ? 'nested' : 'flat';
  const matchingFiles = localizedFiles.filter((file) => file.type === type);

  const fileCounts = new Map<string, number>();

  for (const { basePath } of matchingFiles) {
    fileCounts.set(basePath, (fileCounts.get(basePath) ?? 0) + 1);
  }

  const [basePath] = [...fileCounts].sort(
    ([, firstCount], [, secondCount]) => secondCount - firstCount
  )[0]!;
  const baseFiles = matchingFiles
    .filter((matchingFile) => matchingFile.basePath === basePath)
    .map(({ file }) => file);
  const isBarrel = (file: string): boolean =>
    extname(file) !== '.json' && getBaseName(file) === BARREL_NAME;
  // One script by locale, in its own directory: `messages/en/index.ts`
  const isBarrelOnly = type === 'nested' && baseFiles.every(isBarrel);
  const extension = extname(
    baseFiles.find((file) => !isBarrel(file)) ?? baseFiles[0]!
  );
  // Literal ${locale} and ${key} — not evaluated here, used in template literals
  const fileTemplate =
    type === 'flat'
      ? '${locale}'
      : `\${locale}/${isBarrelOnly ? BARREL_NAME : '${key}'}`;

  return {
    type,
    template: `./${basePath}/${fileTemplate}${extension}`,
    locales: [...new Set(matchingFiles.map(({ locale }) => locale))],
  };
};

/** Scripts of the project that can hold messages, by path. */
const listMessageScripts = async (rootDir: string): Promise<string[]> => {
  const files = await fg(SCRIPT_GLOB, {
    cwd: rootDir,
    ignore: EXCLUDED_PATHS,
    onlyFiles: true,
  });

  return files.filter((file) => !TYPE_DECLARATION_EXPRESSION.test(file));
};

/**
 * Scans the project for the message files of a library, and determines whether
 * they are organised as `{base}/{locale}/{key}.json` (nested) or
 * `{base}/{locale}.json` (flat). Without JSON ones, the scripts exporting
 * messages (`messages/en.ts`) are searched. Returns the most likely source
 * template, or `null` when no locale file is found.
 *
 * The returned `template` contains `${locale}` and `${key}` as **literal**
 * placeholder strings so it can be embedded inside a JS template literal.
 */
export const detectJsonLocalePattern = async (
  rootDir: string
): Promise<JsonLocalePattern | null> => {
  const files = await fg('**/*.json', {
    cwd: rootDir,
    ignore: EXCLUDED_PATHS,
    absolute: false,
    onlyFiles: true,
  });
  const jsonPattern = getLocalePattern(
    files.filter((file) => !KNOWN_CONFIG_FILENAMES.has(basename(file)))
  );

  if (jsonPattern) return jsonPattern;

  const scripts = await listMessageScripts(rootDir);

  return getLocalePattern(
    scripts.filter((file) => MESSAGE_DIRECTORY_EXPRESSION.test(file))
  );
};

/**
 * Detected lingui catalog pattern. lingui stores one catalog file per locale
 * (default name `messages`), as `.po` (its default) or `.json`.
 */
export type LinguiCatalogPattern = {
  /** Which sync plugin should ingest the catalogs. */
  format: 'po' | 'json';
  /**
   * Source path template, with `${locale}` and `${key}` as literal
   * placeholders. The catalog filename (`messages`) is captured by `${key}` so
   * the produced intlayer dictionary key is `messages` — matching the fixed
   * `messages` namespace the lingui compat runtime reads from.
   * Example: `./src/locales/${locale}/${key}.po`.
   */
  template: string;
  /** Detected locales. */
  locales: string[];
};

/**
 * Scans the project for lingui catalog files (`{base}/{locale}/messages.po` or
 * `…/messages.json`, lingui's default layout) and derives the `syncPO` /
 * `syncJSON` `source` template.
 *
 * `.po` is preferred when present (lingui's default format). Returns `null`
 * when no lingui catalog is found, in which case the caller falls back to the
 * generic JSON detection.
 *
 * @param rootDir - Project root directory.
 */
export const detectLinguiCatalogPattern = async (
  rootDir: string
): Promise<LinguiCatalogPattern | null> => {
  // lingui's default catalog name is `messages`; match that basename for both
  // formats so the captured `${key}` is `messages`.
  const files = await fg(['**/messages.po', '**/messages.json'], {
    cwd: rootDir,
    ignore: EXCLUDED_PATHS,
    absolute: false,
    onlyFiles: true,
  });

  const basePathsByFormat: Record<'po' | 'json', string[]> = {
    po: [],
    json: [],
  };
  const localesByFormat: Record<'po' | 'json', Set<string>> = {
    po: new Set(),
    json: new Set(),
  };

  for (const file of files) {
    const parts = file.split('/');
    // Nested layout: …/{locale}/messages.{po,json} — parent dir is the locale.
    if (parts.length < 2) continue;

    const localeDir = parts[parts.length - 2] ?? '';
    if (!isLocaleSegment(localeDir)) continue;

    const extension = (file.endsWith('.po') ? 'po' : 'json') as 'po' | 'json';
    basePathsByFormat[extension].push(parts.slice(0, -2).join('/') || '.');
    localesByFormat[extension].add(localeDir);
  }

  // Prefer `.po` (lingui's default) when catalogs of both formats coexist.
  const format: 'po' | 'json' = basePathsByFormat.po.length > 0 ? 'po' : 'json';

  const basePaths = basePathsByFormat[format];
  if (basePaths.length === 0) return null;

  const counts = basePaths.reduce<Record<string, number>>(
    (accumulator, path) => {
      accumulator[path] = (accumulator[path] ?? 0) + 1;
      return accumulator;
    },
    {}
  );
  const topBasePath =
    Object.entries(counts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? '.';
  const prefix = topBasePath === '.' ? '.' : `./${topBasePath}`;

  return {
    format,
    template: `${prefix}/\${locale}/\${key}.${format}`,
    locales: Array.from(localesByFormat[format]),
  };
};

/**
 * The messages source template derived from a `next-intl` `i18n/request.ts`
 * file, ready to be used as a `syncJSON` `source` builder.
 */
export type NextIntlMessagesPattern = {
  /** `'flat'` (one file per locale) or `'nested'` (per-namespace files). */
  type: JsonLocalePatternType;
  /**
   * Source path template relative to the project root, with `${locale}` (and
   * `${key}` when nested) as literal placeholders, e.g. `./messages/${locale}.json`.
   */
  template: string;
};

/** Common locations of the `next-intl` request config, relative to the root. */
const NEXT_INTL_REQUEST_FILES = [
  'i18n/request.ts',
  'i18n/request.tsx',
  'i18n/request.js',
  'i18n/request.mjs',
  'src/i18n/request.ts',
  'src/i18n/request.tsx',
  'src/i18n/request.js',
  'src/i18n/request.mjs',
  'app/i18n/request.ts',
  'src/app/i18n/request.ts',
];

/**
 * Template of the scripts an import designates, as TypeScript resolves it:
 * without extension, with the one of the compiled file, or naming a directory
 * (`../messages/${locale}` stands for `messages/en/index.ts`).
 *
 * @returns `null` when no such script exists.
 */
const findScriptTemplate = async (
  rootDir: string,
  importTemplate: string
): Promise<string | null> => {
  const pathTemplate = importTemplate.replace(/\.[cm]?[jt]s$/, '');
  const getMatcher = (template: string): RegExp =>
    new RegExp(
      `^${template
        .split(/\$\{[^}]*\}/)
        .map(escapeRegExp)
        .join('[^/]+')}\\.\\w+$`
    );
  const scripts = await listMessageScripts(rootDir);
  const findScript = (template: string): string | undefined =>
    scripts.find((file) => getMatcher(template).test(file));

  const script = findScript(pathTemplate);

  if (script) return `${pathTemplate}${extname(script)}`;

  const directoryTemplate = pathTemplate.replace(/\/index$/, '');
  const barrel = findScript(`${directoryTemplate}/${BARREL_NAME}`);

  if (!barrel) return null;

  // The barrel gathers a script by namespace: those hold the messages
  const namespaceScript = scripts.find(
    (file) =>
      getMatcher(`${directoryTemplate}/\${key}`).test(file) &&
      getBaseName(file) !== BARREL_NAME
  );

  return namespaceScript
    ? `${directoryTemplate}/\${key}${extname(namespaceScript)}`
    : `${directoryTemplate}/${BARREL_NAME}${extname(barrel)}`;
};

/** Routing options of next-intl that Intlayer reads from its own config. */
const NEXT_INTL_ROUTING_OPTIONS = ['pathnames', 'localePrefix'] as const;

/**
 * Lists the options of the `next-intl` routing file (`i18n/routing.ts`) that
 * the adapter ignores, and that decide the URLs of the app.
 *
 * @param rootDir - Project root directory.
 */
export const detectNextIntlRoutingOptions = async (
  rootDir: string
): Promise<string[]> => {
  for (const directory of ['i18n', 'src/i18n']) {
    for (const extension of ['ts', 'tsx', 'js', 'mjs']) {
      const routingFile = `${directory}/routing.${extension}`;

      if (!(await exists(rootDir, routingFile))) continue;

      const content = await readFileFromRoot(rootDir, routingFile);

      return NEXT_INTL_ROUTING_OPTIONS.filter((option) =>
        new RegExp(`\\b${option}\\s*[:,}]`).test(content)
      );
    }
  }

  return [];
};

/**
 * Derives the messages source template from a `next-intl` `i18n/request.ts`
 * file, which is the authoritative location of the messages path in a next-intl
 * project (e.g. `messages: (await import(\`../messages/${locale}.json\`)).default`).
 *
 * Reading it removes the ambiguity of globbing the file system and yields the
 * exact `source` template for `syncJSON`. When the resulting template has no
 * `${key}` segment (the common single-file-per-locale layout, where top-level
 * keys are namespaces), `syncJSON` `splitKeys` auto-detection turns each
 * top-level key into its own dictionary.
 *
 * Returns `null` when no request file is found, the messages import cannot be
 * parsed, or the path is not project-root-relative (e.g. uses a TS path alias).
 *
 * @param rootDir - Project root directory.
 */
export const detectNextIntlMessagesPattern = async (
  rootDir: string
): Promise<NextIntlMessagesPattern | null> => {
  for (const requestFile of NEXT_INTL_REQUEST_FILES) {
    if (!(await exists(rootDir, requestFile))) continue;

    const content = await readFileFromRoot(rootDir, requestFile);

    // Capture the template-literal path of the messages dynamic import, e.g.
    // import(`../messages/${locale}.json`) → `../messages/${locale}.json`.
    const importMatch = content.match(
      /import\(\s*`([^`]*\$\{\s*locale\s*\}[^`]*)`/
    );

    const importPath = importMatch?.[1];
    if (!importPath) continue;

    // Only relative imports can be resolved against the file system; path
    // aliases (e.g. `@/messages/...`) are skipped in favour of glob detection.
    if (!importPath.startsWith('.')) continue;

    // Resolve the import (relative to the request file) back to a
    // project-root-relative template. The `${locale}` / `${key}` placeholders
    // are kept literal — path utilities treat them as ordinary segments.
    const requestDir = dirname(resolve(rootDir, requestFile));
    const absoluteTemplate = resolve(requestDir, importPath);
    const relativeTemplate = relative(rootDir, absoluteTemplate)
      .split(sep)
      .join('/');

    const messagesTemplate = relativeTemplate.endsWith('.json')
      ? relativeTemplate
      : await findScriptTemplate(rootDir, relativeTemplate);

    if (!messagesTemplate) continue;

    const template = messagesTemplate.startsWith('.')
      ? messagesTemplate
      : `./${messagesTemplate}`;

    const type: JsonLocalePatternType =
      template.includes('${key}') || template.includes('${namespace}')
        ? 'nested'
        : 'flat';

    return { type, template };
  }

  return null;
};
