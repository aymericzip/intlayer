import type {
  DictionaryAPI,
  EnvironmentAPI,
  IntlayerAPIProxy,
  ProjectAPI,
} from '@intlayer/api';
import {
  getAuthenticatedAPI,
  IntlayerEventListener,
  readCliSessionToken,
} from '@intlayer/cli';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { extractErrorMessage } from '@intlayer/config/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { type ExtensionContext, window } from 'vscode';
import { onDidChangeConfiguration } from '../utils/cacheInvalidation';
import { findAllProjectRoots } from '../utils/findProjectRoot';
import { getConfigurationOptions } from '../utils/getConfiguration';
import { prefix } from '../utils/logFunctions';
import {
  getChangedDictionaryKeys,
  getLastUpdateByKey,
  resolveTargetEnvironment,
  shouldPullDictionary,
} from './cmsSyncPolicy';
import {
  type HybridSyncResult,
  syncHybridDictionaries,
} from './syncHybridDictionaries';
import { syncProjectConfiguration } from './syncProjectConfiguration';

/** Groups configuration change bursts (env + config file saved together). */
const RESTART_DEBOUNCE_DELAY = 1000;

/** Stops Intlayer Studio sync of a project. */
type StopProjectSync = () => void;

/**
 * The project of the credentials in use: the CLI session's project when
 * `intlayer login` stored one, else the access key's.
 */
const fetchProject = async (
  intlayerAPI: IntlayerAPIProxy,
  hasCliSession: boolean
): Promise<ProjectAPI | undefined> => {
  const result = hasCliSession
    ? await intlayerAPI.oAuth.getCliSessionMe()
    : await intlayerAPI.oAuth.getOAuth2AccessToken();

  return result.data?.project ?? undefined;
};

/**
 * Points the CLI session at the target environment. Access key tokens carry
 * no session environment: the API serves them the default one.
 */
const selectSessionEnvironment = async (
  intlayerAPI: IntlayerAPIProxy,
  environment: EnvironmentAPI
): Promise<void> => {
  if (environment.isDefault) {
    await intlayerAPI.environment.resetToProductionEnvironment();
    return;
  }

  await intlayerAPI.environment.selectEnvironment(environment.id);
};

/** Keys of Intlayer Studio dictionaries to write to their local `hybrid` file. */
const filterPulledDictionaryKeys = (
  dictionaryKeys: string[],
  configuration: IntlayerConfig,
  isCommittedToRepository: boolean
): string[] => {
  const unmergedDictionaries: Record<string, Dictionary[] | undefined> =
    getUnmergedDictionaries(configuration);

  return dictionaryKeys.filter((key) =>
    shouldPullDictionary(unmergedDictionaries[key], isCommittedToRepository)
  );
};

/**
 * Tells the developer what the hybrid sync did. `lastNotReadyReason` dedupes
 * the warning across Intlayer Studio change events.
 */
const createHybridSyncReporter = () => {
  let lastNotReadyReason: string | undefined;

  return (result: HybridSyncResult): void => {
    if (result.status === 'not-ready') {
      if (result.reason !== lastNotReadyReason) {
        window.showWarningMessage(
          `${prefix}Studio dictionaries not synced: ${result.reason}.`
        );
      }

      lastNotReadyReason = result.reason;
      return;
    }

    lastNotReadyReason = undefined;

    if (result.status === 'pulled-without-git') return;

    if (result.modifiedDictionaryKeys.length) {
      window.showWarningMessage(
        `${prefix}Studio changes not pulled, the content files have uncommitted changes: ${result.modifiedDictionaryKeys.join(', ')}.`
      );
    }

    if (result.committedDictionaryKeys.length) {
      window.showInformationMessage(
        `${prefix}Committed Studio changes of ${result.committedDictionaryKeys.join(', ')} (not pushed).`
      );
    }
  };
};

/** Configuration of the SSE listener: console logs only, no notifications. */
const getListenerConfiguration = (
  configuration: IntlayerConfig
): Pick<IntlayerConfig, 'log' | 'auth' | 'studio'> => ({
  auth: configuration.auth,
  studio: configuration.studio,
  log: {
    ...configuration.log,
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
  },
});

/**
 * Syncs one project with Intlayer Studio: pulls and pushes the configuration of the
 * production environment (else the default one), pulls the remote
 * dictionaries, then keeps listening to Studio dictionary changes.
 *
 * Runs only when the project sets access key credentials. `hybrid`
 * dictionaries are left to git when Intlayer Studio commits them to the repository;
 * otherwise the extension pulls and commits them locally (not pushed).
 *
 * @returns Stops the sync, or `undefined` when Intlayer Studio is not set up.
 */
const startProjectSync = async (
  projectDir: string
): Promise<StopProjectSync | undefined> => {
  const configurationOptions: GetConfigurationOptions =
    await getConfigurationOptions(projectDir, { isBackground: true });
  const configuration = getConfiguration(configurationOptions);
  const { clientId, clientSecret } = configuration.auth;

  if (!clientId || !clientSecret) return undefined;

  const intlayerAPI = await getAuthenticatedAPI(configuration);
  const hasCliSession = Boolean(await readCliSessionToken(configuration));
  const project = await fetchProject(intlayerAPI, hasCliSession);

  if (!project) return undefined;

  const environment = resolveTargetEnvironment(project.environments);

  if (hasCliSession && environment) {
    await selectSessionEnvironment(intlayerAPI, environment);
  }

  await syncProjectConfiguration({
    intlayerAPI,
    project,
    environment,
    configuration,
  });

  const isCommittedToRepository = Boolean(
    project.repository && project.webhooks?.autoCommitDictionaries
  );

  // Pulls run one at a time: they write the same content files
  let pullQueue: Promise<void> = Promise.resolve();
  const reportHybridSync = createHybridSyncReporter();

  const enqueuePull = (dictionaryKeys: string[]): Promise<void> => {
    pullQueue = pullQueue.then(async () => {
      const hybrid = filterPulledDictionaryKeys(
        dictionaryKeys,
        configuration,
        isCommittedToRepository
      );

      if (!hybrid.length) return;

      // Caught: a rejection would stop every later pull of the queue
      try {
        reportHybridSync(
          await syncHybridDictionaries({
            projectDir,
            dictionaryKeys: hybrid,
            configuration,
            configurationOptions,
            intlayerAPI,
          })
        );
      } catch (error) {
        window.showWarningMessage(
          `${prefix}Studio dictionaries sync failed: ${extractErrorMessage(error)}`
        );
      }
    });

    return pullQueue;
  };

  const eventListener = new IntlayerEventListener(
    getListenerConfiguration(configuration)
  );

  const onRemoteDictionaryChange = ({ key }: DictionaryAPI) =>
    enqueuePull([key]);

  eventListener.onDictionaryAdded = onRemoteDictionaryChange;
  eventListener.onDictionaryChange = onRemoteDictionaryChange;

  const fetchLastUpdateByKey = async (): Promise<Map<string, number>> =>
    getLastUpdateByKey(
      (await intlayerAPI.dictionary.getDictionariesUpdateTimestamp()).data
    );

  /** Update times at the last full read, unset until the initial pull. */
  let knownUpdateByKey: Map<string, number> | undefined;

  // Changes made while disconnected were not received. Only those are pulled:
  // the other files may hold local edits
  eventListener.onConnectionOpen = async () => {
    if (!knownUpdateByKey) return;

    try {
      const lastUpdateByKey = await fetchLastUpdateByKey();
      const changedKeys = getChangedDictionaryKeys(
        knownUpdateByKey,
        lastUpdateByKey
      );

      knownUpdateByKey = lastUpdateByKey;
      await enqueuePull(changedKeys);
    } catch (error) {
      window.showWarningMessage(
        `${prefix}Studio dictionaries sync failed: ${extractErrorMessage(error)}`
      );
    }
  };

  // Before the initial pull, so no change made in between is missed
  await eventListener.initialize();

  try {
    knownUpdateByKey = await fetchLastUpdateByKey();

    await enqueuePull([...knownUpdateByKey.keys()]);
  } catch (error) {
    eventListener.cleanup();
    throw error;
  }

  return () => eventListener.cleanup();
};

/**
 * Connects every Intlayer project of the workspace that sets Studio credentials
 * once the extension loads, and reconnects them when the configuration or
 * an env file changes.
 */
export const startCmsSync = (context: ExtensionContext): void => {
  let stopProjectSyncs: StopProjectSync[] = [];
  let restartTimeout: NodeJS.Timeout | undefined;
  // Discards the result of a start overtaken by a restart
  let generation = 0;

  const stopAll = (): void => {
    for (const stopProjectSync of stopProjectSyncs) {
      stopProjectSync();
    }

    stopProjectSyncs = [];
  };

  const startAll = async (): Promise<void> => {
    const currentGeneration = ++generation;
    const projectDirs = await findAllProjectRoots();

    await Promise.all(
      projectDirs.map(async (projectDir) => {
        try {
          const stopProjectSync = await startProjectSync(projectDir);

          if (!stopProjectSync) return;

          if (currentGeneration === generation) {
            stopProjectSyncs.push(stopProjectSync);
          } else {
            stopProjectSync();
          }
        } catch (error) {
          window.showWarningMessage(
            `${prefix}Studio sync failed: ${extractErrorMessage(error)}`
          );
        }
      })
    );
  };

  const restart = (): void => {
    clearTimeout(restartTimeout);

    restartTimeout = setTimeout(() => {
      stopAll();
      void startAll();
    }, RESTART_DEBOUNCE_DELAY);
  };

  context.subscriptions.push(onDidChangeConfiguration(restart), {
    dispose: () => {
      clearTimeout(restartTimeout);
      generation++;
      stopAll();
    },
  });

  void startAll();
};
