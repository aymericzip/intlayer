import { basename, extname } from 'node:path';
import { getAppLogger } from '@intlayer/config/logger';
import {
  DEFAULT_DECLARATION_SUFFIX,
  getDeclarationSuffixes,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getContentSourceLoaders } from '../catalog/getContentSourceLoaders';
import { findRuleForContentFile } from '../contentRules/findContentRule';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { filterInvalidDictionaries } from '../filterInvalidDictionaries';
import { formatDictionaries } from '../formatDictionary';
import {
  type DictionaryStatusLabel,
  type DictionaryStatusRow,
  type DictionaryStatusTone,
  formatDictionaryStatusRows,
} from '../utils/formatDictionaryStatusRows';
import { isRemoteDictionariesEnabled } from './isRemoteDictionariesEnabled';
import { loadContentDeclarations } from './loadContentDeclaration';
import { loadRemoteDictionaries } from './loadRemoteDictionaries';
import { DictionariesLogger, getDictionaryStatusId } from './log';

export type DictionariesStatus = {
  dictionaryKey: string;
  /** Set for local declarations: several files can declare the same key. */
  localId?: string;
  type: 'local' | 'remote';
  status:
    | 'pending' // Key found but not fetched yet
    | 'fetching' // If dictionary fetch is in progress
    | 'fetched' // If dictionary fetch succeeded
    | 'error' // If dictionary fetch failed
    | 'imported' // If dictionary already fetched and still up to date
    | 'found' // If dictionary key is found but promise is not resolved yet (ex: fetching distant content)
    | 'building' // If dictionary is being built
    | 'built'; // If dictionary is built;
  error?: string;
};

let loadDictionariesStatus: DictionariesStatus[] = [];
const logger = new DictionariesLogger();

const setLoadDictionariesStatus = (statuses: DictionariesStatus[]) => {
  const updated: DictionariesStatus[] = [...loadDictionariesStatus];

  for (const incoming of statuses) {
    const incomingId = getDictionaryStatusId(incoming);
    const index = updated.findIndex(
      (status) => getDictionaryStatusId(status) === incomingId
    );
    if (index >= 0) {
      updated[index] = incoming;
    } else {
      updated.push(incoming);
    }
  }

  loadDictionariesStatus = updated;

  return updated;
};

const updateRemoteStatus = (statuses: DictionariesStatus[]) => {
  setLoadDictionariesStatus(statuses);
  logger.updateRemote(statuses);
};

const validateDictionaries = async (
  dictionaries: Dictionary[],
  configuration: IntlayerConfig
): Promise<Dictionary[]> =>
  await formatDictionaries(
    await filterInvalidDictionaries(dictionaries, configuration)
  );

/**
 * Groups the content declarations by source: the name of their content rule,
 * the suffix of the files otherwise (`.content`, `.i18n`).
 */
const groupDeclarationsBySource = async (
  filePaths: string[],
  configuration: IntlayerConfig
): Promise<Map<string, string[]>> => {
  const rules = await resolveContentRules(configuration);
  const suffixes = getDeclarationSuffixes(configuration.content?.rules);
  const filesBySource = new Map<string, string[]>();

  for (const filePath of filePaths) {
    const match = findRuleForContentFile(
      filePath,
      rules,
      configuration.system.baseDir
    );
    const suffix = suffixes.find((candidate) =>
      basename(filePath).includes(`${candidate}.`)
    );
    const name = match?.rule.rule.name ?? suffix ?? extname(filePath);

    filesBySource.set(name, [...(filesBySource.get(name) ?? []), filePath]);
  }

  const [defaultSuffix] = suffixes;

  // The order of the files changes from a build to the next
  return new Map(
    [...filesBySource].sort(
      ([first], [second]) =>
        Number(second === defaultSuffix) - Number(first === defaultSuffix) ||
        first.localeCompare(second)
    )
  );
};

const getStatusTone = (
  status: DictionariesStatus['status']
): DictionaryStatusTone => {
  switch (status) {
    case 'built':
    case 'imported':
    case 'fetched':
      return 'success';
    case 'error':
      return 'error';
    default:
      return 'pending';
  }
};

const toStatusLabel = (
  name: string,
  status: DictionariesStatus | undefined
): DictionaryStatusLabel | undefined =>
  status && { name, status: status.status, tone: getStatusTone(status.status) };

/**
 * Builds one row per local declaration. The distant status of a key goes on
 * its first row, or on a row of its own when the key has no local declaration.
 */
const getSummaryRows = (
  statuses: DictionariesStatus[]
): DictionaryStatusRow[] => {
  const remoteStatusByKey = new Map(
    statuses
      .filter(({ type }) => type === 'remote')
      .map((status) => [status.dictionaryKey, status])
  );
  const localStatuses = statuses
    .filter(({ type }) => type === 'local')
    .sort((statusA, statusB) =>
      (statusA.localId ?? '').localeCompare(statusB.localId ?? '')
    );

  const rows: DictionaryStatusRow[] = [];
  const keysWithRemoteLabel = new Set<string>();

  for (const localStatus of localStatuses) {
    const { dictionaryKey } = localStatus;
    const remoteStatus = keysWithRemoteLabel.has(dictionaryKey)
      ? undefined
      : remoteStatusByKey.get(dictionaryKey);
    keysWithRemoteLabel.add(dictionaryKey);

    rows.push({
      dictionaryKey,
      localId: localStatus.localId,
      labels: [
        toStatusLabel('local', localStatus),
        toStatusLabel('distant', remoteStatus),
      ],
    });
  }

  for (const [dictionaryKey, remoteStatus] of remoteStatusByKey) {
    if (keysWithRemoteLabel.has(dictionaryKey)) continue;

    rows.push({
      dictionaryKey,
      labels: [undefined, toStatusLabel('distant', remoteStatus)],
    });
  }

  return rows;
};

const printSummary = (
  configuration: IntlayerConfig,
  hasOtherSources: boolean
) => {
  if (configuration.log.mode !== 'verbose') return;

  const appLogger = getAppLogger(configuration);
  const hasRemoteDictionaries = loadDictionariesStatus.some(
    ({ type }) => type === 'remote'
  );

  for (const line of formatDictionaryStatusRows(
    getSummaryRows(loadDictionariesStatus),
    // Name the source only when declarations are not the only one
    { showLocation: hasRemoteDictionaries || hasOtherSources }
  )) {
    appLogger(line);
  }
};

export const loadDictionaries = async (
  contentDeclarationsPaths: string[] | string,
  configuration: IntlayerConfig
): Promise<{
  /** Content declarations (`.content.ts`). */
  localDictionaries: Dictionary[];
  /** Message files and adapters of the content rules. */
  ruleDictionaries: Dictionary[];
  remoteDictionaries: Dictionary[];
  /** Content the `plugins` of the configuration load. */
  pluginDictionaries: Dictionary[];
  time: {
    /** Content declarations and content rules. */
    localDictionaries: number;
    remoteDictionaries: number;
    pluginDictionaries: number;
  };
}> => {
  const loadDictionariesStartTime = Date.now();
  const appLogger = getAppLogger(configuration);

  appLogger('Dictionaries:', { isVerbose: true });

  const hasRemoteDictionaries = isRemoteDictionariesEnabled(configuration);

  if (hasRemoteDictionaries) {
    // We expect to fetch remote dictionaries soon; suppress a transient local-only render
    logger.setExpectRemote(true);
  }

  // Started first so the CMS round trips (OAuth2 token, update timestamps)
  // overlap plugin and local loading instead of running after them.
  const remoteDictionariesPromise: Promise<Dictionary[]> = hasRemoteDictionaries
    ? loadRemoteDictionaries(configuration, updateRemoteStatus, {
        onStartRemoteCheck: () => logger.startRemoteCheck(),
        onStopRemoteCheck: () => logger.stopRemoteCheck(),
        onError: (error) => logger.setRemoteError(error),
      }).then((dictionaries) =>
        validateDictionaries(dictionaries, configuration)
      )
    : Promise.resolve([]);

  // Awaited later; this keeps an early rejection from being reported as unhandled
  remoteDictionariesPromise.catch(() => undefined);

  const files = Array.isArray(contentDeclarationsPaths)
    ? contentDeclarationsPaths
    : [contentDeclarationsPaths];
  const [declarationSources, sourceLoaders] = await Promise.all([
    groupDeclarationsBySource(files, configuration),
    getContentSourceLoaders(configuration),
  ]);
  const ruleLoaders = sourceLoaders.filter(({ type }) => type === 'rule');
  const pluginLoaders = sourceLoaders.filter(({ type }) => type === 'plugin');

  const [declarationSuffix = DEFAULT_DECLARATION_SUFFIX] =
    getDeclarationSuffixes(configuration.content?.rules);

  // An empty project, or one whose rules changed the extension while its files
  // kept the former one, still says what it looks for
  if (
    declarationSources.size === 0 &&
    (sourceLoaders.length === 0 ||
      declarationSuffix !== DEFAULT_DECLARATION_SUFFIX)
  ) {
    declarationSources.set(declarationSuffix, []);
  }

  logger.setPluginNames(pluginLoaders.map(({ name }) => name));

  // One source after the other, in the order of their lines in the logs
  const localDictionaries: Dictionary[] = [];

  for (const [sourceName, sourceFiles] of declarationSources) {
    logger.startSource(`declaration:${sourceName}`, sourceName);

    const dictionaries = await loadContentDeclarations(
      sourceFiles,
      configuration,
      (statuses) => {
        setLoadDictionariesStatus(statuses);
        logger.updateSource(`declaration:${sourceName}`, statuses);
      }
    ).then((declarations) => validateDictionaries(declarations, configuration));

    // No status is sent for a source without any valid declaration
    logger.updateSource(`declaration:${sourceName}`, []);
    localDictionaries.push(...dictionaries);
  }

  const ruleDictionaries: Dictionary[] = [];

  for (const [index, { name, load }] of ruleLoaders.entries()) {
    const sourceId = `rule:${index}`;
    logger.startSource(sourceId, name);

    try {
      const dictionaries = await validateDictionaries(
        await load(),
        configuration
      );

      ruleDictionaries.push(...dictionaries);
      logger.finishSource(sourceId, dictionaries.length);
    } catch (error) {
      logger.setSourceError(sourceId, error as Error);
    }
  }

  const localDictionariesTime = Date.now();

  const localDictionariesStatus = localDictionaries.map(
    (dictionary) =>
      ({
        dictionaryKey: dictionary.key,
        localId: dictionary.localId,
        type: 'local',
        status: 'built',
      }) as const
  );

  setLoadDictionariesStatus(localDictionariesStatus);

  // The plugins share a line: they load at once
  const pluginDictionaries: Dictionary[] = (
    await Promise.all(
      pluginLoaders.map(async ({ name, load }) => {
        try {
          return await validateDictionaries(await load(), configuration);
        } catch (error) {
          logger.setPluginError(error as Error, name);

          return [];
        }
      })
    )
  ).flat();

  logger.setPluginTotal(pluginDictionaries.length);
  logger.setPluginDone(pluginDictionaries.length);

  const pluginDictionariesTime = Date.now();

  const remoteDictionaries: Dictionary[] = await remoteDictionariesPromise;

  const remoteDictionariesTime = Date.now();

  // Stop spinner and show final progress line(s)
  logger.finish();

  printSummary(
    configuration,
    ruleDictionaries.length + pluginDictionaries.length > 0
  );

  return {
    localDictionaries,
    ruleDictionaries,
    remoteDictionaries,
    pluginDictionaries,
    time: {
      localDictionaries: localDictionariesTime - loadDictionariesStartTime,
      remoteDictionaries: remoteDictionariesTime - pluginDictionariesTime,
      pluginDictionaries: pluginDictionariesTime - localDictionariesTime,
    },
  };
};
