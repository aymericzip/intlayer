import type { FlagValues } from '@intlayer/types/flag';

/** Opens the values in the generated `.intlayer/main/flags.*` entry. */
export const FLAGS_ENTRY_VALUES_START = 'const flags = ';

/**
 * Closes the values in the generated entry. `JSON.stringify` never writes a raw
 * line break inside a value, so its first occurrence ends the JSON.
 */
export const FLAGS_ENTRY_VALUES_END = ';\n';

/**
 * Values held by a generated `.intlayer/main/flags.*` entry, read as text:
 * whatever its module format, without running it. Pairs with the engine's
 * `generateFlagsEntryContent`.
 *
 * @param entryContent - Content of the entry file.
 * @returns The values, or `undefined` when the content is not a complete entry.
 */
export const parseFlagsEntryValues = (
  entryContent: string
): FlagValues | undefined => {
  if (!entryContent.startsWith(FLAGS_ENTRY_VALUES_START)) return undefined;

  const valuesEnd = entryContent.indexOf(FLAGS_ENTRY_VALUES_END);

  if (valuesEnd === -1) return undefined;

  try {
    const values: unknown = JSON.parse(
      entryContent.slice(FLAGS_ENTRY_VALUES_START.length, valuesEnd)
    );

    return values && typeof values === 'object' && !Array.isArray(values)
      ? (values as FlagValues)
      : undefined;
  } catch {
    return undefined;
  }
};
