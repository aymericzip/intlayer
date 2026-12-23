import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizePath,
  getAppLogger,
  x,
} from '@intlayer/config/logger';
import {
  CONTENT_SYNTAX_MIGRATION_DOC_URL,
  hasV9ContentNodes,
  v9ToV10Content,
} from '@intlayer/core/messageFormat';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * v9 read layer (to delete in v11).
 *
 * A content file still written in the v9 format (`{ nodeType: 'translation',
 * translation: … }`) is converted in memory when it is loaded, so that a build
 * or a CI run keeps working until `npx intlayer upgrade` rewrites it. The
 * files met are reported once by {@link warnV9ContentFiles}.
 */

/** Files read through the v9 layer, relative to the base directory. */
const v9ContentFilePaths = new Set<string>();

/** Files already reported by {@link warnV9ContentFiles}. */
const reportedV9ContentFilePaths = new Set<string>();

/**
 * Converts the v9 nodes of a loaded content to the v10 syntax, and records
 * its file. A content without v9 node is returned as is.
 *
 * @param content - Content of a declaration, or messages of a content rule file.
 * @param filePath - File the content comes from, for the report.
 */
export const readV9Content = <Content>(
  content: Content,
  filePath: string | undefined,
  configuration?: IntlayerConfig
): Content => {
  if (!hasV9ContentNodes(content)) return content;

  if (filePath) v9ContentFilePaths.add(filePath);

  return v9ToV10Content<Content>(content, {
    onError: (error) => {
      getAppLogger(configuration)(
        `${x} ${filePath ? `${colorizePath(filePath)}: ` : ''}${error.message}`,
        { level: 'error' }
      );
    },
  });
};

/** Files read through the v9 layer since the process started. */
export const getV9ContentFilePaths = (): string[] => [...v9ContentFilePaths];

/** Forgets the files read through the v9 layer (once they are migrated). */
export const clearV9ContentFilePaths = (filePaths?: string[]): void => {
  for (const filePath of filePaths ?? [...v9ContentFilePaths]) {
    v9ContentFilePaths.delete(filePath);
  }
};

/**
 * Warns about the files read through the v9 layer and not reported yet, so a
 * watcher reloading them does not repeat the message.
 */
export const warnV9ContentFiles = (configuration?: IntlayerConfig): void => {
  const unreportedFilePaths = [...v9ContentFilePaths].filter(
    (filePath) => !reportedV9ContentFilePaths.has(filePath)
  );

  if (unreportedFilePaths.length === 0) return;

  for (const filePath of unreportedFilePaths) {
    reportedV9ContentFilePaths.add(filePath);
  }

  const appLogger = getAppLogger(configuration);
  const fileCount = unreportedFilePaths.length;

  appLogger(
    [
      `${x} ${fileCount} ${fileCount === 1 ? 'file still uses' : 'files still use'} the v9 content format: run`,
      colorize('npx intlayer upgrade', ANSIColors.MAGENTA),
      `(${colorize(CONTENT_SYNTAX_MIGRATION_DOC_URL, ANSIColors.GREY)})`,
    ],
    { level: 'warn' }
  );

  for (const filePath of unreportedFilePaths) {
    appLogger(`  - ${colorizePath(filePath)}`, { level: 'warn' });
  }
};
