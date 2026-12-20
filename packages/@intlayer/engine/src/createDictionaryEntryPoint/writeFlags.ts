import { existsSync } from 'node:fs';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { getAppLogger } from '@intlayer/config/logger';
import {
  FLAGS_ENTRY_DEFINITIONS_START,
  FLAGS_ENTRY_FILE_NAME,
  FLAGS_ENTRY_VALUES_END,
  FLAGS_ENTRY_VALUES_START,
  FLAGS_VALUES_FILE_NAME,
} from '@intlayer/config/utils';
import {
  attachRemoteFlagDefinitions,
  buildFlagDefinitions,
  type FlagValueSource,
  isValidFlagValue,
  resolveFlagValues,
} from '@intlayer/core/flags';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  FlagDefinitions,
  FlagsConfig,
  FlagValues,
} from '@intlayer/types/flag';
import { readRemoteFlagState } from '../remoteFlags/remoteFlags';
import { writeFileIfChanged } from '../writeFileIfChanged';

type OutputFormat = 'cjs' | 'esm';

/**
 * Path of `flags.json`, the values set by hand or received from the CMS.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const getFlagValuesPath = (
  configuration: Pick<IntlayerConfig, 'system'>
): string => join(configuration.system.flagsDir, FLAGS_VALUES_FILE_NAME);

/**
 * Values of `flags.json`, set by hand or by `intlayer live`. `undefined` when
 * the file is missing or is not a JSON object.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const readFlagValuesFile = async (
  configuration: Pick<IntlayerConfig, 'system'>
): Promise<FlagValueSource> => {
  try {
    const parsedValues: unknown = JSON.parse(
      await readFile(getFlagValuesPath(configuration), 'utf8')
    );

    return parsedValues &&
      typeof parsedValues === 'object' &&
      !Array.isArray(parsedValues)
      ? (parsedValues as FlagValueSource)
      : undefined;
  } catch {
    return undefined;
  }
};

/**
 * JSON written as a JS expression; U+2028/U+2029 are escaped for old engines.
 *
 * @param value - Object to write.
 */
const toObjectLiteral = (value: object): string =>
  JSON.stringify(value, null, 2)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

/**
 * Content of the generated entry: `getFlags()` returns the values, written in
 * the module itself, and `getFlagDefinitions()` the rules and content of the
 * flags that have any. No JSON import: every bundler and runtime loads it, and
 * the bundle keeps working once `.intlayer` is gone. The entry is rewritten
 * whenever `flags.json` changes (build, `intlayer live`, watcher). Without a
 * bundler, `@intlayer/entry/flags` reads it as text (`parseFlagsEntryValues`).
 *
 * @param values - Values of the flags, by key.
 * @param format - Output module format.
 */
export const generateFlagsEntryContent = (
  values: FlagValues,
  format: OutputFormat,
  definitions: FlagDefinitions = {}
): string => {
  const declarations = [
    `${FLAGS_ENTRY_VALUES_START}${toObjectLiteral(values)}${FLAGS_ENTRY_VALUES_END}`,
    `${FLAGS_ENTRY_DEFINITIONS_START}${toObjectLiteral(definitions)}${FLAGS_ENTRY_VALUES_END}`,
  ].join('\n');

  return format === 'esm'
    ? `${declarations}\nexport const getFlags = () => flags;\nexport const getFlagDefinitions = () => flagDefinitions;\n\nexport default flags;\n`
    : `${declarations}\nconst getFlags = () => flags;\nconst getFlagDefinitions = () => flagDefinitions;\n\nmodule.exports = { getFlags, getFlagDefinitions, default: flags };\n`;
};

/**
 * Values `flags.json` holds after a write: its own values, then the valid
 * values of the priority sources (the CMS values of `intlayer live`), highest
 * priority last written. Defaults are never added: a default changed in the
 * configuration applies to every flag the file does not set.
 *
 * @param declarations - The `flags` of the configuration.
 * @param fileValues - Current values of `flags.json`.
 * @param prioritySources - Values ranked above the file, highest first.
 */
export const mergeFlagValuesFile = (
  declarations: FlagsConfig,
  fileValues: FlagValueSource,
  prioritySources: readonly FlagValueSource[]
): Record<string, unknown> => {
  const mergedValues: Record<string, unknown> = { ...fileValues };

  for (const source of [...prioritySources].reverse()) {
    for (const [key, value] of Object.entries(source ?? {})) {
      const declaration = declarations[key];

      if (declaration && isValidFlagValue(declaration, value)) {
        mergedValues[key] = value;
      }
    }
  }

  return mergedValues;
};

export type WriteFlagsOptions = {
  /**
   * Values ranked above `flags.json`, highest first: the backend values under
   * `intlayer live`.
   */
  prioritySources?: readonly FlagValueSource[];
  /** Output formats of the entry. Default: `system.outputFormat`. */
  formats?: readonly OutputFormat[];
};

/**
 * Resolves the values of the flags declared in `flags` and writes them to
 * `.intlayer/main/flags.{mjs,cjs}`, which `@intlayer/entry/flags` resolves to
 * (see `getAlias`).
 *
 * For each flag, the first valid value wins: `prioritySources`, then the CMS
 * (last values fetched by `loadRemoteFlags`), then `flags.json`, then the
 * declared default. The rules and content flags of the CMS are written too,
 * its rules before those of `experiments`; none of it goes to `flags.json`. Invalid values are reported and
 * replaced in the entry. `flags.json` only holds chosen values: it is created
 * empty, receives the priority values, and is otherwise left as written (a
 * malformed file is never overwritten). Without any declared flag, the entries
 * export no value (the entry still exists: `@intlayer/entry/flags` is always
 * aliased, see `getAlias`).
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param options - Higher priority sources and output formats.
 * @returns The values written.
 */
export const writeFlags = async (
  configuration: IntlayerConfig,
  { prioritySources = [], formats }: WriteFlagsOptions = {}
): Promise<FlagValues> => {
  const { flagsDir, mainDir } = configuration.system;
  const outputFormats = formats ?? configuration.system.outputFormat;
  const declarations = configuration.flags ?? {};
  const hasFlags = Object.keys(declarations).length > 0;
  const appLogger = getAppLogger(configuration);

  // Values, rules and content set in the CMS, from the last fetch
  const remoteState = await readRemoteFlagState(configuration);

  let values: FlagValues = {};

  // Without a declared flag, `flagsDir` is not read: it may not be set
  if (hasFlags) {
    const valuesPath = getFlagValuesPath(configuration);
    const fileValues = await readFlagValuesFile(configuration);

    values = resolveFlagValues(
      declarations,
      [...prioritySources, remoteState?.values, fileValues],
      {
        onInvalidValue: ({ key, value }) =>
          appLogger(
            `Feature flag "${key}": ignored the invalid value ${JSON.stringify(value)}`,
            { level: 'warn' }
          ),
      }
    );

    const isValuesFileMissing = !existsSync(valuesPath);

    if (!isValuesFileMissing && !fileValues) {
      appLogger(
        `${valuesPath} is not a JSON object: its values are ignored until it is fixed`,
        { level: 'warn' }
      );
    } else {
      const mergedValues = mergeFlagValuesFile(
        declarations,
        fileValues,
        prioritySources
      );

      // Rewritten only when it changes: the formatting of a hand edit stays
      if (
        isValuesFileMissing ||
        JSON.stringify(mergedValues) !== JSON.stringify(fileValues)
      ) {
        await mkdir(flagsDir, { recursive: true });
        await writeFileIfChanged(
          valuesPath,
          `${JSON.stringify(mergedValues, null, 2)}\n`
        );
      }
    }
  }

  // Content flags of the CMS are never declared: served as set there
  values = { ...values, ...remoteState?.contentFlagValues };

  // Rules of the CMS, applied before those of the configuration until
  // `intlayer live` sends newer ones
  const definitions = attachRemoteFlagDefinitions(
    buildFlagDefinitions(configuration.experiments),
    remoteState?.definitions
  );

  await Promise.all(
    (['cjs', 'esm'] as const).map(async (format) => {
      const entryPath = resolve(
        mainDir,
        `${FLAGS_ENTRY_FILE_NAME}.${format === 'cjs' ? 'cjs' : 'mjs'}`
      );

      if (!outputFormats.includes(format)) {
        await rm(entryPath, { force: true });
        return;
      }

      await mkdir(mainDir, { recursive: true });
      await writeFileIfChanged(
        entryPath,
        generateFlagsEntryContent(values, format, definitions)
      );
    })
  );

  return values;
};
