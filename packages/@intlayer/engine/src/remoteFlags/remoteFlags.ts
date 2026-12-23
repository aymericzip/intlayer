import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { FlagAPI } from '@intlayer/api';
import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  FlagDefinition,
  FlagDefinitions,
  FlagRule,
  FlagsConfig,
  FlagValue,
  FlagValues,
} from '@intlayer/types/flag';
import { isRemoteDictionariesEnabled } from '../loadDictionaries/isRemoteDictionariesEnabled';

/**
 * Rules and content of a CMS flag, as the runtime reads them. An experiment
 * rule without its arms (written before they were copied) is left out.
 *
 * @param flag - Flag of the CMS.
 * @returns The definition, or `undefined` when the flag has none.
 */
export const toRemoteFlagDefinition = (
  flag: Pick<FlagAPI, 'rules' | 'content'>
): FlagDefinition | undefined => {
  const rules: FlagRule[] = [];

  for (const rule of flag.rules ?? []) {
    if (rule.kind === 'target') {
      rules.push({ kind: 'target', when: rule.when, value: rule.value });
    } else if (rule.kind === 'rollout') {
      rules.push({
        kind: 'rollout',
        // Salt of the rollout: its visitors stay put when rules move
        id: rule.id,
        percentage: rule.percentage,
        value: rule.value,
        ...(rule.when ? { when: rule.when } : {}),
      });
    } else if (rule.arms?.length) {
      rules.push({
        kind: 'experiment',
        experiment: rule.experimentKey,
        arms: rule.arms.map(({ value, weight }) => ({ value, weight })),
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

/** What the CMS sets on the flags of an environment. */
export type RemoteFlagState = {
  /** CMS values of the declared flags, checked against their declaration. */
  values: Record<string, unknown>;
  /** Values of the content flags created in the CMS (never declared). */
  contentFlagValues: FlagValues;
  /** Rules and content set in the CMS, by key. */
  definitions: FlagDefinitions;
};

/**
 * State of the flags of the CMS that the app serves: the declared flags and
 * the content flags. A flag the configuration no longer declares is ignored.
 *
 * @param declarations - The `flags` of the configuration.
 * @param flags - Flags of the CMS environment.
 */
export const getRemoteFlagState = (
  declarations: FlagsConfig,
  flags: readonly FlagAPI[]
): RemoteFlagState => {
  const state: RemoteFlagState = {
    values: {},
    contentFlagValues: {},
    definitions: {},
  };

  for (const flag of flags) {
    const isContentFlag = flag.kind === 'content';

    if (!isContentFlag && !declarations[flag.key]) continue;

    if (isContentFlag) {
      state.contentFlagValues[flag.key] = flag.value as FlagValue;
    } else {
      state.values[flag.key] = flag.value;
    }

    const definition = toRemoteFlagDefinition(flag);

    if (definition) state.definitions[flag.key] = definition;
  }

  return state;
};

/**
 * Path of the last flags received from the CMS, read by the builds that do
 * not fetch them (cached build, watcher).
 *
 * @param configuration - The resolved Intlayer configuration.
 */
const getRemoteFlagsCachePath = (
  configuration: Pick<IntlayerConfig, 'system'>
): string => join(configuration.system.cacheDir, 'remote_flags.json');

/**
 * Fetches the flags of the CMS environment. `undefined` without CMS
 * credentials, or when the fetch fails (a warning is logged).
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const fetchRemoteFlags = async (
  configuration: IntlayerConfig
): Promise<FlagAPI[] | undefined> => {
  if (!isRemoteDictionariesEnabled(configuration)) return undefined;

  try {
    // Lazy: the CMS client is only needed when remote credentials are set
    const { getIntlayerAPIProxy } = await import('@intlayer/api');
    const result = await getIntlayerAPIProxy(
      undefined,
      configuration
    ).flag.getFlags();

    return result.data ?? undefined;
  } catch (error) {
    getAppLogger(configuration)(
      `Failed to fetch the feature flags of Intlayer Studio: ${String(error)}`,
      { level: 'warn' }
    );

    return undefined;
  }
};

/**
 * Fetches the flags of the CMS environment and caches them, when the build
 * has CMS credentials. A failed fetch keeps the previous cache.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const loadRemoteFlags = async (
  configuration: IntlayerConfig
): Promise<void> => {
  const flags = await fetchRemoteFlags(configuration);

  if (!flags) return;

  const cachePath = getRemoteFlagsCachePath(configuration);

  try {
    await mkdir(dirname(cachePath), { recursive: true });
    await writeFile(cachePath, JSON.stringify(flags));
  } catch (error) {
    getAppLogger(configuration)(
      `Failed to cache the feature flags of Intlayer Studio: ${String(error)}`,
      { level: 'warn' }
    );
  }
};

/**
 * State of the CMS flags from the last fetch, `undefined` without CMS
 * credentials or before any fetch.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const readRemoteFlagState = async (
  configuration: IntlayerConfig
): Promise<RemoteFlagState | undefined> => {
  if (!isRemoteDictionariesEnabled(configuration)) return undefined;

  const cachePath = getRemoteFlagsCachePath(configuration);

  if (!existsSync(cachePath)) return undefined;

  try {
    const flags: unknown = JSON.parse(await readFile(cachePath, 'utf8'));

    return Array.isArray(flags)
      ? getRemoteFlagState(configuration.flags ?? {}, flags as FlagAPI[])
      : undefined;
  } catch {
    return undefined;
  }
};
