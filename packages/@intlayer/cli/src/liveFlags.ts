import { type FSWatcher, watch } from 'node:fs';
import { basename, dirname } from 'node:path';
import { type FlagAPI, getIntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { resolveFlagValues } from '@intlayer/core/flags';
import { getFlagValuesPath, readFlagValuesFile } from '@intlayer/engine/build';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { FlagValues } from '@intlayer/types/flag';

/** Delay grouping the file events of one write. */
const FILE_CHANGE_DEBOUNCE_MS = 50;

export type LiveFlagSync = {
  /**
   * Resolves the values (CMS values first when `pullFromBackend`), then
   * follows the edits of `flags.json` by hand.
   */
  start: (options: { pullFromBackend: boolean }) => Promise<void>;
  /** Applies a value changed in the CMS. */
  applyFlagChange: (flag: FlagAPI) => Promise<void>;
  /** Current values, by key. */
  getValues: () => FlagValues;
  /** Stops following `flags.json`. */
  stop: () => void;
};

/**
 * Feature flag side of `intlayer live`: values of the CMS, over those of
 * `.intlayer/flag/flags.json`, over the declared defaults. Held in memory:
 * nothing is written.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param onValuesChange - Called with the values each time they change.
 */
export const createLiveFlagSync = (
  configuration: IntlayerConfig,
  onValuesChange: (values: FlagValues) => void
): LiveFlagSync => {
  const appLogger = getAppLogger(configuration);
  const declarations = configuration.flags ?? {};
  const hasFlags = Object.keys(declarations).length > 0;
  /** Values set in the CMS, by key. */
  const cmsValues: Record<string, unknown> = {};
  let currentValues: FlagValues = {};
  let fileWatcher: FSWatcher | undefined;
  let fileChangeTimer: NodeJS.Timeout | undefined;

  const resolveValues = async () => {
    const values = resolveFlagValues(
      declarations,
      [cmsValues, await readFlagValuesFile(configuration)],
      {
        onInvalidValue: ({ key, value }) =>
          appLogger(
            `Feature flag ${colorizeKey(key)}: ignored the invalid value ${colorize(JSON.stringify(value), ANSIColors.BLUE)}`,
            { level: 'warn' }
          ),
      }
    );

    if (JSON.stringify(values) === JSON.stringify(currentValues)) return;

    currentValues = values;
    onValuesChange(values);
  };

  const watchValuesFile = () => {
    const valuesPath = getFlagValuesPath(configuration);
    const valuesFileName = basename(valuesPath);

    try {
      fileWatcher = watch(dirname(valuesPath), (_eventType, fileName) => {
        if (fileName && String(fileName) !== valuesFileName) return;

        clearTimeout(fileChangeTimer);
        fileChangeTimer = setTimeout(() => {
          resolveValues().catch((error) =>
            appLogger(`Failed to read the feature flags: ${String(error)}`, {
              level: 'warn',
            })
          );
        }, FILE_CHANGE_DEBOUNCE_MS);
      });

      // Without a listener, a watcher error (EMFILE…) would end the process
      fileWatcher.on('error', (error) => {
        appLogger(
          `Stopped following the edits of ${valuesFileName}: ${String(error)}`,
          { level: 'warn' }
        );
        fileWatcher?.close();
        fileWatcher = undefined;
      });
    } catch {
      // No flag directory (read-only image, nothing built): values as resolved
    }
  };

  return {
    start: async ({ pullFromBackend }) => {
      if (!hasFlags) return;

      if (pullFromBackend) {
        try {
          const result = await getIntlayerAPIProxy(
            undefined,
            configuration
          ).flag.getFlags();

          for (const flag of result.data ?? []) {
            cmsValues[flag.key] = flag.value;
          }
        } catch (error) {
          appLogger(
            `Failed to fetch the feature flags of the CMS, serving ${basename(getFlagValuesPath(configuration))}: ${String(error)}`,
            { level: 'warn' }
          );
        }
      }

      await resolveValues();
      watchValuesFile();
    },

    applyFlagChange: async (flag) => {
      if (!declarations[flag.key]) {
        appLogger(
          `Feature flag ${colorizeKey(flag.key)} changed in the CMS but is not declared in the configuration: ignored`,
          { isVerbose: true }
        );
        return;
      }

      appLogger(
        `Feature flag ${colorizeKey(flag.key)} set to ${colorize(JSON.stringify(flag.value), ANSIColors.BLUE)}`
      );

      cmsValues[flag.key] = flag.value;
      await resolveValues();
    },

    getValues: () => currentValues,

    stop: () => {
      clearTimeout(fileChangeTimer);
      fileWatcher?.close();
      fileWatcher = undefined;
    },
  };
};
