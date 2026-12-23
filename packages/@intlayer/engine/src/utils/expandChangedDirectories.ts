import { statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { listContentFiles } from '../listDictionariesPath';
import { readDictionariesFromDisk } from './readDictionariesFromDisk';

/**
 * Replaces the directories of a batch of changed paths with the content files
 * they hold, or held when they were built: moving a directory reports a single
 * event, for the directory itself.
 *
 * @param changedPaths - Absolute paths of files and directories.
 * @param directoryPaths - The ones which are, or were, a directory.
 * @param configuration - The resolved Intlayer configuration.
 */
export const expandChangedDirectories = async (
  changedPaths: string[],
  directoryPaths: Set<string>,
  configuration: IntlayerConfig
): Promise<string[]> => {
  if (directoryPaths.size === 0) return changedPaths;

  const { baseDir, unmergedDictionariesDir } = configuration.system;
  const directories = [...directoryPaths].map(
    (directoryPath) => `${normalizePath(directoryPath)}/`
  );
  const isInChangedDirectory = (filePath: string): boolean =>
    directories.some((directory) =>
      normalizePath(filePath).startsWith(directory)
    );

  const builtFilePaths = Object.values(
    readDictionariesFromDisk<Record<string, Dictionary[]>>(
      unmergedDictionariesDir
    )
  )
    .flat()
    .flatMap(({ filePath }) => (filePath ? [resolve(baseDir, filePath)] : []));
  const contentFilePaths = await listContentFiles(configuration);

  // Compared by relative path: separators differ between sources on Windows
  const pathsByRelativePath = new Map(
    [
      ...changedPaths.filter((path) => !directoryPaths.has(path)),
      ...builtFilePaths.filter(isInChangedDirectory),
      ...contentFilePaths.filter(isInChangedDirectory),
    ].map((path) => [normalizePath(relative(baseDir, path)), path])
  );

  return [...pathsByRelativePath.values()];
};

/** Whether a path is an existing directory. */
export const isDirectory = (path: string): boolean =>
  statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false;
