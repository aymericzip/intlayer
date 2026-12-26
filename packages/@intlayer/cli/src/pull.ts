import * as ANSIColors from '@intlayer/config/colors';
import { getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { parallelize } from '@intlayer/config/utils';
import type { DictionaryStatus } from '@intlayer/engine/build';
import { logConfigDetails } from '@intlayer/engine/cli';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Dictionary } from '@intlayer/types/dictionary';
import { PullLogger, type PullStatus } from './push/pullLog';
import { checkCMSAuth, getAuthenticatedAPI } from './utils/checkAccess';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';
import { writePulledDictionary } from './writePulledDictionary';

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

    const dictionaryKeys = Object.keys(distantDictionariesUpdateTimeStamp);

    // Check if dictionaries list is empty
    if (dictionaryKeys.length === 0) {
      appLogger('No dictionaries to fetch', {
        level: 'error',
      });
      return [];
    }

    appLogger('Fetching dictionaries:');

    // Prepare dictionaries statuses
    const dictionariesStatuses = dictionaryKeys.map(
      (dictionaryKey): DictionariesStatus => ({
        dictionaryKey,
        status: 'pending',
      })
    );

    // Initialize aggregated logger
    const logger = new PullLogger();
    logger.update(
      dictionariesStatuses.map<PullStatus>((s) => ({
        dictionaryKey: s.dictionaryKey,
        status: s.status,
      }))
    );

    const processDictionary = async (
      statusObj: DictionariesStatus
    ): Promise<void> => {
      statusObj.status = 'fetching';
      logger.update([
        { dictionaryKey: statusObj.dictionaryKey, status: 'fetching' },
      ]);

      try {
        // Several records share a key: one per locale file, one per variant
        const { data } = await intlayerAPI.dictionary.getDictionariesByKeys([
          statusObj.dictionaryKey,
        ]);
        // The last updated one first, when a declaration was pushed twice
        const distantDictionaries = (data ?? []).toSorted(
          (dictionary, otherDictionary) =>
            new Date(otherDictionary.updatedAt ?? 0).getTime() -
            new Date(dictionary.updatedAt ?? 0).getTime()
        ) as Dictionary[];

        if (distantDictionaries.length === 0) {
          throw new Error(
            `Dictionary ${statusObj.dictionaryKey} not found on remote`
          );
        }

        const { status, path } = await writePulledDictionary(
          distantDictionaries,
          unmergedDictionariesRecord[statusObj.dictionaryKey] ?? [],
          config,
          options
        );

        statusObj.status = status;
        statusObj.filePath = path;
        logger.update([{ dictionaryKey: statusObj.dictionaryKey, status }]);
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
