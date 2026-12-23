import { type FSWatcher, watch } from 'node:fs';
import { basename, dirname } from 'node:path';
import { type FlagAPI, getIntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { resolveFlagValues } from '@intlayer/core/flags';
import {
  getFlagValuesPath,
  readFlagValuesFile,
  toRemoteFlagDefinition,
} from '@intlayer/engine/build';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  FlagDefinitions,
  FlagValue,
  FlagValues,
} from '@intlayer/types/flag';

/** Delay grouping the file events of one write. */
const FILE_CHANGE_DEBOUNCE_MS = 50;

export type LiveFlagSync = {
  /**
   * Resolves the values (Studio values first when `pullFromBackend`), then
   * follows the edits of `flags.json` by hand.
   */
  start: (options: {
    pullFromBackend: boolean;
    /** Flags of the previous run, served until Studio answers. */
    savedFlags?: FlagAPI[];
  }) => Promise<void>;
  /** Flags of Studio, as received. */
  getRemoteFlags: () => FlagAPI[];
  /** Applies the flags of Studio again, after a lost connection. */
  resync: () => Promise<void>;
  /** Applies a value, rules or content changed in Studio. */
  applyFlagChange: (flag: FlagAPI) => Promise<void>;
  /**
   * Forgets the rules and content of a flag deleted in Studio. A declared
   * flag keeps its current value; a content flag is gone.
   */
  applyFlagDeletion: (flag: FlagAPI) => Promise<void>;
  /** Current values, by key. */
  getValues: () => FlagValues;
  /** Stops following `flags.json`. */
  stop: () => void;
};

/**
 * Feature flag side of `intlayer live`: values of Studio, over those of
 * `.intlayer/flag/flags.json`, over the declared defaults. Held in memory:
 * nothing is written.
 *
 * Content flags created in Studio (`content.<key>`, `table.<name>`) are
 * not declared in the configuration: their Studio value is served as is.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param onValuesChange - Called with the values each time they change.
 * @param onDefinitionsChange - Called with Studio rules and content each
 * time they change.
 */
export const createLiveFlagSync = (
  configuration: IntlayerConfig,
  onValuesChange: (values: FlagValues) => void,
  onDefinitionsChange: (definitions: FlagDefinitions) => void = () => {}
): LiveFlagSync => {
  const appLogger = getAppLogger(configuration);
  const declarations = configuration.flags ?? {};
  const hasFlags = Object.keys(declarations).length > 0;
  /** Values set in Studio, by key. */
  const cmsValues: Record<string, unknown> = {};
  /** Values of the content flags of Studio (never declared), by key. */
  const contentFlagValues = new Map<string, FlagValue>();
  /** Rules and content set in Studio, by key. */
  let cmsDefinitions: FlagDefinitions = {};
  /** Flags of Studio as received, by key. */
  const remoteFlags = new Map<string, FlagAPI>();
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

    const nextValues = { ...values, ...Object.fromEntries(contentFlagValues) };

    if (JSON.stringify(nextValues) === JSON.stringify(currentValues)) return;

    currentValues = nextValues;
    onValuesChange(nextValues);
  };

  /** Records the rules and content of a Studio flag. */
  const setDefinition = (flag: FlagAPI) => {
    const definition =
      flag.kind === 'content' || declarations[flag.key]
        ? toRemoteFlagDefinition(flag)
        : undefined;
    const { [flag.key]: _previous, ...otherDefinitions } = cmsDefinitions;
    const nextDefinitions = definition
      ? { ...otherDefinitions, [flag.key]: definition }
      : otherDefinitions;

    if (JSON.stringify(nextDefinitions) === JSON.stringify(cmsDefinitions)) {
      return;
    }

    cmsDefinitions = nextDefinitions;
    onDefinitionsChange(cmsDefinitions);
  };

  /** Keeps Studio value of a flag: declared, or a content flag. */
  const setCMSValue = (flag: FlagAPI) => {
    remoteFlags.set(flag.key, flag);

    if (flag.kind === 'content') {
      contentFlagValues.set(flag.key, flag.value);
    } else {
      cmsValues[flag.key] = flag.value;
    }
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

  /** Records the flags of Studio, forgetting those it no longer has. */
  const pullFlags = async () => {
    try {
      const result = await getIntlayerAPIProxy(
        undefined,
        configuration
      ).flag.getFlags();
      const flags = result.data ?? [];
      const remoteKeys = new Set(flags.map(({ key }) => key));

      for (const key of remoteFlags.keys()) {
        if (!remoteKeys.has(key)) remoteFlags.delete(key);
      }

      for (const key of contentFlagValues.keys()) {
        if (!remoteKeys.has(key)) contentFlagValues.delete(key);
      }

      const keptDefinitions = Object.entries(cmsDefinitions).filter(([key]) =>
        remoteKeys.has(key)
      );

      if (keptDefinitions.length < Object.keys(cmsDefinitions).length) {
        cmsDefinitions = Object.fromEntries(keptDefinitions);
        onDefinitionsChange(cmsDefinitions);
      }

      for (const flag of flags) {
        setCMSValue(flag);
        setDefinition(flag);
      }
    } catch (error) {
      appLogger(
        `Failed to fetch the feature flags of Studio, keeping the current ones: ${String(error)}`,
        { level: 'warn' }
      );
    }
  };

  return {
    getRemoteFlags: () => [...remoteFlags.values()],

    start: async ({ pullFromBackend, savedFlags = [] }) => {
      for (const flag of savedFlags) {
        setCMSValue(flag);
        setDefinition(flag);
      }

      if (savedFlags.length > 0) await resolveValues();

      if (pullFromBackend) await pullFlags();

      if (!hasFlags && contentFlagValues.size === 0) return;

      await resolveValues();

      if (hasFlags) watchValuesFile();
    },

    resync: async () => {
      await pullFlags();
      await resolveValues();
    },

    applyFlagChange: async (flag) => {
      if (flag.kind !== 'content' && !declarations[flag.key]) {
        appLogger(
          `Feature flag ${colorizeKey(flag.key)} changed in Studio but is not declared in the configuration: ignored`,
          { isVerbose: true }
        );
        return;
      }

      appLogger(
        `Feature flag ${colorizeKey(flag.key)} set to ${colorize(JSON.stringify(flag.value), ANSIColors.BLUE)}`
      );

      setCMSValue(flag);
      setDefinition(flag);
      await resolveValues();
    },

    applyFlagDeletion: async (flag) => {
      remoteFlags.delete(flag.key);
      setDefinition({ ...flag, rules: [], content: undefined });

      if (contentFlagValues.delete(flag.key)) await resolveValues();
    },

    getValues: () => currentValues,

    stop: () => {
      clearTimeout(fileChangeTimer);
      fileWatcher?.close();
      fileWatcher = undefined;
    },
  };
};
