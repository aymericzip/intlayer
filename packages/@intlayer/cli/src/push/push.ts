import * as fsPromises from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { getPushableDictionaries } from '@intlayer/config/client';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { hasDeclarationExtension, parallelize } from '@intlayer/config/utils';
import {
  formatDictionaries,
  loadContentDeclarations,
  prepareIntlayer,
  writeContentDeclaration,
} from '@intlayer/engine/build';
import { getMessageFileFormat } from '@intlayer/engine/catalog';
import {
  listDictionaries,
  type ListGitFilesOptions,
  listGitFiles,
  logConfigDetails,
} from '@intlayer/engine/cli';
import { isWritableDeclaration } from '@intlayer/engine/contentRules';
import {
  type DictionaryStatusTone,
  formatDictionaryStatusRows,
  formatPath,
} from '@intlayer/engine/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { loadPrompts } from '../loadPrompts';
import { PushLogger, type PushStatus } from '../pushLog';
import { checkCMSAuth, getAuthenticatedAPI } from '../utils/checkAccess';
import { selectCmsEnvironment } from '../utils/selectCmsEnvironment';
import { formatPushError } from './formatPushError';

type PushOptions = {
  deleteLocaleDictionary?: boolean;
  keepLocaleDictionary?: boolean;
  dictionaries?: string[];
  gitOptions?: ListGitFilesOptions;
  configOptions?: GetConfigurationOptions;
  build?: boolean;
};

type DictionariesStatus = {
  dictionary: Dictionary;
  status: PushStatus['status'];
  error?: Error;
  errorMessage?: string;
};

const statusTones: Record<PushStatus['status'], DictionaryStatusTone> = {
  pending: 'pending',
  pushing: 'pending',
  pushed: 'success',
  modified: 'success',
  'up-to-date': 'neutral',
  error: 'error',
};

/**
 * Get all local dictionaries and push them simultaneously.
 */
export const push = async (options?: PushOptions): Promise<void> => {
  const config = getConfiguration(options?.configOptions);
  logConfigDetails(options?.configOptions);

  const appLogger = getAppLogger(config);

  if (options?.build === true) {
    await prepareIntlayer(config, { forceRun: true });
  } else if (typeof options?.build === 'undefined') {
    await prepareIntlayer(config);
  }

  try {
    const deleteOption = options?.deleteLocaleDictionary;
    const keepOption = options?.keepLocaleDictionary;

    // Checked before anything is sent to the CMS
    if (deleteOption && keepOption) {
      throw new Error(
        'Cannot specify both --deleteLocaleDictionary and --keepLocaleDictionary options.'
      );
    }

    const hasCMSAuth = await checkCMSAuth(
      config,
      true,
      true,
      options?.configOptions?.env
    );

    if (!hasCMSAuth) {
      process.exitCode = 1;
      return;
    }

    const intlayerAPI = await getAuthenticatedAPI(config);

    await selectCmsEnvironment(
      options?.configOptions?.env,
      intlayerAPI,
      config
    );

    // Remote entries in the runtime cache are CMS copies. They can carry
    // the same key and file path as a hybrid declaration.
    const localDictionaries = Object.values(getUnmergedDictionaries(config))
      .flat()
      .filter((dictionary) => dictionary.location !== 'remote');

    // The runtime build skips local declarations marked as remote.
    const builtPaths = getDictionaryPaths(localDictionaries, config);
    const unbuiltPaths = (await listDictionaries(config)).filter(
      (filePath) => !builtPaths.has(resolve(filePath))
    );
    if (unbuiltPaths.length > 0) {
      const remoteDeclarations = await loadContentDeclarations(
        unbuiltPaths,
        config,
        undefined,
        { remoteOnly: true }
      );
      localDictionaries.push(...(await formatDictionaries(remoteDeclarations)));
    }

    let dictionaries = getPushableDictionaries(
      localDictionaries,
      config.dictionary?.location
    );

    // Check if the dictionaries list is empty after filtering by location
    if (dictionaries.length === 0) {
      appLogger(
        `No dictionaries found to push. Only dictionaries with location ${colorize('remote', ANSIColors.BLUE, ANSIColors.RESET)}, ${colorize('hybrid', ANSIColors.BLUE, ANSIColors.RESET)} or selected custom locations are pushed.`,
        { level: 'warn' }
      );
      appLogger(
        `You can set the location in your dictionary file (e.g. ${colorize("{ key: 'my-key', location: 'hybrid', ... }", ANSIColors.BLUE, ANSIColors.RESET)} or globally in your intlayer.config.ts file (e.g. ${colorize("{ dictionary: { location: 'hybrid' } }", ANSIColors.BLUE, ANSIColors.RESET)}).`,
        { level: 'info' }
      );
      return;
    }

    if (options?.dictionaries) {
      const existingDictionariesKeys = new Set(
        localDictionaries.map((dictionary) => dictionary.key)
      );
      // Check if the provided dictionaries exist
      const noneExistingDictionariesOption = options.dictionaries.filter(
        (dictionaryId) => !existingDictionariesKeys.has(dictionaryId)
      );

      if (noneExistingDictionariesOption.length > 0) {
        appLogger(
          `The following dictionaries do not exist: ${noneExistingDictionariesOption.join(
            ', '
          )} and have been ignored.`,
          {
            level: 'error',
          }
        );
      }

      // Filter the dictionaries from the provided list of IDs
      dictionaries = dictionaries.filter((dictionary) =>
        options.dictionaries?.includes(dictionary.key)
      );
    }

    if (options?.gitOptions) {
      const gitFiles = await listGitFiles(options.gitOptions);

      dictionaries = dictionaries.filter((dictionary) =>
        gitFiles.includes(
          join(config.system.baseDir, dictionary.filePath ?? '')
        )
      );
    }

    // Check if the dictionaries list is empty
    if (dictionaries.length === 0) {
      appLogger('No local dictionaries found', {
        level: 'error',
      });
      return;
    }

    appLogger('Pushing dictionaries:');

    // Prepare dictionaries statuses
    const dictionariesStatuses: DictionariesStatus[] = dictionaries.map(
      (dictionary) => ({
        dictionary,
        status: 'pending',
      })
    );

    const logger = new PushLogger();
    const setStatus = (
      statusObj: DictionariesStatus,
      status: PushStatus['status']
    ): void => {
      statusObj.status = status;
      logger.update([
        {
          dictionaryKey: statusObj.dictionary.key,
          localId: statusObj.dictionary.localId,
          status,
        },
      ]);
    };
    const setError = (statusObj: DictionariesStatus, error: unknown): void => {
      statusObj.error = error instanceof Error ? error : undefined;
      statusObj.errorMessage = formatPushError(statusObj.dictionary, error);
      setStatus(statusObj, 'error');
    };

    for (const statusObj of dictionariesStatuses) {
      setStatus(statusObj, 'pending');
    }

    const processDictionary = async (
      statusObj: DictionariesStatus
    ): Promise<void> => {
      setStatus(statusObj, 'pushing');

      try {
        const messageFile = await getMessageFileFormat(
          statusObj.dictionary,
          config
        );
        const pushResult = await intlayerAPI.dictionary.pushDictionaries([
          { ...statusObj.dictionary, ...(messageFile && { messageFile }) },
        ]);

        const localDictionary = statusObj.dictionary;
        const matchesDeclaration = (dictionary: {
          key: string;
          localId?: string;
        }) =>
          dictionary.key === localDictionary.key &&
          dictionary.localId === localDictionary.localId;

        const {
          newDictionaries = [],
          updatedDictionaries = [],
          upToDateDictionaries = [],
          error: rejectedDictionaries = [],
        } = pushResult.data ?? {};

        // The backend reports rejected dictionaries in the response body
        // instead of failing the request.
        const rejected = rejectedDictionaries.find(matchesDeclaration);
        if (rejected) {
          setError(statusObj, new Error(rejected.message));
          return;
        }

        const updated = updatedDictionaries.find(matchesDeclaration);
        const created = newDictionaries.find(matchesDeclaration);
        const result =
          updated ?? created ?? upToDateDictionaries.find(matchesDeclaration);

        if (!result) {
          setError(
            statusObj,
            new Error('The server response does not include this dictionary')
          );
          return;
        }

        // A remote dictionary is not kept locally, so its file gets no id
        if (
          localDictionary.location !== 'remote' &&
          (await isWritableDeclaration(localDictionary.filePath, config))
        ) {
          await writeContentDeclaration(
            { ...localDictionary, id: result.id },
            config
          );
        }
        setStatus(
          statusObj,
          updated ? 'modified' : created ? 'pushed' : 'up-to-date'
        );
      } catch (error) {
        setError(statusObj, error);
      }
    };

    // Process dictionaries in parallel with a concurrency limit (reuse parallelize)
    await parallelize(dictionariesStatuses, processDictionary, 5);

    // Stop the logger and render final state
    logger.finish();

    for (const line of formatDictionaryStatusRows(
      dictionariesStatuses.map(({ dictionary, status }) => ({
        dictionaryKey: dictionary.key,
        localId: dictionary.localId,
        labels: [{ status, tone: statusTones[status] }],
      }))
    )) {
      appLogger(line);
    }

    // Output any error messages
    for (const statusObj of dictionariesStatuses) {
      if (statusObj.errorMessage) {
        process.exitCode = 1;
        appLogger(statusObj.errorMessage, {
          level: 'error',
        });
      }
    }

    if (keepOption) return;

    const remoteDictionaries = dictionariesStatuses
      .filter(
        ({ status, dictionary }) =>
          (status === 'pushed' || status === 'modified') &&
          dictionary.location === 'remote' &&
          // A message file holds other dictionaries: never deleted
          hasDeclarationExtension(
            dictionary.filePath ?? '',
            config.content?.rules
          )
      )
      .map(({ dictionary }) => dictionary);
    if (remoteDictionaries.length === 0) return;

    if (!deleteOption) {
      const { confirm, isCancel } = await loadPrompts();
      const remoteDictionariesKeys = remoteDictionaries.map(
        (dictionary) => dictionary.key
      );
      const shouldDelete = await confirm({
        message: `Do you want to delete the local dictionaries that were successfully pushed? ${colorize('(Dictionaries:', ANSIColors.GREY, ANSIColors.RESET)} ${colorizeKey(remoteDictionariesKeys)}${colorize(')', ANSIColors.GREY, ANSIColors.RESET)}`,
        initialValue: false,
      });

      if (isCancel(shouldDelete) || !shouldDelete) return;
    }

    await deleteLocalDictionaries(remoteDictionaries, config);
  } catch (error) {
    process.exitCode = 1;
    appLogger(error, {
      level: 'error',
    });
  }
};

/** Resolve declaration paths from the project root, including with --base-dir. */
const getDictionaryPaths = (
  dictionaries: Dictionary[],
  config: IntlayerConfig
) =>
  new Set(
    dictionaries.flatMap(({ filePath }) =>
      filePath ? [resolve(config.system.baseDir, filePath)] : []
    )
  );

const deleteLocalDictionaries = async (
  dictionariesToDelete: Dictionary[],
  config: IntlayerConfig
): Promise<void> => {
  const appLogger = getAppLogger(config);

  for (const filePath of getDictionaryPaths(dictionariesToDelete, config)) {
    try {
      const stats = await fsPromises.lstat(filePath);

      if (stats.isFile()) {
        await fsPromises.unlink(filePath);
        appLogger(`Deleted file ${formatPath(filePath)}`, {});
      } else if (stats.isDirectory()) {
        appLogger(`Path is a directory ${formatPath(filePath)}, skipping.`, {});
      } else {
        appLogger(
          `Unknown file type for ${formatPath(filePath)}, skipping.`,
          {}
        );
      }
    } catch (err) {
      appLogger(`Error deleting ${formatPath(filePath)}: ${err}`, {
        level: 'error',
      });
    }
  }
};
