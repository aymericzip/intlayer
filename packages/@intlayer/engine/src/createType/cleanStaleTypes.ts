import { rm } from 'node:fs/promises';
import { normalize } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { listTypeFiles } from './listTypeFiles';

/**
 * Removes the dictionary types that the last build did not write, so the types
 * still in use never leave the disk.
 */
export const cleanStaleTypes = async (
  writtenTypePaths: string[],
  configuration: IntlayerConfig
): Promise<void> => {
  const writtenPaths = new Set(writtenTypePaths.map(normalize));
  const typeFiles = await listTypeFiles(configuration);

  await Promise.all(
    typeFiles
      .filter((typeFile) => !writtenPaths.has(normalize(typeFile)))
      .map((typeFile) => rm(typeFile, { force: true }))
  );
};
