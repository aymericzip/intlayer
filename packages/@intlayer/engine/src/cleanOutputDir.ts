import { existsSync } from 'node:fs';
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { COMPILER_CACHE_DIR } from '@intlayer/config/defaultValues';
import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Empties the cache directory but keeps the compiler cache, so a clean build
 * does not extract unchanged components again. Its entries validate
 * themselves against the source, configuration and Intlayer version.
 */
const cleanCacheDir = async (cacheDir: string): Promise<void> => {
  if (!existsSync(cacheDir)) return;

  const entryNames = await readdir(cacheDir);

  await Promise.all(
    entryNames
      .filter((entryName) => entryName !== COMPILER_CACHE_DIR)
      .map((entryName) =>
        rm(join(cacheDir, entryName), { recursive: true, force: true })
      )
  );
};

/**
 * Removes the generated output before a clean build, except the types: a type
 * checker may be reading them (`svelte-check` loads the Vite config, which
 * starts a build). `cleanStaleTypes` removes the outdated ones afterwards.
 */
export const cleanOutputDir = async (configuration: IntlayerConfig) => {
  const {
    dictionariesDir,
    unmergedDictionariesDir,
    dynamicDictionariesDir,
    remoteDictionariesDir,
    fetchDictionariesDir,
    mainDir,
    configDir,
    cacheDir,
  } = configuration.system;

  const appLogger = getAppLogger(configuration);

  const directoriesToClean: string[] = [
    dictionariesDir, // Merged dictionaries
    unmergedDictionariesDir, // Unmerged dictionaries
    dynamicDictionariesDir, // Dynamic dictionaries
    remoteDictionariesDir, // Remote dictionaries
    fetchDictionariesDir, // Fetch dictionaries
    mainDir, // Main files
    configDir, // Configuration
  ];

  // Execute all deletions in parallel
  await Promise.all([
    ...directoriesToClean
      .filter((dir) => existsSync(dir))
      .map((dir) => rm(dir, { recursive: true, force: true })),
    cleanCacheDir(cacheDir),
  ]);

  appLogger('Output directory cleaned', {
    isVerbose: true,
  });
};
