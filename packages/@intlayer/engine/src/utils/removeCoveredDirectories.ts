import { isPathExcluded } from '../contentRules/excludedPath';

/**
 * Leaves out the directories a watched parent already covers, unless this
 * parent ignores them: a directory watched twice reports each event twice.
 *
 * @param directories - Normalized absolute paths.
 * @param ignore - Globs the watchers ignore, relative to their directory.
 */
export const removeCoveredDirectories = (
  directories: Iterable<string>,
  ignore: string[]
): string[] =>
  [...new Set(directories)].filter(
    (directory, _index, allDirectories) =>
      !allDirectories.some(
        (parentDirectory) =>
          directory.startsWith(`${parentDirectory}/`) &&
          !isPathExcluded(`${directory}/*`, {
            baseDir: parentDirectory,
            excludedPath: ignore,
          })
      )
  );
