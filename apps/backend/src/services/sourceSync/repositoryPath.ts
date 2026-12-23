import { posix } from 'node:path';
import type { RepositoryConnection } from '@/types/project.types';

/**
 * Directory of the intlayer config in the repository: dictionaries
 * `filePath` are relative to it.
 */
export const getRepositoryBaseDir = (
  repository: Pick<RepositoryConnection, 'configFilePath'>
): string => {
  const configDirectory = posix.dirname(
    repository.configFilePath.replaceAll('\\', '/')
  );

  return configDirectory === '.' ? '' : configDirectory;
};

/**
 * Resolves a path relative to the intlayer base dir to a repository path.
 * Returns `undefined` for paths escaping the repository.
 */
export const resolveRepositoryPath = (
  baseDir: string,
  relativePath: string
): string | undefined => {
  const resolvedPath = posix.normalize(
    posix.join(baseDir, relativePath.replaceAll('\\', '/'))
  );

  if (
    posix.isAbsolute(resolvedPath) ||
    resolvedPath === '..' ||
    resolvedPath.startsWith('../')
  ) {
    return undefined;
  }

  return resolvedPath;
};
