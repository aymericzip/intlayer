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
import { MAIN_DIR } from '@intlayer/config/defaultValues';
import {
  FLAGS_ENTRY_FILE_NAME,
  parseFlagsEntryValues,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { FlagValues } from '@intlayer/types/flag';

/** Values read last, and the file version they come from. */
type CachedFlagValues = {
  entryPath: string;
  modifiedTimeMs: number;
  values: FlagValues;
};

let cachedFlagValues: CachedFlagValues | undefined;

/** Returned while no entry exists: one identity, for snapshot stores. */
const NO_FLAG_VALUES: FlagValues = Object.freeze({}) as FlagValues;

/** Extensions of the generated entry, one per `build.outputFormat`. */
const ENTRY_EXTENSIONS = ['cjs', 'mjs'] as const;

/**
 * Paths the generated entry can have, one per `build.outputFormat`.
 *
 * @param configuration - Configuration holding `system.mainDir`.
 */
const getFlagsEntryPaths = (
  configuration: Pick<IntlayerConfig, 'system'>
): string[] => {
  const mainDir =
    configuration.system.mainDir ??
    join(configuration.system.baseDir, MAIN_DIR);

  return ENTRY_EXTENSIONS.map((extension) =>
    join(mainDir, `${FLAGS_ENTRY_FILE_NAME}.${extension}`)
  );
};

export const getFlags = (
  configuration: Pick<IntlayerConfig, 'system'> = { system }
): FlagValues => {
  const entryPaths = getFlagsEntryPaths(configuration);

  // Last values read from this project: served while its entry is rewritten
  const lastValues =
    cachedFlagValues && entryPaths.includes(cachedFlagValues.entryPath)
      ? cachedFlagValues.values
      : NO_FLAG_VALUES;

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
      return cachedFlagValues.values;
    }

    let values: FlagValues | undefined;

    try {
      values = parseFlagsEntryValues(readFileSync(entryPath, 'utf8'));
    } catch {
      // Removed between the two calls
    }

    if (!values) return lastValues;

    cachedFlagValues = { entryPath, modifiedTimeMs, values };

    return values;
  }

  return lastValues;
};
