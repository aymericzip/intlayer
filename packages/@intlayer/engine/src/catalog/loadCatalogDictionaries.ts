import { readFile } from 'node:fs/promises';
import { LOCATION } from '@intlayer/config/defaultValues';
import { loadExternalFile } from '@intlayer/config/file';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import { parallelize } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { SyncContent } from '@intlayer/types/contentRule';
import type { Dictionary } from '@intlayer/types/dictionary';
import { CATALOG_EXTENSION_EXPRESSION } from '../contentRules/resolveContentRules';
import { readV9Content } from '../contentSyntaxMigration/v9ContentReadLayer';
import { getCatalogCodec } from './catalogCodec';
import { getCatalogNamespaces } from './catalogNamespaces';
import { type CatalogFile, listCatalogFiles } from './listCatalogFiles';
import { toIntlayerContent } from './messageSyntax';

/**
 * Messages a JS or TS file exports, which only the deprecated JSON plugins
 * read.
 *
 * @throws When the file does not export an object.
 */
const readScriptMessages = async (filePath: string): Promise<SyncContent> => {
  const messages: unknown = await loadExternalFile(filePath, {
    logError: false,
  });

  if (typeof messages !== 'object' || messages === null) {
    throw new TypeError(`${filePath} does not export an object of messages`);
  }

  return messages as SyncContent;
};

/**
 * Reads the messages of a file.
 *
 * @returns `undefined` when the file does not exist, or is empty.
 * @throws When the file is malformed, naming it.
 */
export const readCatalogFile = async (
  { filePath, relativePath, locale }: CatalogFile,
  configuration: Pick<IntlayerConfig, 'internationalization'>
): Promise<{ fileContent: string; messages: SyncContent } | undefined> => {
  const fileContent = await readFile(filePath, 'utf8').catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return undefined;
      throw error;
    }
  );

  if (!fileContent?.trim()) return undefined;

  if (!CATALOG_EXTENSION_EXPRESSION.test(filePath)) {
    return { fileContent, messages: await readScriptMessages(filePath) };
  }

  const codec = await getCatalogCodec(filePath);

  try {
    return {
      fileContent,
      messages: codec.parse(fileContent, {
        locale,
        defaultLocale: configuration.internationalization.defaultLocale,
      }),
    };
  } catch (error) {
    throw new Error(
      `${relativePath} cannot be read: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error }
    );
  }
};

/**
 * Dictionaries a message file holds, as Intlayer content.
 *
 * Their `filePath` tells where they come from, and which rule they follow.
 */
const getFileDictionaries = (
  file: CatalogFile,
  messages: SyncContent,
  configuration: IntlayerConfig
): Dictionary[] => {
  const { rule, contentPath, relativePath, locale } = file;
  const { defaultLocale } = configuration.internationalization;
  const namespaces = getCatalogNamespaces(messages, contentPath.splitKeys);

  return Object.entries(namespaces).map(([namespace, content]) => {
    const key = contentPath.splitKeys === false ? file.key : namespace;

    return {
      key,
      locale,
      localId: `${key}::local::${relativePath}`,
      location:
        rule.plugin?.contentRule?.location ??
        configuration.dictionary?.location ??
        LOCATION,
      ...(locale !== defaultLocale && { filled: true }),
      ...(rule.priority !== 0 && { priority: rule.priority }),
      filePath: relativePath,
      format: 'intlayer',
      content: toIntlayerContent(
        readV9Content(content, relativePath, configuration),
        contentPath.syntax,
        contentPath.hasTextVariables
      ),
    } as Dictionary;
  });
};

/**
 * Loads the dictionaries of the message files.
 *
 * A malformed file is reported and left out, so a typo does not stop a dev
 * server. It is never written, see `updateCatalogFile`.
 *
 * @param files - Files to load. Default: every message file of the project.
 */
export const loadCatalogDictionaries = async (
  configuration: IntlayerConfig,
  files?: CatalogFile[],
  options?: {
    /** Called with the absolute path of each malformed file. */
    onUnreadable?: (filePath: string) => void;
  }
): Promise<Dictionary[]> => {
  const catalogFiles = files ?? (await listCatalogFiles(configuration));

  const dictionaries = await parallelize(catalogFiles, async (file) => {
    try {
      const catalog = await readCatalogFile(file, configuration);

      return catalog
        ? getFileDictionaries(file, catalog.messages, configuration)
        : [];
    } catch (error) {
      getAppLogger(configuration)(
        [
          `Skipped ${colorizePath(file.relativePath)}:`,
          error instanceof Error ? error.message : String(error),
        ],
        { level: 'error' }
      );
      options?.onUnreadable?.(file.filePath);

      return [];
    }
  });

  return dictionaries.flat();
};
