import { mkdir, readFile } from 'node:fs/promises';
import { basename, extname, join, relative } from 'node:path';
import { kebabCaseToCamelCase, normalizePath } from '@intlayer/config/utils';
import {
  getDomainOrigin,
  getRewriteRules,
  isLocaleExclusiveOnDomain,
  normalizeBasePath,
} from '@intlayer/core/localization';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig, RoutingConfig } from '@intlayer/types/config';
import { getDatabaseFunctionsSpecifier } from '../createDictionaryEntryPoint/writeDatabaseEntries';
import {
  getDatabaseExports,
  groupDatabaseFunctions,
  listDatabaseFunctions,
} from '../databaseFunctions/databaseFunctions';
import type { DatabaseFunctionDeclaration } from '../databaseFunctions/readDatabaseFunctions';
import { getPathHash } from '../utils';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { formatDatabaseRegistry } from './formatDatabaseRegistry';
import { listTypeFiles } from './listTypeFiles';
import { zodToTsString } from './zodToTsString';

export { zodToTsString } from './zodToTsString';

export const getTypeName = (key: string): string =>
  `${kebabCaseToCamelCase(key)}Content`;

/** Returns lines like: [Locales.FRENCH]: 1; */
const formatLocales = (locales: Locale[]) =>
  locales.map((locale) => `    "${locale}": 1;`).join('\n');

/**
 * Serializes the `url` rewrite rules as a type literal, so `getLocalizedPath`
 * and `getLocalizedUrl` can resolve a canonical path to its localized literal at
 * the type level. Returns an empty string when the project declares no rewrite —
 * the consuming types then localize every path to itself.
 *
 * Rules are emitted in their normalized form (`:param`, no locale prefix), which
 * is exactly what the runtime matches against.
 */
export const formatRewriteRules = (
  rewrite: RoutingConfig['rewrite']
): string => {
  const rewriteRules = getRewriteRules(rewrite, 'url');

  if (!rewriteRules?.rules?.length) return '';

  const formattedRules = rewriteRules.rules
    .map(({ canonical, localized }) => {
      const formattedLocalized = Object.entries(localized)
        .filter(([, pattern]) => typeof pattern === 'string')
        .map(([locale, pattern]) => `'${locale}': '${pattern}'`)
        .join('; ');

      return `'${canonical}': { ${formattedLocalized} }`;
    })
    .join('; ');

  return `; rewrite: { ${formattedRules} }`;
};

/**
 * Serializes the normalized `routing.basePath` as a type literal, so the
 * localization helpers can tell it from a locale segment at the type level.
 * Returns an empty string when the project declares none.
 */
export const formatBasePath = (basePath: RoutingConfig['basePath']): string => {
  const normalizedBasePath = normalizeBasePath(basePath);

  return normalizedBasePath ? `; basePath: '${normalizedBasePath}'` : '';
};

/**
 * Serializes the `routing.domains` map as a type literal, so `getLocalizedUrl`
 * and `getLocalizedPath` can resolve the origin of a locale — and the
 * suppression of its path prefix — at the type level. Returns an empty string
 * when the project maps no locale to a domain.
 *
 * Each entry carries the two facts the consuming types need, both computed with
 * the very helpers the runtime uses:
 * - `origin`: the normalized origin ({@link getDomainOrigin}), prepended to the
 *   localized path when the target locale lives on another domain.
 * - `exclusive`: whether the locale is the only one on that hostname
 *   ({@link isLocaleExclusiveOnDomain}), in which case the domain identifies the
 *   locale and no path prefix is emitted.
 */
export const formatDomains = (domains: RoutingConfig['domains']): string => {
  const domainEntries = Object.entries(domains ?? {}).filter(
    ([, domain]) => typeof domain === 'string' && domain.length > 0
  ) as [string, string][];

  if (!domainEntries.length) return '';

  const formattedDomains = domainEntries
    .map(
      ([locale, domain]) =>
        `'${locale}': { origin: '${getDomainOrigin(domain)}'; exclusive: ${isLocaleExclusiveOnDomain(locale, domains)} }`
    )
    .join('; ');

  return `; domains: { ${formattedDomains} }`;
};

/** Name of the module augmentation file, in `system.moduleAugmentationDir`. */
const MODULE_AUGMENTATION_FILE_NAME = 'intlayer.d.ts';

/** TypeScript source extensions, dropped from a type import specifier. */
const TYPESCRIPT_EXTENSION_REGEX = /\.(?:ts|tsx)$/;

/** Specifier of a file in a type: without TypeScript extension. */
const getTypeSpecifier = (filePath: string, fromDir: string): string =>
  getDatabaseFunctionsSpecifier(filePath, fromDir)
    .replace(TYPESCRIPT_EXTENSION_REGEX, '')
    .replace(/\.mts$/, '.mjs')
    .replace(/\.cts$/, '.cjs');

/**
 * `__DatabaseFunctionsRegistry` block: the functions of the `.db` files, by key
 * then by name. Type only: the files are never imported at runtime from here.
 */
const formatDatabaseFunctionsRegistryInterface = (
  databaseFunctions: DatabaseFunctionDeclaration[],
  moduleAugmentationDir: string
): string => {
  const keys = [...groupDatabaseFunctions(databaseFunctions)].map(
    ([key, functionsOfKey]) => {
      const functionTypes = functionsOfKey.map(
        ({ name, filePath }) =>
          `      ${name}: typeof import(${JSON.stringify(
            getTypeSpecifier(filePath, moduleAugmentationDir)
          )}).${name};\n`
      );

      return `    ${key}: {\n${functionTypes.join('')}    };\n`;
    }
  );

  return `  interface __DatabaseFunctionsRegistry {\n${keys.join('')}  }\n\n`;
};

/** `__DatabaseRegistry` and `__DatabaseFunctionsRegistry` blocks. */
const formatDatabaseRegistryInterface = (
  configuration: IntlayerConfig,
  databaseFunctions: DatabaseFunctionDeclaration[]
): string =>
  `  interface __DatabaseRegistry {\n${formatDatabaseRegistry(
    configuration.schemas,
    configuration.database
  )}\n  }\n\n${formatDatabaseFunctionsRegistryInterface(
    databaseFunctions,
    configuration.system.moduleAugmentationDir
  )}`;

/**
 * Types the exports `@intlayer/db` takes from the project. Empty without any:
 * the package may not be installed.
 */
const formatDatabaseExports = (
  configuration: IntlayerConfig,
  databaseFunctions: DatabaseFunctionDeclaration[]
): string => {
  const exportLines = getDatabaseExports(configuration, databaseFunctions).map(
    ({ key }) =>
      `  export const ${key}: import('@intlayer/db/table').DatabaseExport<'${key}'>;\n`
  );

  return exportLines.length > 0
    ? `\ndeclare module '@intlayer/db' {\n${exportLines.join('')}}\n`
    : '';
};

/**
 * `__FlagRegistry` block: the value type of each flag of `flags`, so
 * `getFlag('pricing-layout')` is typed `'grid' | 'list'`.
 */
export const formatFlagRegistryInterface = (
  configuration: Pick<IntlayerConfig, 'flags'>
): string => {
  const formattedFlags = Object.entries(configuration.flags ?? {})
    .map(([key, declaration]) => {
      const valueType =
        declaration.type === 'boolean'
          ? 'boolean'
          : declaration.values
              .map((value) => JSON.stringify(value))
              .join(' | ');

      return `    ${JSON.stringify(key)}: ${valueType};`;
    })
    .join('\n');

  return `  interface __FlagRegistry {\n${formattedFlags}\n  }\n\n`;
};

/**
 * Whether the written module augmentation types the flags of the
 * configuration as they are now. The built configuration does not hold
 * `flags`, so a declaration change would otherwise go unnoticed.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const isFlagRegistryUpToDate = async (
  configuration: IntlayerConfig
): Promise<boolean> => {
  try {
    const writtenContent = await readFile(
      join(
        configuration.system.moduleAugmentationDir,
        MODULE_AUGMENTATION_FILE_NAME
      ),
      'utf8'
    );

    return writtenContent.includes(formatFlagRegistryInterface(configuration));
  } catch {
    // Not written yet
    return false;
  }
};

/**
 * Whether the written module augmentation types the tables of the
 * configuration, and the files holding its functions, as they are now. The built configuration cannot tell: it holds
 * neither `database` nor the `translatable()` / `id()` metadata of schemas.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param databaseFunctions - Functions of the `.db` files. Default: searched.
 */
export const isDatabaseRegistryUpToDate = async (
  configuration: IntlayerConfig,
  databaseFunctions?: DatabaseFunctionDeclaration[]
): Promise<boolean> => {
  const functions =
    databaseFunctions ?? (await listDatabaseFunctions(configuration));

  try {
    const writtenContent = await readFile(
      join(
        configuration.system.moduleAugmentationDir,
        MODULE_AUGMENTATION_FILE_NAME
      ),
      'utf8'
    );

    return (
      writtenContent.includes(
        formatDatabaseRegistryInterface(configuration, functions)
      ) &&
      writtenContent.endsWith(formatDatabaseExports(configuration, functions))
    );
  } catch {
    // Not written yet
    return false;
  }
};

const generateTypeIndexContent = (
  typeFiles: string[],
  configuration: IntlayerConfig,
  databaseFunctions: DatabaseFunctionDeclaration[]
): string => {
  const { internationalization, system, editor, routing } = configuration;
  const { moduleAugmentationDir } = system;
  const { enabled } = editor;
  const { locales, requiredLocales, strictMode, defaultLocale } =
    internationalization;

  let fileContent = 'import "intlayer";\n';

  // Build dictionary refs
  const dictionariesRef = typeFiles.map((dictionaryPath) => {
    const relativePath = `./${normalizePath(relative(moduleAugmentationDir, dictionaryPath))}`;

    return {
      relativePath,
      id: basename(dictionaryPath, extname(dictionaryPath)),
      hash: `_${getPathHash(relativePath)}`,
    };
  });

  // Import all dictionaries
  for (const dictionary of dictionariesRef) {
    fileContent += `import ${dictionary.hash} from '${dictionary.relativePath}';\n`;
  }
  fileContent += '\n';

  // Dictionary map entries (id: typeof <hash>)
  const formattedDictionaryMap: string = dictionariesRef
    .map((dictionary) => `    "${dictionary.id}": typeof ${dictionary.hash};`)
    .join('\n');

  // Ensure required ⊆ declared; if empty, default required = declared
  const declared = locales;
  const requiredSanitized = requiredLocales?.length
    ? requiredLocales.filter((requiredLocales) =>
        declared.includes(requiredLocales)
      )
    : declared;

  const formattedDeclaredLocales = formatLocales(declared);
  const formattedRequiredLocales = formatLocales(requiredSanitized);

  // Build schema registry
  const schemas = configuration.schemas ?? {};
  const formattedSchemas = Object.entries(schemas)
    .map(
      ([key, schema]) => `    ${JSON.stringify(key)}: ${zodToTsString(schema)};`
    )
    .join('\n');

  // Choose strict mode registry key
  const strictKey =
    strictMode === 'strict'
      ? 'strict'
      : strictMode === 'inclusive'
        ? 'inclusive'
        : 'loose';

  /**
   * Module augmentation that ONLY adds keys to registries.
   * No types/aliases redefined here—avoids merge conflicts.
   */
  fileContent += `declare module 'intlayer' {\n`;
  // Dictionaries registry
  fileContent += `  interface __DictionaryRegistry {\n${formattedDictionaryMap}\n  }\n\n`;
  // Locales registries
  fileContent += `  interface __DeclaredLocalesRegistry {\n${formattedDeclaredLocales}\n  }\n\n`;
  fileContent += `  interface __RequiredLocalesRegistry {\n${formattedRequiredLocales}\n  }\n\n`;
  // Schema registry
  fileContent += `  interface __SchemaRegistry {\n${formattedSchemas}\n  }\n\n`;
  // Database registry (tables of `database.tables`, exports of `.db` files)
  fileContent += formatDatabaseRegistryInterface(
    configuration,
    databaseFunctions
  );
  // Feature flag registry (value type of each flag of `flags`)
  fileContent += formatFlagRegistryInterface(configuration);
  // Resolved strict mode (narrow the literal at build time)
  fileContent += `  interface __StrictModeRegistry { mode: '${strictKey}' }\n\n`;
  // Editor registry
  fileContent += `  interface __EditorRegistry { enabled : ${enabled} }\n\n`;
  // Routing registry (mode + defaultLocale narrowed to literals, rewrite rules,
  // domain map and base path serialized as type literals)
  const routingMode = routing?.mode ?? 'prefix-no-default';
  const formattedRewriteRules = formatRewriteRules(routing?.rewrite);
  const formattedDomains = formatDomains(routing?.domains);
  const formattedBasePath = formatBasePath(routing?.basePath);
  fileContent += `  interface __RoutingRegistry { mode: '${routingMode}'; defaultLocale: '${defaultLocale}'${formattedRewriteRules}${formattedDomains}${formattedBasePath} }\n`;
  fileContent += `}\n`;
  // Named exports of `@intlayer/db`, one per table and per key of the functions
  fileContent += formatDatabaseExports(configuration, databaseFunctions);

  return fileContent;
};

/**
 * Generate the index file merging all the types
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param databaseFunctions - Functions of the `.db` files. Default: searched.
 */
export const createModuleAugmentation = async (
  configuration: IntlayerConfig,
  databaseFunctions?: DatabaseFunctionDeclaration[]
) => {
  const { moduleAugmentationDir } = configuration.system;

  await mkdir(moduleAugmentationDir, { recursive: true });

  const dictionariesTypesDefinitions = await listTypeFiles(configuration);

  const tsContent = generateTypeIndexContent(
    dictionariesTypesDefinitions,
    configuration,
    databaseFunctions ?? (await listDatabaseFunctions(configuration))
  );

  const tsFilePath = join(moduleAugmentationDir, MODULE_AUGMENTATION_FILE_NAME);
  await writeFileIfChanged(tsFilePath, tsContent);
};
