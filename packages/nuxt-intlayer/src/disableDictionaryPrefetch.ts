import { relative } from 'node:path';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import type { SystemConfig } from '@intlayer/types/config';

/** The fields read from an entry of the Nuxt client manifest. */
type ManifestChunk = {
  name?: string;
  prefetch?: boolean;
  /** Manifest keys of the chunks this one imports statically. */
  imports?: string[];
};

/** Name prefix of the chunks `vite-intlayer` groups dictionaries in. */
const DICTIONARY_GROUP_PREFIX = 'intlayer-';

/**
 * Path every per-locale dictionary has in its manifest key. The keys are
 * relative to the Vite root, which differs between Nuxt versions, so the
 * leading `../` are left out.
 */
const getDictionariesPath = ({
  baseDir,
  dynamicDictionariesDir,
}: Pick<SystemConfig, 'baseDir' | 'dynamicDictionariesDir'>): string => {
  const relativeDir = normalizePath(
    relative(baseDir, dynamicDictionariesDir)
  ).replace(/^(?:\.\.?\/)+/, '');

  return `${relativeDir}/${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;
};

/**
 * Removes the per-locale dictionary chunks from what Nuxt prefetches. They
 * still load on demand, when the locale or the page changes.
 *
 * @param manifest - Client manifest, updated in place.
 * @param system - Directories of the Intlayer configuration.
 */
export const disableDictionaryPrefetch = (
  manifest: Record<string, ManifestChunk>,
  system: Pick<SystemConfig, 'baseDir' | 'dynamicDictionariesDir'>
): void => {
  const dictionariesPath = getDictionariesPath(system);

  for (const [manifestKey, chunk] of Object.entries(manifest)) {
    if (!manifestKey.includes(dictionariesPath)) continue;

    chunk.prefetch = false;

    // Grouped dictionaries share a chunk, which their own entries import
    for (const importedKey of chunk.imports ?? []) {
      const importedChunk = manifest[importedKey];

      if (importedChunk?.name?.startsWith(DICTIONARY_GROUP_PREFIX)) {
        importedChunk.prefetch = false;
      }
    }
  }
};
