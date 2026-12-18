import { type FSWatcher, watch } from 'node:fs';
import { basename, dirname } from 'node:path';
import { type FlagAPI, getIntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { resolveFlagValues } from '@intlayer/core/flags';
import { getFlagValuesPath, readFlagValuesFile } from '@intlayer/engine/build';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  FlagDefinition,
  FlagDefinitions,
  FlagRule,
  FlagValue,
  FlagValues,
} from '@intlayer/types/flag';

/**
 * Rules and content of a CMS flag, as the runtime reads them. An experiment
 * rule without its arms (written before they were copied) is left out.
 *
 * @param flag - Flag of the CMS.
 * @returns The definition, or `undefined` when the flag has none.
 */
export const toLiveFlagDefinition = (
  flag: Pick<FlagAPI, 'rules' | 'content'>
): FlagDefinition | undefined => {
  const rules: FlagRule[] = [];

  for (const rule of flag.rules ?? []) {
    if (rule.kind === 'target') {
      rules.push({ kind: 'target', when: rule.when, value: rule.value });
    } else if (rule.kind === 'rollout') {
      rules.push({
        kind: 'rollout',
        percentage: rule.percentage,
        value: rule.value,
        ...(rule.when ? { when: rule.when } : {}),
      });
    } else if (rule.arms?.length) {
      rules.push({
        kind: 'experiment',
        experiment: rule.experimentKey,
        arms: rule.arms,
        ...(rule.allocation === undefined
          ? {}
          : { allocation: rule.allocation }),
        ...(rule.when ? { when: rule.when } : {}),
      });
    }
  }

  const dictionaries = flag.content?.dictionaries ?? [];
  const tables = flag.content?.tables ?? [];

  if (rules.length === 0 && dictionaries.length === 0 && tables.length === 0) {
    return undefined;
  }

  return {
    ...(rules.length ? { rules } : {}),
    ...(dictionaries.length || tables.length
      ? {
          content: {
            ...(dictionaries.length ? { dictionaries } : {}),
            ...(tables.length ? { tables } : {}),
          },
        }
      : {}),
  };
};

/** Delay grouping the file events of one write. */
const FILE_CHANGE_DEBOUNCE_MS = 50;

export type LiveFlagSync = {
  /**
   * Resolves the values (CMS values first when `pullFromBackend`), then
   * follows the edits of `flags.json` by hand.
   */
  start: (options: { pullFromBackend: boolean }) => Promise<void>;
  /** Applies a value, rules or content changed in the CMS. */
  applyFlagChange: (flag: FlagAPI) => Promise<void>;
  /**
   * Forgets the rules and content of a flag deleted in the CMS. A declared
   * flag keeps its current value; a content flag is gone.
   */
  applyFlagDeletion: (flag: FlagAPI) => Promise<void>;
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
 * Content flags created in the CMS (`content.<key>`, `table.<name>`) are
 * not declared in the configuration: their CMS value is served as is.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param onValuesChange - Called with the values each time they change.
 * @param onDefinitionsChange - Called with the CMS rules and content each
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
  /** Values set in the CMS, by key. */
  const cmsValues: Record<string, unknown> = {};
  /** Values of the content flags of the CMS (never declared), by key. */
  const contentFlagValues = new Map<string, FlagValue>();
  /** Rules and content set in the CMS, by key. */
  let cmsDefinitions: FlagDefinitions = {};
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

  /** Records the rules and content of a CMS flag. */
  const setDefinition = (flag: FlagAPI) => {
    const definition =
      flag.kind === 'content' || declarations[flag.key]
        ? toLiveFlagDefinition(flag)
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

  /** Keeps the CMS value of a flag: declared, or a content flag. */
  const setCMSValue = (flag: FlagAPI) => {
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

  return {
    start: async ({ pullFromBackend }) => {
      if (pullFromBackend) {
        try {
          const result = await getIntlayerAPIProxy(
            undefined,
            configuration
          ).flag.getFlags();

          for (const flag of result.data ?? []) {
            setCMSValue(flag);
            setDefinition(flag);
          }
        } catch (error) {
          appLogger(
            `Failed to fetch the feature flags of the CMS, serving ${basename(getFlagValuesPath(configuration))}: ${String(error)}`,
            { level: 'warn' }
          );
        }
      }

      if (!hasFlags && contentFlagValues.size === 0) return;

      await resolveValues();

      if (hasFlags) watchValuesFile();
    },

    applyFlagChange: async (flag) => {
      if (flag.kind !== 'content' && !declarations[flag.key]) {
        appLogger(
          `Feature flag ${colorizeKey(flag.key)} changed in the CMS but is not declared in the configuration: ignored`,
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
