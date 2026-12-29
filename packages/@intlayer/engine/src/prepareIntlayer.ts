import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import packageJson from '@intlayer/config/package.json' with { type: 'json' };
import { cacheDisk, extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { assertV10Project } from './assertV10Project';
import { buildDictionary } from './buildIntlayerDictionary/buildIntlayerDictionary';
import { writeRemoteDictionary } from './buildIntlayerDictionary/writeRemoteDictionary';
import { shouldPersistUnmergedDictionaries } from './buildIntlayerDictionary/writeUnmergedDictionary';
import { getEnginePlugins } from './catalog/getEnginePlugins';
import { listCatalogFiles } from './catalog/listCatalogFiles';
import { runAfterBuild } from './catalog/runAfterBuild';
import {
  checkFlagContent,
  formatFlagContentIssue,
} from './checkFlagContent/checkFlagContent';
import { cleanOutputDir } from './cleanOutputDir';
import { getContentRulesFingerprint } from './contentRules/contentRulesFingerprint';
import { resolveContentRules } from './contentRules/resolveContentRules';
import { createDictionaryEntryPoint } from './createDictionaryEntryPoint/createDictionaryEntryPoint';
import { writeFlags } from './createDictionaryEntryPoint/writeFlags';
import {
  cleanStaleTypes,
  createModuleAugmentation,
  createTypes,
  isDatabaseRegistryUpToDate,
  isFlagRegistryUpToDate,
} from './createType/index';
import { listDatabaseFunctions } from './databaseFunctions/databaseFunctions';
import {
  ensureDatabaseHandler,
  isDatabaseServedByLive,
} from './databaseFunctions/ensureDatabaseHandler';
import { listDictionariesWithStats } from './listDictionariesPath';
import { loadDictionaries } from './loadDictionaries/loadDictionaries';
import { loadRemoteFlags } from './remoteFlags/remoteFlags';
import { readOutputVersion, writeOutputVersion } from './utils/outputVersion';
import { runOnce } from './utils/runOnce';
import {
  isCachedConfigurationUpToDate,
  writeConfiguration,
} from './writeConfiguration';

type PrepareIntlayerOptions = {
  clean?: boolean;
  env?: 'prod' | 'dev';
  format?: ('cjs' | 'esm')[];
  forceRun?: boolean;
  failOnSchemaError?: boolean;
  cacheTimeoutMs?: number;
  onIsCached?: () => void | Promise<void>;
};

const DEFAULT_PREPARE_INTLAYER_OPTIONS = {
  clean: false,
  env: 'dev',
  format: ['cjs', 'esm'],
  cacheTimeoutMs: 1000 * 60 * 60, // 1 hour
} satisfies PrepareIntlayerOptions;

/**
 * Whether the declarations per key are missing next to the built dictionaries:
 * a production build does not write them, but the CLI and the editor read them.
 */
const isUnmergedStoreMissing = async (
  configuration: IntlayerConfig,
  env: 'prod' | 'dev'
): Promise<boolean> => {
  if (!shouldPersistUnmergedDictionaries(configuration, env)) return false;

  const { dictionariesDir, unmergedDictionariesDir } = configuration.system;
  const [dictionaryFiles, unmergedFiles] = await Promise.all(
    [dictionariesDir, unmergedDictionariesDir].map((directory) =>
      readdir(directory).catch((): string[] => [])
    )
  );

  return dictionaryFiles!.length > 0 && unmergedFiles!.length === 0;
};

export const prepareIntlayer = async (
  configuration: IntlayerConfig,
  options?: PrepareIntlayerOptions
) => {
  const appLogger = getAppLogger(configuration);

  const sentinelPath = join(
    configuration.system.cacheDir,
    'intlayer-prepared.lock'
  );
  // Clean output dir if the intlayer version has changed
  const outputVersion = await readOutputVersion(configuration);
  const isCorrectVersion =
    outputVersion === undefined || outputVersion === packageJson.version;

  const isConfigSimilar = await isCachedConfigurationUpToDate(configuration);
  // A table added to `database.tables`, a field made `translatable()` or a new
  // `.db` file leaves the built configuration unchanged: compare the generated
  // types.
  const databaseFunctions = await listDatabaseFunctions(configuration);
  const isDatabaseRegistrySimilar = await isDatabaseRegistryUpToDate(
    configuration,
    databaseFunctions
  );

  /** Functions `intlayer live` runs, bundled for a container without sources. */
  const prepareDatabaseHandler = async (): Promise<void> => {
    if (
      databaseFunctions.length === 0 ||
      !isDatabaseServedByLive(configuration)
    ) {
      return;
    }

    try {
      await ensureDatabaseHandler(configuration);
    } catch (error) {
      appLogger(
        `Failed to bundle the database functions for intlayer live: ${extractErrorMessage(error)}`,
        { level: 'error' }
      );
    }
  };

  // Same for a flag added to `flags`, or a value added to a string flag.
  const isFlagRegistrySimilar = await isFlagRegistryUpToDate(configuration);

  // The rules are not in the built configuration either, and their functions
  // are lost once serialized.
  const contentRulesCache = cacheDisk(configuration, ['content-rules']);
  const contentRulesFingerprint = getContentRulesFingerprint(
    await resolveContentRules(configuration)
  );
  const isContentRulesSimilar =
    (await contentRulesCache.get()) === contentRulesFingerprint;

  // Check if any dictionary has been changed to force a new rebuild
  const [dictionariesWithStats, catalogFiles, enginePlugins] =
    await Promise.all([
      listDictionariesWithStats(configuration),
      listCatalogFiles(configuration),
      getEnginePlugins(configuration),
    ]);
  let isDictionaryChanged = false;
  try {
    // Try catch as sentinel file may not exist yet
    const sentinelStats = await stat(sentinelPath);
    const catalogStats = await Promise.all(
      catalogFiles.map(({ filePath }) => stat(filePath))
    );

    isDictionaryChanged = [
      ...dictionariesWithStats.map(({ stats }) => stats),
      ...catalogStats,
    ].some(({ mtime }) => mtime.getTime() > sentinelStats.mtime.getTime());
  } catch {}

  // Disable cache if any plugin because it can have custom behavior. The
  // message files are compared above.
  const hasPluginLoadDictionaries = enginePlugins.some((plugin) =>
    Boolean(plugin.loadDictionaries)
  );

  const { clean, format, forceRun, onIsCached, cacheTimeoutMs, env } = {
    ...DEFAULT_PREPARE_INTLAYER_OPTIONS,
    forceRun:
      !isCorrectVersion ||
      !isConfigSimilar ||
      !isContentRulesSimilar ||
      !isDatabaseRegistrySimilar ||
      !isFlagRegistrySimilar ||
      isDictionaryChanged ||
      hasPluginLoadDictionaries ||
      (await isUnmergedStoreMissing(
        configuration,
        options?.env ?? DEFAULT_PREPARE_INTLAYER_OPTIONS.env
      )),
    ...(options ?? {}),
  };

  // Before the cache: a v9 project stops at every start, until it is upgraded
  await assertV10Project(configuration, [
    ...dictionariesWithStats.map(({ path }) => path),
    ...catalogFiles.map(({ filePath }) => filePath),
  ]);

  // Skip preparation if it has already been done recently
  await runOnce(
    sentinelPath,
    async ({ renewLock }) => {
      // comment because of issue with next and webpack
      // await checkVersionsConsistency(configuration);

      // Re-read the cached version now that the lock is held: another process
      // may have upgraded the output directory while this call was queued, in
      // which case cleaning it would throw away a build that just completed.
      const isCorrectVersionUnderLock =
        (await readOutputVersion(configuration)) === packageJson.version;

      const isCleanBuild = clean || !isCorrectVersionUnderLock;

      if (isCleanBuild) {
        await cleanOutputDir(configuration);
        // `cleanOutputDir` wipes the cache directory the sentinel lives in.
        // Re-create it immediately, otherwise a concurrent process (e.g. the
        // `intlayer watch` CLI next to a dev server) sees no lock, starts its
        // own run, and cleans the output directory while this one writes.
        await renewLock();
      }

      await writeOutputVersion(configuration, packageJson.version);
      await contentRulesCache.set(contentRulesFingerprint);

      const preparationStartMs = Date.now();

      appLogger([
        'Preparing Intlayer',
        colorize(`(v${packageJson.version})`, ANSIColors.GREY_DARK),
      ]);

      await writeConfiguration(configuration);

      const configurationWrittenTime = Date.now();

      appLogger(
        [
          'Configuration written',
          colorize(
            `(${configurationWrittenTime - preparationStartMs}ms)`,
            ANSIColors.GREY_DARK
          ),
        ],
        {
          isVerbose: true,
        }
      );

      const contentDeclarationPaths = dictionariesWithStats.map(
        (dictionary) => dictionary.path
      );

      const dictionaries = await loadDictionaries(
        contentDeclarationPaths,
        configuration
      );

      const dictionariesLoadedTime = Date.now();

      appLogger(
        [
          'Content loaded',
          colorize(
            [
              dictionaries.remoteDictionaries.length +
                dictionaries.pluginDictionaries.length >
              0
                ? [
                    `(Total: ${dictionariesLoadedTime - configurationWrittenTime}ms`,
                    dictionaries.localDictionaries.length +
                      dictionaries.ruleDictionaries.length >
                    0
                      ? ` - Local: ${dictionaries.time.localDictionaries}ms`
                      : '',
                    dictionaries.remoteDictionaries.length > 0
                      ? ` - Remote: ${dictionaries.time.remoteDictionaries}ms`
                      : '',
                    dictionaries.pluginDictionaries.length > 0
                      ? ` - Plugin: ${dictionaries.time.pluginDictionaries}ms`
                      : '',
                    `)`,
                  ].join('')
                : `(${dictionariesLoadedTime - configurationWrittenTime}ms)`,
            ].join(''),
            ANSIColors.GREY_DARK
          ),
        ],
        {
          isVerbose: true,
        }
      );

      // Build local dictionaries
      const dictionariesOutput = await buildDictionary(
        [
          ...dictionaries.localDictionaries,
          ...dictionaries.remoteDictionaries,
          // The order decides between sources of the same priority
          ...dictionaries.ruleDictionaries,
          ...dictionaries.pluginDictionaries,
        ],
        configuration,
        {
          formats: format,
          importOtherDictionaries: false,
          env,
          failOnSchemaError: options?.failOnSchemaError,
        }
      );

      // Write remote dictionaries
      // Used as cache for next fetch
      await writeRemoteDictionary(
        dictionaries.remoteDictionaries,
        configuration
      );

      const dictionariesToBuild = Object.values(
        dictionariesOutput?.mergedDictionaries ?? {}
      ).map((dictionary) => dictionary.dictionary);

      const typePaths = await createTypes(dictionariesToBuild, configuration);

      if (isCleanBuild) await cleanStaleTypes(typePaths, configuration);

      // A dictionary following a flag needs a variant for each of its values
      const flagContentIssues = checkFlagContent(
        configuration.flags,
        configuration.experiments,
        Object.fromEntries(
          Object.entries(dictionariesOutput?.unmergedDictionaries ?? {}).map(
            ([dictionaryKey, { dictionaries }]) => [dictionaryKey, dictionaries]
          )
        )
      );

      for (const issue of flagContentIssues) {
        appLogger(formatFlagContentIssue(issue), { level: 'warn' });
      }

      // Values and rules of the CMS, written into the flags entry
      await loadRemoteFlags(configuration);

      await createDictionaryEntryPoint(configuration, {
        formats: options?.format,
        databaseFunctions,
      });

      // `intlayer live` may serve these to any visitor: never expose one silently
      if (databaseFunctions.length > 0) {
        appLogger([
          'Database functions:',
          databaseFunctions.map(({ key, name }) => `${key}.${name}`).join(', '),
        ]);
      }

      const dictionariesBuiltTime = Date.now();

      appLogger([
        'Dictionaries built',
        colorize(
          `(${dictionariesBuiltTime - preparationStartMs}ms)`,
          ANSIColors.GREY_DARK
        ),
      ]);

      await createModuleAugmentation(configuration, databaseFunctions);

      const moduleAugmentationBuiltTime = Date.now();

      appLogger(
        [
          'Module augmentation built',
          colorize(
            `(${moduleAugmentationBuiltTime - dictionariesBuiltTime}ms)`,
            ANSIColors.GREY_DARK
          ),
        ],
        {
          isVerbose: true,
        }
      );

      await prepareDatabaseHandler();

      await runAfterBuild(dictionariesOutput, configuration);

      const preparationElapsedMs = Date.now() - preparationStartMs;
      appLogger(
        [`Done`, colorize(`${preparationElapsedMs}ms`, ANSIColors.GREEN)],
        {
          level: 'info',
          isVerbose: true,
        }
      );
    },
    {
      forceRun,
      onIsCached: async () => {
        // A changed flag `default` leaves the configuration and the types as
        // they were: the values entry is checked anyway (written if changed)
        await writeFlags(configuration, { formats: options?.format });
        // Nor does the built configuration hold `exposeFunctions`
        await prepareDatabaseHandler();
        await onIsCached?.();
      },
      cacheTimeoutMs,
    }
  );
};
