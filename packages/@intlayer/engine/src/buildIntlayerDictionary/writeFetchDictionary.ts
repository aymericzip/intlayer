import { mkdir } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { OUTPUT_FORMAT } from '@intlayer/config/defaultValues';
import { colorizePath } from '@intlayer/config/logger';
import {
  assertPathWithin,
  normalizePath,
  parallelize,
} from '@intlayer/config/utils';
import { LIVE_ROUTE_PREFIX } from '@intlayer/core/live';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getPathHash } from '../utils/getPathHash';
import { writeFileIfChanged } from '../writeFileIfChanged';
import type { LocalizedDictionaryOutput } from './writeDynamicDictionary';

/**
 * Local identifier of the dynamic loader backing a nest target's fallback.
 * Hashed so any dictionary key yields a valid identifier.
 */
const dynamicLoaderIdentifier = (key: string): string =>
  `_dyn${getPathHash(key)}`;

/**
 * Expression resolving the build-time loader map of a dictionary. A function in
 * ESM, where the fallback is imported lazily: it is only needed when the live
 * request fails, so it stays out of the entry's static graph. Otherwise the
 * bundler evaluates (and the preload plugin starts downloading) the fallback
 * chunk of every fetch dictionary on page load.
 */
const resolveFallbackLoaders = (
  identifier: string,
  format: 'cjs' | 'esm'
): string => (format === 'esm' ? `(await ${identifier}())` : identifier);

/**
 * Relative import prefix from one directory to another, starting with `.`.
 *
 * @example
 * toRelativeImportPrefix('/app/.intlayer/fetch', '/app/.intlayer/config'); // '../config'
 */
const toRelativeImportPrefix = (
  fromDirectory: string,
  toDirectory: string
): string => {
  const relativePath = normalizePath(relative(fromDirectory, toDirectory));

  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/**
 * Template literal of the live route of a dictionary. Without
 * `liveContent.url`, it resolves on the origin of the page.
 */
const liveDictionaryURL = (key: string, locale: string): string =>
  `\`\${liveContent.url ?? ''}${LIVE_ROUTE_PREFIX}/dictionaries/${key}/${locale}\``;

/**
 * Declares whether the live route can be requested, read by every loader of an
 * entry point: a server has no page origin to resolve a relative URL on, so it
 * needs `liveContent.url`. `document` tells browsers from every server runtime
 * (Node.js, Bun, Deno, edge workers).
 *
 * The request must be skipped, not left to fail: Next.js 15 never releases its
 * fetch cache lock on an invalid URL, which hangs the next page it prerenders.
 */
const LIVE_REACHABLE_DECLARATION =
  `// Without \`liveContent.url\`, only a page can resolve the live route\n` +
  `const isLiveReachable = Boolean(liveContent?.url) || typeof document !== 'undefined';\n`;

/**
 * Fetches one dictionary for a locale from the Live Content server (`intlayer live`), falling back
 * to its own build-time dynamic chunk when the request is skipped (see
 * {@link LIVE_REACHABLE_DECLARATION}), fails or answers an error status (a
 * server without the live route answers a 404 page).
 *
 * `fallbackLoader` must be the loader of `key` itself — a nest target falling
 * back to its consumer's chunk would attach the wrong content.
 */
const buildLiveFetchExpression = (
  key: string,
  locale: string,
  fallbackLoader: string,
  format: 'cjs' | 'esm'
): string =>
  `(async () => {\n` +
  `      try {\n` +
  `        const res = isLiveReachable && (await fetch(${liveDictionaryURL(key, locale)}));\n` +
  `        if (!res.ok) throw new Error(res.statusText);\n` +
  `        return await res.json();\n` +
  `      } catch {\n` +
  `        return ${resolveFallbackLoaders(fallbackLoader, format)}['${locale}']();\n` +
  `      }\n` +
  `    })()`;

/**
 * Generates the live (fetch-mode) entry point of a dictionary.
 *
 * When the dictionary references others through `nest()`, those are fetched
 * live alongside it and attached as `nestedDictionaries`, so a remote edit to a
 * nested dictionary propagates through the reference instead of resolving
 * against the build-time snapshot.
 *
 * @param key - The dictionary key.
 * @param locales - Locales to emit a loader for.
 * @param relativePrefix - Relative path to the dynamic dictionaries directory.
 * @param format - Output module format.
 * @param nestedKeys - Keys referenced through `nest()`, transitively.
 * @param configurationPrefix - Relative path to the built configuration
 * directory, which holds `liveContent`.
 */
export const generateDictionaryEntryPoint = (
  key: string,
  locales: string[],
  relativePrefix: string,
  format: 'cjs' | 'esm' = 'esm',
  nestedKeys: string[] = [],
  configurationPrefix = '../config'
): string => {
  const extension = format === 'cjs' ? 'cjs' : 'mjs';
  // Sorted on a copy: `locales` is the configuration's own array, which the
  // built configuration and the server render read in the declared order
  const sortedLocales = [...locales].sort((a, b) =>
    String(a).localeCompare(String(b))
  );
  const sortedNestedKeys = [...nestedKeys].sort((a, b) => a.localeCompare(b));

  const localeEntries = sortedLocales
    .map((locale) => {
      if (sortedNestedKeys.length === 0) {
        return (
          `  '${locale}': async () => {\n` +
          `    try {\n` +
          `      const res = isLiveReachable && (await fetch(${liveDictionaryURL(key, locale)}));\n` +
          `      if (!res.ok) throw new Error(res.statusText);\n` +
          `      return await res.json();\n` +
          `    } catch {\n` +
          `      return ${resolveFallbackLoaders('dynContent', format)}['${locale}']();\n` +
          `    }\n` +
          `  }`
        );
      }

      const nestedFetches = sortedNestedKeys
        .map((nestedKey) =>
          buildLiveFetchExpression(
            nestedKey,
            locale,
            dynamicLoaderIdentifier(nestedKey),
            format
          )
        )
        .join(',\n    ');

      const attachedEntries = sortedNestedKeys
        .map((nestedKey, index) => `'${nestedKey}': _nested[${index}]`)
        .join(', ');

      return (
        `  '${locale}': async () => {\n` +
        `    const [_dictionary, ..._nested] = await Promise.all([\n` +
        `    ${buildLiveFetchExpression(key, locale, 'dynContent', format)},\n` +
        `    ${nestedFetches}\n` +
        `    ]);\n` +
        `    return { ..._dictionary, nestedDictionaries: { ${attachedEntries} } };\n` +
        `  }`
      );
    })
    .join(',\n');

  // Each nest target falls back to its own dynamic chunk when the live request
  // fails, so a failure never attaches the consumer's content under its key.
  const nestedImports = sortedNestedKeys
    .map((nestedKey) =>
      format === 'esm'
        ? `const ${dynamicLoaderIdentifier(nestedKey)} = () => import('${relativePrefix}/${nestedKey}.${extension}').then((module) => module.default);`
        : `const ${dynamicLoaderIdentifier(nestedKey)} = require('${relativePrefix}/${nestedKey}.${extension}');`
    )
    .join('\n');

  if (format === 'esm') {
    return (
      `import { liveContent } from '${configurationPrefix}/configuration.${extension}';\n` +
      `const dynContent = () => import('${relativePrefix}/${key}.${extension}').then((module) => module.default);\n` +
      `${nestedImports}\n` +
      `${LIVE_REACHABLE_DECLARATION}\n` +
      `const content = {\n${localeEntries}\n};\n\n` +
      `export default content;\n`
    );
  }
  return (
    `const { liveContent } = require('${configurationPrefix}/configuration.${extension}');\n` +
    `const dynContent = require('${relativePrefix}/${key}.${extension}');\n` +
    `${nestedImports}\n` +
    `${LIVE_REACHABLE_DECLARATION}\n` +
    `module.exports = {\n${localeEntries}\n};\n`
  );
};

/**
 * Write the localized dictionaries to the dictionariesDir
 * @param mergedDictionaries - The merged dictionaries
 * @param configuration - The configuration
 * @returns The final dictionaries
 *
 * @example
 * ```ts
 * const unmergedDictionaries = await writeUnmergedDictionaries(dictionaries);
 * const finalDictionaries = await writeFinalDictionaries(unmergedDictionaries);
 * console.log(finalDictionaries);
 *
 * // .intlayer/fetch_dictionary/home.mjs
 * // .intlayer/fetch_dictionary/home.cjs
 * ```
 */
export const writeFetchDictionary = async (
  dynamicDictionaries: LocalizedDictionaryOutput,
  configuration: IntlayerConfig,
  formats: ('cjs' | 'esm')[] = OUTPUT_FORMAT,
  nestedDictionaryGraph: Map<string, Set<string>> = new Map()
): Promise<LocalizedDictionaryOutput> => {
  const { fetchDictionariesDir, dynamicDictionariesDir, configDir } =
    configuration.system;
  const { locales } = configuration.internationalization;

  const relativePrefix = toRelativeImportPrefix(
    fetchDictionariesDir,
    dynamicDictionariesDir
  );
  const configurationPrefix = toRelativeImportPrefix(
    fetchDictionariesDir,
    configDir
  );

  await mkdir(resolve(fetchDictionariesDir), { recursive: true });

  const resultDictionariesPaths: LocalizedDictionaryOutput = {};

  // Write entry points for each dictionary in parallel
  await parallelize(Object.entries(dynamicDictionaries), async ([key]) => {
    if (key === 'undefined') return;

    await parallelize(formats, async (format) => {
      const extension = format === 'cjs' ? 'cjs' : 'mjs';
      const content = generateDictionaryEntryPoint(
        key,
        locales,
        relativePrefix,
        format,
        [...(nestedDictionaryGraph.get(key) ?? [])],
        configurationPrefix
      );

      const fetchEntryPath = resolve(
        fetchDictionariesDir,
        `${key}.${extension}`
      );
      assertPathWithin(fetchEntryPath, fetchDictionariesDir);

      await writeFileIfChanged(fetchEntryPath, content).catch((err) => {
        console.error(
          `Error creating fetch ${colorizePath(fetchEntryPath)}:`,
          err
        );
      });
    });
  });

  return resultDictionariesPaths;
};
