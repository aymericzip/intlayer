import { rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getNestedDictionaryPath } from '../buildIntlayerDictionary/writeNestedDictionary';

/**
 * Grace period before the files of a removed dictionary are deleted, so a
 * bundler rebuild started from the previous entry point can still resolve
 * them.
 */
const ARTIFACT_REMOVAL_DELAY_MS = 3000;

/** Timer of each removal to come, per output directory then dictionary key. */
const pendingRemovals = new Map<string, Map<string, NodeJS.Timeout>>();

const getPendingRemovals = ({
  system,
}: Pick<IntlayerConfig, 'system'>): Map<string, NodeJS.Timeout> | undefined =>
  pendingRemovals.get(resolve(system.unmergedDictionariesDir));

/** Every file and directory a build writes for a key, except its types. */
const getDictionaryArtifacts = (
  key: string,
  { system }: IntlayerConfig
): string[] => {
  const {
    dictionariesDir,
    unmergedDictionariesDir,
    dynamicDictionariesDir,
    fetchDictionariesDir,
  } = system;

  return [
    join(dictionariesDir, `${key}.json`),
    join(unmergedDictionariesDir, `${key}.json`),
    join(dynamicDictionariesDir, DYNAMIC_DICTIONARIES_JSON_SUBDIR, key),
    ...(['mjs', 'cjs'] as const).flatMap((extension) => [
      getNestedDictionaryPath(dictionariesDir, key, extension),
      join(dynamicDictionariesDir, `${key}.${extension}`),
      join(fetchDictionariesDir, `${key}.${extension}`),
    ]),
  ];
};

const removePaths = async (
  paths: string[],
  configuration: IntlayerConfig
): Promise<void> => {
  const appLogger = getAppLogger(configuration);

  await Promise.all(
    paths.map(async (path) => {
      const relativePath = relative(configuration.system.baseDir, path);

      try {
        await rm(path, { recursive: true, force: true });

        appLogger(`Deleted artifact: ${colorizePath(relativePath)}`, {
          isVerbose: true,
        });
      } catch {
        appLogger(`Error while removing file ${colorizePath(relativePath)}`, {
          isVerbose: true,
        });
      }
    })
  );
};

/**
 * Keys whose files are still on disk but about to be deleted. An entry point
 * must not import them, nor a build read them.
 */
export const getKeysPendingRemoval = (
  configuration: Pick<IntlayerConfig, 'system'>
): string[] => [...(getPendingRemovals(configuration)?.keys() ?? [])];

/**
 * Keeps the files of dictionaries that are built again, e.g. a file deleted
 * then restored by a branch switch.
 */
export const cancelArtifactsRemoval = (
  keys: Iterable<string>,
  configuration: Pick<IntlayerConfig, 'system'>
): void => {
  const removals = getPendingRemovals(configuration);

  if (!removals) return;

  for (const key of keys) {
    clearTimeout(removals.get(key));
    removals.delete(key);
  }
};

/**
 * Removes the built files of dictionaries that no source declares anymore.
 *
 * The types go right away: the module augmentation regenerated next must not
 * reference them. The files of the bundler graph go once the bundler had time
 * to pick the new entry points up, unless the keys are built again meanwhile.
 */
export const removeDictionaryArtifacts = async (
  keys: string[],
  configuration: IntlayerConfig
): Promise<void> => {
  if (keys.length === 0) return;

  cancelArtifactsRemoval(keys, configuration);

  const { unmergedDictionariesDir, typesDir } = configuration.system;
  const outputDirectory = resolve(unmergedDictionariesDir);
  const removals =
    pendingRemovals.get(outputDirectory) ?? new Map<string, NodeJS.Timeout>();
  pendingRemovals.set(outputDirectory, removals);

  for (const key of keys) {
    removals.set(
      key,
      setTimeout(async () => {
        await removePaths(
          getDictionaryArtifacts(key, configuration),
          configuration
        );
        removals.delete(key);
      }, ARTIFACT_REMOVAL_DELAY_MS)
    );
  }

  await removePaths(
    keys.map((key) => join(typesDir, `${key}.ts`)),
    configuration
  );
};
