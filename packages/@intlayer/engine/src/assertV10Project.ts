import { readFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { getV9ConfigurationKeys } from '@intlayer/config/node';
import { normalizePath } from '@intlayer/config/utils';
import {
  CONTENT_SYNTAX_MIGRATION_DOC_URL,
  hasV9ContentNodes,
  V9_NODE_TYPE_KEY,
} from '@intlayer/core/messageFormat';
import type { IntlayerConfig } from '@intlayer/types/config';
import { findV9NodesInScript } from './contentSyntaxMigration/findV9NodesInScript';
import { convertDataFile } from './contentSyntaxMigration/migrateContentDeclarations';
import { loadContentDeclarations } from './loadDictionaries/loadContentDeclaration';

const MIGRATION_DOC_URL = 'https://intlayer.org/doc/releases/v10';

const SCRIPT_EXPRESSION = /\.[cm]?[jt]sx?$/i;

/** Thrown when a project still uses the v9 configuration or content format. */
export class OutdatedProjectError extends Error {
  override name = 'OutdatedProjectError';

  constructor(message: string) {
    super(message);
    // The fix is in the message: the trace of the bundler would hide it
    this.stack = message;
  }
}

/** Tells the error apart whatever the copy of this module that threw it. */
export const isOutdatedProjectError = (error: unknown): error is Error =>
  error instanceof Error && error.name === 'OutdatedProjectError';

/** Whether a content file holds v9 nodes (`nodeType`). */
const isV9ContentFile = async (
  filePath: string,
  configuration: IntlayerConfig
): Promise<boolean> => {
  const fileContent = await readFile(filePath, 'utf8').catch(() => '');

  // Cheap test before any parsing: most files do not hold the key
  if (!fileContent.includes(V9_NODE_TYPE_KEY)) return false;

  if (!SCRIPT_EXPRESSION.test(filePath)) {
    const converted = convertDataFile(filePath, fileContent);

    return converted !== undefined && converted.fileContent !== fileContent;
  }

  if (findV9NodesInScript(fileContent).length === 0) return false;

  // The key may be in a comment: only the evaluated content counts
  const dictionaries = await loadContentDeclarations([filePath], configuration);

  return dictionaries.some(({ content }) => hasV9ContentNodes(content));
};

const formatList = (title: string, items: string[]): string[] =>
  items.length > 0 ? ['', title, ...items.map((item) => ` - ${item}`)] : [];

/**
 * Stops a project whose configuration or content files are still in the v9
 * format, asking for `intlayer upgrade`.
 *
 * @param configuration - Configuration of the project.
 * @param contentFilePaths - Absolute paths of its content files.
 * @throws {OutdatedProjectError} Naming each option and file to migrate.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9).
 */
export const assertV10Project = async (
  configuration: IntlayerConfig,
  contentFilePaths: string[]
): Promise<void> => {
  const { baseDir } = configuration.system;
  const configurationKeys = getV9ConfigurationKeys(configuration);
  const v9FileFlags = await Promise.all(
    contentFilePaths.map((filePath) => isV9ContentFile(filePath, configuration))
  );
  const v9FilePaths = contentFilePaths
    .filter((_filePath, index) => v9FileFlags[index])
    .map((filePath) => normalizePath(relative(baseDir, filePath)));
  const isScript = (filePath: string) => SCRIPT_EXPRESSION.test(filePath);
  const dataFilePaths = v9FilePaths.filter((filePath) => !isScript(filePath));
  const scriptFilePaths = v9FilePaths.filter(isScript);

  if (configurationKeys.length === 0 && v9FilePaths.length === 0) return;

  throw new OutdatedProjectError(
    [
      'Intlayer v10 cannot run this project: it still uses the v9 format.',
      ...formatList('Configuration options:', configurationKeys),
      ...formatList('Content files:', dataFilePaths),
      ...formatList(
        'Content files to rewrite by hand, with t(), md()…:',
        scriptFilePaths
      ),
      '',
      ...(configurationKeys.length > 0 || dataFilePaths.length > 0
        ? ['Run `npx intlayer upgrade`, then start again.']
        : []),
      `Migration guide: ${MIGRATION_DOC_URL}`,
      ...(v9FilePaths.length > 0
        ? [`Content syntax: ${CONTENT_SYNTAX_MIGRATION_DOC_URL}`]
        : []),
    ].join('\n')
  );
};
