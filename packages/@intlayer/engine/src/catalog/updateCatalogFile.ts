import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { assertPathInProject } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { SyncContent } from '@intlayer/types/contentRule';
import { getPathHash } from '../utils/getPathHash';
import { withFileLock } from '../utils/withFileLock';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { applyCatalogUpdate, type CatalogUpdate } from './applyCatalogUpdate';
import { getCatalogCodec } from './catalogCodec';
import { getIsNestedCatalog } from './catalogNamespaces';
import { type CatalogFile, listCatalogFiles } from './listCatalogFiles';
import { readCatalogFile } from './loadCatalogDictionaries';
import { getMessageDialect } from './messageSyntax';

/**
 * Whether the ids of a new file are nested, as in the other files of the
 * rule: both shapes are valid, and only the project tells which one it uses.
 */
const getIsNestedByDefault = async (
  file: CatalogFile,
  configuration: IntlayerConfig
): Promise<boolean> => {
  if (file.contentPath.splitKeys !== 'key-prefix') return false;

  const siblings = (await listCatalogFiles(configuration)).filter(
    ({ contentPath, filePath }) =>
      contentPath === file.contentPath && filePath !== file.filePath
  );

  for (const sibling of siblings) {
    const catalog = await readCatalogFile(sibling, configuration).catch(
      () => undefined
    );
    const isNested = catalog && getIsNestedCatalog(catalog.messages);

    if (isNested !== undefined) return isNested;
  }

  return false;
};

const writeUpdates = async (
  file: CatalogFile,
  updates: CatalogUpdate[],
  configuration: IntlayerConfig
): Promise<boolean> => {
  const { system, internationalization } = configuration;
  const { filePath, rule, locale } = file;

  if (rule.isReadOnly && file.field === 'content') {
    throw new Error(
      `${file.relativePath} is read-only (\`readOnly\` of ${rule.label}): set a \`fill\` to write the translations elsewhere.`
    );
  }

  // The deprecated plugins could write anywhere
  if (!rule.plugin) assertPathInProject(filePath, configuration);

  const lockPath = join(
    system.cacheDir,
    'catalog-locks',
    `${getPathHash(filePath)}.lock`
  );

  // Bundler workers write to the same file in parallel
  return await withFileLock(lockPath, async () => {
    // Throws on a malformed file, which is thus never replaced
    const catalog = await readCatalogFile(file, configuration);
    const isNestedByDefault = catalog
      ? false
      : await getIsNestedByDefault(file, configuration);
    let messages: SyncContent;

    try {
      messages = updates.reduce<SyncContent>(
        (content, update) =>
          applyCatalogUpdate(
            content,
            update,
            file.contentPath,
            isNestedByDefault,
            getMessageDialect(rule, file.contentPath.syntax)
          ),
        catalog?.messages ?? {}
      );
    } catch (error) {
      throw new Error(`${file.relativePath}: ${(error as Error).message}`, {
        cause: error,
      });
    }

    if (!catalog && Object.keys(messages).length === 0) return false;
    // A script exporting computed messages can be left as it is, not edited
    if (catalog && isDeepStrictEqual(catalog.messages, messages)) return false;

    const codec = await getCatalogCodec(filePath);
    let fileContent: string;

    try {
      fileContent = codec.serialize(
        messages,
        { locale, defaultLocale: internationalization.defaultLocale },
        catalog?.fileContent,
        catalog?.messages
      );
    } catch (error) {
      throw new Error(`${file.relativePath}: ${(error as Error).message}`, {
        cause: error,
      });
    }

    await mkdir(dirname(filePath), { recursive: true });

    return await writeFileIfChanged(filePath, fileContent, {
      tempDir: system.tempDir,
    });
  });
};

type PendingUpdates = {
  updates: CatalogUpdate[];
  result: Promise<boolean>;
};

/** Updates waiting for the write in progress on the same file. */
const pendingUpdates = new Map<string, PendingUpdates>();
/** Last write of each file, which the next one waits for. */
const lastWrites = new Map<string, Promise<unknown>>();

/**
 * Updates some dictionaries of a message file, and leaves the rest of the
 * file as it is: the other dictionaries, the messages that did not change,
 * the comments and the layout. The file is not touched when nothing changed.
 *
 * Updates of the same file requested meanwhile are written at once.
 *
 * @returns Whether the file was written.
 * @throws When the current file is malformed, or read-only.
 */
export const updateCatalogFile = (
  file: CatalogFile,
  updates: CatalogUpdate[],
  configuration: IntlayerConfig
): Promise<boolean> => {
  const { filePath } = file;
  const pending = pendingUpdates.get(filePath);

  if (pending) {
    pending.updates.push(...updates);
    return pending.result;
  }

  const queuedUpdates = [...updates];
  const previousWrite = lastWrites.get(filePath) ?? Promise.resolve();
  const result = previousWrite
    .catch(() => undefined)
    .then(() => {
      pendingUpdates.delete(filePath);

      return writeUpdates(file, queuedUpdates, configuration);
    });

  pendingUpdates.set(filePath, { updates: queuedUpdates, result });
  lastWrites.set(filePath, result);

  const forgetWrite = () => {
    if (lastWrites.get(filePath) === result) lastWrites.delete(filePath);
  };
  result.then(forgetWrite, forgetWrite);

  return result;
};
