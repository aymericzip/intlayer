/**
 * Returns the current feature flag values, by key.
 *
 * `@intlayer/entry/flags` is meant to be aliased by the bundler configuration
 * (webpack, Vite, Turbopack, esbuild, Metro, …) to the generated
 * `.intlayer/main/flags` entry. Outside a bundler (Node) this stub reads that
 * entry itself, as text, again whenever it changes: a server sees the values
 * rewritten by `intlayer live` or by the dev watcher without a restart.
 *
 * The entry holds the resolved values (CMS, then `flags.json`, then the
 * declared defaults). `flags.json` alone would miss the defaults: it only holds
 * the values set by hand or by the CMS.
 */

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { system } from '@intlayer/config/built';
import {
  INTLAYER_DIR,
  SYSTEM_DIRECTORIES,
} from '@intlayer/config/defaultValues';
import {
  FLAGS_ENTRY_FILE_NAME,
  getMemoryOutput,
  parseFlagsEntryDefinitions,
  parseFlagsEntryValues,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';

/** Values read last, and the file version they come from. */
type CachedFlagValues = {
  entryPath: string;
  modifiedTimeMs: number;
  values: FlagValues;
  definitions: FlagDefinitions;
};

let cachedFlagValues: CachedFlagValues | undefined;

/** Returned while no entry exists: one identity, for snapshot stores. */
const NO_FLAG_VALUES: FlagValues = Object.freeze({}) as FlagValues;
const NO_FLAG_DEFINITIONS: FlagDefinitions = Object.freeze(
  {}
) as FlagDefinitions;

/** Extensions of the generated entry, one per `system.outputFormat`. */
const ENTRY_EXTENSIONS = ['cjs', 'mjs'] as const;

/**
 * Paths the generated entry can have, one per `system.outputFormat`.
 *
 * @param configuration - Configuration holding `system.mainDir`.
 */
const getFlagsEntryPaths = (
  configuration: Pick<IntlayerConfig, 'system'>
): string[] => {
  const mainDir =
    configuration.system.mainDir ??
    join(
      configuration.system.baseDir,
      INTLAYER_DIR,
      SYSTEM_DIRECTORIES.mainDir
    );

  return ENTRY_EXTENSIONS.map((extension) =>
    join(mainDir, `${FLAGS_ENTRY_FILE_NAME}.${extension}`)
  );
};

/**
 * Entry of the project, read again when it changes.
 *
 * @param configuration - Configuration holding `system.mainDir`.
 */
const readFlagsEntry = (
  configuration: Pick<IntlayerConfig, 'system'>
): CachedFlagValues | undefined => {
  const entryPaths = getFlagsEntryPaths(configuration);

  // Last entry read from this project: served while it is rewritten
  const lastEntry =
    cachedFlagValues && entryPaths.includes(cachedFlagValues.entryPath)
      ? cachedFlagValues
      : undefined;

  for (const entryPath of entryPaths) {
    let modifiedTimeMs: number;

    try {
      modifiedTimeMs = statSync(entryPath).mtimeMs;
    } catch {
      continue; // Not written in this format
    }

    // Same file, unchanged: keep the identity, a snapshot store relies on it
    if (
      cachedFlagValues?.entryPath === entryPath &&
      cachedFlagValues.modifiedTimeMs === modifiedTimeMs
    ) {
      return cachedFlagValues;
    }

    let entryContent: string | undefined;

    try {
      entryContent = readFileSync(entryPath, 'utf8');
    } catch {
      // Removed between the two calls
    }

    const values = entryContent && parseFlagsEntryValues(entryContent);

    if (!entryContent || !values) return lastEntry;

    cachedFlagValues = {
      entryPath,
      modifiedTimeMs,
      values,
      definitions:
        parseFlagsEntryDefinitions(entryContent) ?? NO_FLAG_DEFINITIONS,
    };

    return cachedFlagValues;
  }

  return lastEntry;
};

export const getFlags = (
  configuration: Pick<IntlayerConfig, 'system'> = { system }
): FlagValues =>
  getMemoryOutput(configuration.system.mainDir)?.flagValues ??
  readFlagsEntry(configuration)?.values ??
  NO_FLAG_VALUES;

/** Rules and content of the flags that have any, by key. */
export const getFlagDefinitions = (
  configuration: Pick<IntlayerConfig, 'system'> = { system }
): FlagDefinitions =>
  getMemoryOutput(configuration.system.mainDir)?.flagDefinitions ??
  readFlagsEntry(configuration)?.definitions ??
  NO_FLAG_DEFINITIONS;
