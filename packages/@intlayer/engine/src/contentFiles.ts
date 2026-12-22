import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getCatalogFile, getCatalogPaths } from './catalog/listCatalogFiles';
import {
  getContentSources,
  isContentDeclarationFile,
} from './contentRules/contentSources';
import {
  getExcludedPaths,
  getExclusionGlobs,
  isPathExcluded,
} from './contentRules/excludedPath';
import { getStaticDirectory } from './contentRules/pathPattern';
import { resolveContentRules } from './contentRules/resolveContentRules';

/** - `declaration`: a `.content` file. - `catalog`: a message file. */
export type ContentFileType = 'declaration' | 'catalog';

/** Tells the content files of a project, for the tools watching them. */
export type ContentFileMatcher = {
  /** Existing directories holding the content, as absolute paths. */
  directories: string[];
  /** Globs every rule leaves out: no event below them is content. */
  ignore: string[];
  /**
   * @param filePath - Absolute path.
   * @returns `undefined` when the file is not content of the project.
   */
  getFileType: (filePath: string) => ContentFileType | undefined;
};

const getClosestExistingDirectory = (directory: string): string => {
  const parentDirectory = dirname(directory);

  return existsSync(directory) || parentDirectory === directory
    ? directory
    : getClosestExistingDirectory(parentDirectory);
};

/** Matches the content files described by the rules of a configuration. */
export const getContentFileMatcher = async (
  configuration: IntlayerConfig
): Promise<ContentFileMatcher> => {
  const { baseDir } = configuration.system;
  const excludedPath = getExcludedPaths(configuration);
  const rules = await resolveContentRules(configuration);
  const sources = getContentSources(rules, baseDir, excludedPath);
  const catalogDirectories = getCatalogPaths(rules).flatMap(({ contentPath }) =>
    contentPath.patterns.map(({ source }) =>
      resolve(baseDir, getStaticDirectory(source))
    )
  );

  // Only what every rule leaves out can be ignored as a whole
  const exclusionLists = [
    ...sources.map(({ exclude }) => exclude),
    ...getCatalogPaths(rules).map(({ rule }) => rule.exclude),
  ];
  const sharedExclusions = (exclusionLists[0] ?? excludedPath).filter(
    (exclusion) =>
      exclusionLists.every((exclusionList) => exclusionList.includes(exclusion))
  );

  const directories = [
    ...sources.map(({ directory }) => directory),
    ...catalogDirectories,
  ].map((directory) =>
    normalizePath(getClosestExistingDirectory(directory)).replace(
      /(?<=.)\/+$/,
      ''
    )
  );

  return {
    directories: [...new Set(directories)].filter(
      (directory, _index, allDirectories) =>
        // A watched parent already covers it, unless it ignores it
        !allDirectories.some(
          (parentDirectory) =>
            directory.startsWith(`${parentDirectory}/`) &&
            !isPathExcluded(`${directory}/*`, {
              baseDir: parentDirectory,
              excludedPath: getExclusionGlobs(sharedExclusions),
            })
        )
    ),
    ignore: getExclusionGlobs(sharedExclusions),
    getFileType: (filePath) => {
      if (isContentDeclarationFile(filePath, sources, { baseDir, rules })) {
        return 'declaration';
      }

      // The `exclude` of the rule applies to the file it matches
      return getCatalogFile(filePath, rules, configuration)
        ? 'catalog'
        : undefined;
    },
  };
};
