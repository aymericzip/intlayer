import { isAbsolute, join, relative } from 'node:path';

/** Resolves the Intlayer project enclosing a file. */
type FindProjectRoot = (filePath: string) => string | undefined;

/** Whether a file lies below a workspace folder. */
const isInFolder = (filePath: string, folderPath: string): boolean => {
  const relativePath = relative(folderPath, filePath);

  return !/^\.\.(?:[\\/]|$)/.test(relativePath) && !isAbsolute(relativePath);
};

/**
 * Whether a file tells the project the user works on. Dependencies and files
 * outside the workspace, reached by "go to definition", do not.
 */
export const isContextFile = (
  filePath: string,
  folderPaths: string[]
): boolean =>
  !/[\\/]node_modules[\\/]/.test(filePath) &&
  folderPaths.some((folderPath) => isInFolder(filePath, folderPath));

/**
 * Project the user works on: the one of the active file, else the one the
 * workspace folder belongs to. `undefined` at the root of a monorepo that is
 * not a project itself.
 *
 * @param filePath - Active file, `undefined` when no file is open.
 * @param folderPaths - Folders of the workspace.
 */
export const findContextProjectDir = (
  filePath: string | undefined,
  folderPaths: string[],
  findProjectRoot: FindProjectRoot
): string | undefined => {
  const fileProjectDir = filePath && findProjectRoot(filePath);

  if (fileProjectDir) return fileProjectDir;

  const candidateFolders = filePath
    ? folderPaths.filter((folderPath) => isInFolder(filePath, folderPath))
    : folderPaths;

  // Without an active file, several folders leave the project undecided
  if (candidateFolders.length !== 1) return undefined;

  // A file path: a folder named `my.app` would be read as a file
  return findProjectRoot(join(candidateFolders[0]!, 'package.json'));
};
