import { existsSync } from 'node:fs';
import { join } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import {
  getProjectRequire,
  hasDeclarationExtension,
  parallelize,
} from '@intlayer/config/utils';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import {
  type DictionaryStatus,
  writeContentDeclaration,
} from '@intlayer/engine/build';
import { logConfigDetails } from '@intlayer/engine/cli';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { PullLogger, type PullStatus } from './push/pullLog';
import { checkCMSAuth, getAuthenticatedAPI } from './utils/checkAccess';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';

type PullOptions = {
  dictionaries?: string[];
  newDictionariesPath?: string;
  configOptions?: GetConfigurationOptions;
};

type DictionariesStatus = {
  dictionaryKey: string;
  status: DictionaryStatus | 'pending' | 'fetching' | 'error';
  error?: Error;
  errorMessage?: string;
  /** Content declaration file written for the dictionary */
  filePath?: string;
};

/** Outcome of one dictionary of a pull. */
export type PulledDictionary = Pick<
  DictionariesStatus,
  'dictionaryKey' | 'status' | 'filePath'
>;

/**
 * Writes the CMS content of a dictionary to the files that declare it: each
 * one in its own format, with its own locale.
 */
const writePulledDictionary = async (
  distantDictionary: Dictionary,
  localDictionaries: Dictionary[] | undefined,
  configuration: IntlayerConfig,
  options: PullOptions | undefined
): Promise<{ status: DictionaryStatus; path: string }> => {
  const hybridDictionaries = (localDictionaries ?? []).filter(
    ({ location }) => location === 'hybrid'
  );
  const [mainDictionary] = hybridDictionaries;

  if (!mainDictionary) {
    return await writeContentDeclaration(
      distantDictionary,
      configuration,
      options
    );
  }

  const writeTo = ({ filePath, localId, locale }: Dictionary) =>
    writeContentDeclaration(
      {
        // The local properties are kept, with the remote content
        ...(locale && !distantDictionary.locale
          ? getPerLocaleDictionary(distantDictionary, locale)
          : distantDictionary),
        location: 'hybrid',
        filePath,
        localId,
      },
      configuration,
      options
    );

  if (!mainDictionary.locale) return await writeTo(mainDictionary);

  const isMessageFile = !hasDeclarationExtension(
    mainDictionary.filePath ?? '',
    configuration.content?.rules
  );
  const results = [
    // Written with every locale, as one may not have its file yet
    ...(isMessageFile
      ? [await writeTo({ ...mainDictionary, locale: undefined })]
      : []),
    ...(await Promise.all(
      hybridDictionaries.filter(({ locale }) => locale).map(writeTo)
    )),
  ];

  return results.find(({ status }) => status !== 'up-to-date') ?? results[0]!;
};

/**
 * Fetch distant dictionaries and write them locally,
 * with progress indicators and concurrency control.
 *
 * @returns The outcome of each pulled dictionary (empty when nothing ran).
 */
export const pull = async (
  options?: PullOptions
): Promise<PulledDictionary[]> => {
  const config = getConfiguration(options?.configOptions);
  const appLogger = getAppLogger(config);

  try {
    logConfigDetails(options?.configOptions);

    const hasCMSAuth = await checkCMSAuth(
      config,
      true,
      true,
      options?.configOptions?.env
    );

    if (!hasCMSAuth) {
      process.exitCode = 1;
      return [];
    }

    const intlayerAPI = await getAuthenticatedAPI(config);

    await selectCmsEnvironment(
      options?.configOptions?.env,
      intlayerAPI,
      config
    );

    const unmergedDictionariesRecord = getUnmergedDictionaries(config);

    // Get remote update timestamps map
    const getDictionariesUpdateTimestampResult =
      await intlayerAPI.dictionary.getDictionariesUpdateTimestamp();

    if (!getDictionariesUpdateTimestampResult.data) {
      throw new Error('No distant dictionaries found');
    }

    // Answered by dictionary id: the variants of a key keep the last update
    let distantDictionariesUpdateTimeStamp: Record<string, number> = {};

    for (const { key, updatedAt } of Object.values(
      getDictionariesUpdateTimestampResult.data
    )) {
      distantDictionariesUpdateTimeStamp[key] = Math.max(
        updatedAt,
        distantDictionariesUpdateTimeStamp[key] ?? 0
      );
    }

    // Optional filtering by requested dictionaries
    if (options?.dictionaries) {
      distantDictionariesUpdateTimeStamp = Object.fromEntries(
        Object.entries(distantDictionariesUpdateTimeStamp).filter(([key]) =>
          options.dictionaries?.includes(key)
        )
      );
    }

    // Only `hybrid` dictionaries declared locally receive the CMS content:
    // remote ones live in the CMS only and are never written to disk
    distantDictionariesUpdateTimeStamp = Object.fromEntries(
      Object.entries(distantDictionariesUpdateTimeStamp).filter(([key]) =>
        unmergedDictionariesRecord[key]?.some(
          ({ location }) => location === 'hybrid'
        )
      )
    );

    // Load local cached remote dictionaries (if any)
    const remoteDictionariesPath = join(
      config.system.mainDir,
      'remote_dictionaries.cjs'
    );
    const requireFunction = config.build?.require ?? getProjectRequire();
    const remoteDictionariesRecord: Record<string, any> = existsSync(
      remoteDictionariesPath
    )
      ? (requireFunction(remoteDictionariesPath) as any)
      : {};

    // Determine which keys need fetching by comparing updatedAt with local cache
    const entries = Object.entries(distantDictionariesUpdateTimeStamp);
    const keysToFetch = entries
      .filter(([key, remoteUpdatedAt]) => {
        if (!remoteUpdatedAt) return true;

        const local = (remoteDictionariesRecord as any)[key];
        if (!local) return true;
        const localUpdatedAtRaw = (local as any)?.updatedAt as
          | number
          | string
          | undefined;
        const localUpdatedAt =
          typeof localUpdatedAtRaw === 'number'
            ? localUpdatedAtRaw
            : localUpdatedAtRaw
              ? new Date(localUpdatedAtRaw).getTime()
              : undefined;
        if (typeof localUpdatedAt !== 'number') return true;
        return remoteUpdatedAt > localUpdatedAt;
      })
      .map(([key]) => key);

    const cachedKeys = entries
      .filter(([key, remoteUpdatedAt]) => {
        const local = (remoteDictionariesRecord as any)[key];
        const localUpdatedAtRaw = (local as any)?.updatedAt as
          | number
          | string
          | undefined;
        const localUpdatedAt =
          typeof localUpdatedAtRaw === 'number'
            ? localUpdatedAtRaw
            : localUpdatedAtRaw
              ? new Date(localUpdatedAtRaw).getTime()
              : undefined;
        return (
          typeof localUpdatedAt === 'number' &&
          typeof remoteUpdatedAt === 'number' &&
          localUpdatedAt >= remoteUpdatedAt
        );
      })
      .map(([key]) => key);

    // Check if dictionaries list is empty
    if (entries.length === 0) {
      appLogger('No dictionaries to fetch', {
        level: 'error',
      });
      return [];
    }

    appLogger('Fetching dictionaries:');

    // Prepare dictionaries statuses
    const dictionariesStatuses: DictionariesStatus[] = [
      ...cachedKeys.map((dictionaryKey) => ({
        dictionaryKey,
        status: 'imported' as DictionaryStatus,
      })),
      ...keysToFetch.map((dictionaryKey) => ({
        dictionaryKey,
        status: 'pending' as const,
      })),
    ];

    // Initialize aggregated logger
    const logger = new PullLogger();
    logger.update(
      dictionariesStatuses.map<PullStatus>((s) => ({
        dictionaryKey: s.dictionaryKey,
        status: s.status,
      }))
    );

    const successfullyFetchedDictionaries: Dictionary[] = [];

    const processDictionary = async (
      statusObj: DictionariesStatus
    ): Promise<void> => {
      const isCached =
        statusObj.status === 'imported' || statusObj.status === 'up-to-date';

      if (!isCached) {
        statusObj.status = 'fetching';
        logger.update([
          { dictionaryKey: statusObj.dictionaryKey, status: 'fetching' },
        ]);
      }

      try {
        let sourceDictionary: Dictionary | undefined;

        if (isCached) {
          sourceDictionary = remoteDictionariesRecord[
            statusObj.dictionaryKey
          ] as Dictionary | undefined;
        }

        if (!sourceDictionary) {
          // Fetch the dictionary
          const getDictionaryResult =
            await intlayerAPI.dictionary.getDictionary(statusObj.dictionaryKey);

          sourceDictionary = getDictionaryResult.data as Dictionary | undefined;
        }

        if (!sourceDictionary) {
          throw new Error(
            `Dictionary ${statusObj.dictionaryKey} not found on remote`
          );
        }

        const { status, path } = await writePulledDictionary(
          sourceDictionary,
          unmergedDictionariesRecord[statusObj.dictionaryKey],
          config,
          options
        );

        statusObj.status = status;
        statusObj.filePath = path;
        logger.update([{ dictionaryKey: statusObj.dictionaryKey, status }]);

        successfullyFetchedDictionaries.push(sourceDictionary);
      } catch (error) {
        statusObj.status = 'error';
        statusObj.error = error as Error;
        statusObj.errorMessage = `Error fetching dictionary ${statusObj.dictionaryKey}: ${error}`;
        logger.update([
          { dictionaryKey: statusObj.dictionaryKey, status: 'error' },
        ]);
      }
    };

    // Process dictionaries in parallel with concurrency limit
    await parallelize(dictionariesStatuses, processDictionary, 5);

    // Stop the logger and render final state
    logger.finish();

    // Per-dictionary summary
    const iconFor = (status: DictionariesStatus['status']) => {
      switch (status) {
        case 'fetched':
        case 'imported':
        case 'updated':
        case 'up-to-date':
        case 'reimported in JSON':
        case 'new content file':
          return '✔';
        case 'error':
          return '✖';
        default:
          return '⏲';
      }
    };

    const colorFor = (status: DictionariesStatus['status']) => {
      switch (status) {
        case 'fetched':
        case 'imported':
        case 'updated':
        case 'up-to-date':
          return ANSIColors.GREEN;
        case 'reimported in JSON':
        case 'new content file':
          return ANSIColors.YELLOW;
        case 'error':
          return ANSIColors.RED;
        default:
          return ANSIColors.BLUE;
      }
    };

    for (const s of dictionariesStatuses) {
      const icon = iconFor(s.status);
      const color = colorFor(s.status);
      appLogger(
        ` - ${s.dictionaryKey} ${ANSIColors.GREY}[${color}${icon} ${s.status}${ANSIColors.GREY}]${ANSIColors.RESET}`
      );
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

    return dictionariesStatuses.map(({ dictionaryKey, status, filePath }) => ({
      dictionaryKey,
      status,
      filePath,
    }));
  } catch (error) {
    process.exitCode = 1;
    appLogger(error, {
      level: 'error',
    });

    return [];
  }
};
