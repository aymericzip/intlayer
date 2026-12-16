import { type FSWatcher, watch } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename, dirname } from 'node:path';
import { type FlagAPI, getIntlayerAPIProxy } from '@intlayer/api';
import { getAppLogger } from '@intlayer/config/logger';
import type { FlagValueSource } from '@intlayer/core/flags';
import { FLAG_EVENTS_PATH } from '@intlayer/core/flags';
import { getFlagValuesPath, writeFlags } from '@intlayer/engine/build';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { FlagValues } from '@intlayer/types/flag';

/** Path of the live sync server answering the current flag values. */
export const FLAGS_PATH = '/flags';

/** Interval of the comment lines keeping idle event streams open. */
const KEEP_ALIVE_INTERVAL_MS = 25_000;

/** Delay grouping the file events of one write. */
const FILE_CHANGE_DEBOUNCE_MS = 50;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
} as const;

export type LiveFlagSync = {
  /**
   * Writes the current values (backend values first when `pullFromBackend`)
   * and starts watching `flags.json` for edits by hand.
   */
  start: (options: { pullFromBackend: boolean }) => Promise<void>;
  /** Applies a value changed in the CMS. */
  applyFlagChange: (flag: FlagAPI) => Promise<void>;
  /**
   * Answers `GET /flags` and `GET /flags/events`.
   *
   * @returns Whether the request was answered.
   */
  handleRequest: (
    request: IncomingMessage,
    response: ServerResponse
  ) => boolean;
  /** Current values, by key. */
  getValues: () => FlagValues;
  /** Closes the event streams and stops watching the file. */
  stop: () => void;
};

/**
 * Feature flag side of `intlayer live` (spec §5.1): keeps
 * `.intlayer/flag/flags.json` in step with the CMS, and streams every change
 * to the applications (`@intlayer/core/flags` listens to `/flags/events`).
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const createLiveFlagSync = (
  configuration: IntlayerConfig
): LiveFlagSync => {
  const appLogger = getAppLogger(configuration);
  const eventStreams = new Set<ServerResponse>();
  let currentValues: FlagValues = {};
  let fileWatcher: FSWatcher | undefined;
  let keepAliveTimer: NodeJS.Timeout | undefined;
  let fileChangeTimer: NodeJS.Timeout | undefined;

  const hasFlags = Object.keys(configuration.flags ?? {}).length > 0;

  const broadcast = (values: FlagValues) => {
    const message = `data: ${JSON.stringify(values)}\n\n`;

    for (const eventStream of eventStreams) eventStream.write(message);
  };

  /**
   * Resolves and writes the values, then streams them when they changed.
   *
   * @param prioritySources - Values ranked above `flags.json`.
   */
  const writeValues = async (prioritySources: FlagValueSource[] = []) => {
    const values = await writeFlags(configuration, { prioritySources });

    if (JSON.stringify(values) === JSON.stringify(currentValues)) return;

    currentValues = values;
    broadcast(values);
  };

  /** Values of the session environment in the CMS, by key. */
  const pullBackendValues = async (): Promise<FlagValues> => {
    const result = await getIntlayerAPIProxy(
      undefined,
      configuration
    ).flag.getFlags();

    return Object.fromEntries(
      (result.data ?? []).map((flag) => [flag.key, flag.value])
    );
  };

  const watchValuesFile = () => {
    const valuesPath = getFlagValuesPath(configuration);
    const valuesFileName = basename(valuesPath);

    try {
      fileWatcher = watch(dirname(valuesPath), (_eventType, fileName) => {
        if (fileName && String(fileName) !== valuesFileName) return;

        clearTimeout(fileChangeTimer);
        fileChangeTimer = setTimeout(() => {
          // An edit by hand: validated, then streamed
          writeValues().catch((error) =>
            appLogger(`Failed to read the feature flags: ${String(error)}`, {
              level: 'warn',
            })
          );
        }, FILE_CHANGE_DEBOUNCE_MS);
      });

      // Without a listener, a watcher error (EMFILE…) would end the process
      fileWatcher.on('error', (error) => {
        appLogger(
          `Stopped streaming the edits of ${valuesFileName}: ${String(error)}`,
          { level: 'warn' }
        );
        fileWatcher?.close();
        fileWatcher = undefined;
      });
    } catch (error) {
      appLogger(
        `Edits of ${valuesFileName} will not be streamed: ${String(error)}`,
        { level: 'warn' }
      );
    }
  };

  return {
    start: async ({ pullFromBackend }) => {
      if (!hasFlags) return;

      let backendValues: FlagValues | undefined;

      if (pullFromBackend) {
        try {
          backendValues = await pullBackendValues();
        } catch (error) {
          appLogger(
            `Failed to fetch the feature flags of the CMS, serving ${basename(getFlagValuesPath(configuration))}: ${String(error)}`,
            { level: 'warn' }
          );
        }
      }

      await writeValues(backendValues ? [backendValues] : []);
      watchValuesFile();

      keepAliveTimer = setInterval(() => {
        for (const eventStream of eventStreams) eventStream.write(': ping\n\n');
      }, KEEP_ALIVE_INTERVAL_MS);
      keepAliveTimer.unref();
    },

    applyFlagChange: async (flag) => {
      if (!configuration.flags?.[flag.key]) {
        appLogger(
          `Feature flag "${flag.key}" changed in the CMS but is not declared in the configuration: ignored`,
          { isVerbose: true }
        );
        return;
      }

      appLogger(
        `Feature flag "${flag.key}" set to ${JSON.stringify(flag.value)}`
      );

      // Only this key: other values edited by hand stay (spec D3)
      await writeValues([{ [flag.key]: flag.value }]);
    },

    handleRequest: (request, response) => {
      const path = request.url?.split('?')[0];

      if (path === FLAG_EVENTS_PATH) {
        response.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-store',
          Connection: 'keep-alive',
          ...CORS_HEADERS,
        });
        response.write(`data: ${JSON.stringify(currentValues)}\n\n`);
        eventStreams.add(response);
        request.on('close', () => eventStreams.delete(response));
        return true;
      }

      if (path === FLAGS_PATH) {
        response.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          ...CORS_HEADERS,
        });
        response.end(JSON.stringify(currentValues));
        return true;
      }

      return false;
    },

    getValues: () => currentValues,

    stop: () => {
      clearTimeout(fileChangeTimer);
      clearInterval(keepAliveTimer);
      fileWatcher?.close();

      for (const eventStream of eventStreams) eventStream.end();
      eventStreams.clear();
    },
  };
};
