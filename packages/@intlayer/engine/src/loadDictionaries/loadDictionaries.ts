import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getEnginePlugins } from '../catalog/getEnginePlugins';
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
  logger.update(statuses);

  return updated;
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
  hasPluginDictionaries: boolean
) => {
  if (configuration.log.mode !== 'verbose') return;

  const appLogger = getAppLogger(configuration);
  const hasRemoteDictionaries = loadDictionariesStatus.some(
    ({ type }) => type === 'remote'
  );

  for (const line of formatDictionaryStatusRows(
    getSummaryRows(loadDictionariesStatus),
    // Name the source only when local content is not the only one
    { showLocation: hasRemoteDictionaries || hasPluginDictionaries }
  )) {
    appLogger(line);
  }
};

export const loadDictionaries = async (
  contentDeclarationsPaths: string[] | string,
  configuration: IntlayerConfig
): Promise<{
  localDictionaries: Dictionary[];
  remoteDictionaries: Dictionary[];
  pluginDictionaries: Dictionary[];
  time: {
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
    ? loadRemoteDictionaries(configuration, setLoadDictionariesStatus, {
        onStartRemoteCheck: () => logger.startRemoteCheck(),
        onStopRemoteCheck: () => logger.stopRemoteCheck(),
        onError: (error) => logger.setRemoteError(error),
      })
        .then((dictionaries) =>
          filterInvalidDictionaries(dictionaries, configuration)
        )
        .then((dictionaries) => formatDictionaries(dictionaries))
    : Promise.resolve([]);

  // Awaited later; this keeps an early rejection from being reported as unhandled
  remoteDictionariesPromise.catch(() => undefined);

  // Message files, adapters and plugins of the configuration
  const enginePlugins = await getEnginePlugins(configuration);

  const pluginsWithLoadDictionaries = enginePlugins.filter(
    (plugin) => plugin.loadDictionaries
  );

  logger.setPluginNames(pluginsWithLoadDictionaries.map(({ name }) => name));

  const loadPluginDictionariesPromise = pluginsWithLoadDictionaries.map(
    async (plugin) => {
      try {
        const res = await plugin.loadDictionaries?.({
          configuration,
        });

        return (res as Dictionary[] | undefined) ?? [];
      } catch (error) {
        logger.setPluginError(error as Error, plugin.name);

        return [];
      }
    }
  );

  const pluginDictionaries: Dictionary[] = await Promise.all(
    loadPluginDictionariesPromise as Promise<Dictionary[]>[]
  )
    .then((dictionaries) => dictionaries.flat())
    .then((dictionaries) =>
      filterInvalidDictionaries(dictionaries, configuration)
    )
    .then((dictionaries) => formatDictionaries(dictionaries));

  logger.setPluginTotal(pluginDictionaries.length);
  logger.setPluginDone(pluginDictionaries.length);

  const pluginDictionariesTime = Date.now();

  const files = Array.isArray(contentDeclarationsPaths)
    ? contentDeclarationsPaths
    : [contentDeclarationsPaths];

  const localDictionaries: Dictionary[] = await loadContentDeclarations(
    files,
    configuration,
    setLoadDictionariesStatus
  )
    .then((dictionaries) =>
      filterInvalidDictionaries(dictionaries, configuration)
    )
    .then((dictionaries) => formatDictionaries(dictionaries));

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

  const remoteDictionaries: Dictionary[] = await remoteDictionariesPromise;

  const remoteDictionariesTime = Date.now();

  // Stop spinner and show final progress line(s)
  logger.finish();

  printSummary(configuration, pluginDictionaries.length > 0);

  return {
    localDictionaries,
    remoteDictionaries,
    pluginDictionaries,
    time: {
      localDictionaries: localDictionariesTime - pluginDictionariesTime,
      remoteDictionaries: remoteDictionariesTime - localDictionariesTime,
      pluginDictionaries: pluginDictionariesTime - loadDictionariesStartTime,
    },
  };
};
