import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';

/** Opens the values in the generated `.intlayer/main/flags.*` entry. */
export const FLAGS_ENTRY_VALUES_START = 'const flags = ';

/** Opens the definitions (rules, content) in the generated entry. */
export const FLAGS_ENTRY_DEFINITIONS_START = 'const flagDefinitions = ';

/**
 * Closes the values in the generated entry. `JSON.stringify` never writes a raw
 * line break inside a value, so its first occurrence ends the JSON.
 */
export const FLAGS_ENTRY_VALUES_END = ';\n';

/**
 * JSON object written after `start` in an entry, up to the next
 * `FLAGS_ENTRY_VALUES_END`.
 *
 * @param entryContent - Content of the entry file.
 * @param start - Declaration opening the object.
 * @param startIndex - Where the declaration starts.
 */
const parseEntryObject = <Value extends object>(
  entryContent: string,
  start: string,
  startIndex: number
): Value | undefined => {
  const objectStart = startIndex + start.length;
  const objectEnd = entryContent.indexOf(FLAGS_ENTRY_VALUES_END, objectStart);

  if (objectEnd === -1) return undefined;

  try {
    const parsedObject: unknown = JSON.parse(
      entryContent.slice(objectStart, objectEnd)
    );

    return parsedObject &&
      typeof parsedObject === 'object' &&
      !Array.isArray(parsedObject)
      ? (parsedObject as Value)
      : undefined;
  } catch {
    return undefined;
  }
};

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
): FlagValues | undefined =>
  entryContent.startsWith(FLAGS_ENTRY_VALUES_START)
    ? parseEntryObject<FlagValues>(entryContent, FLAGS_ENTRY_VALUES_START, 0)
    : undefined;

/**
 * Definitions (rules, content) held by a generated entry, read as text.
 * Entries written before definitions existed hold none: `{}`.
 *
 * @param entryContent - Content of the entry file.
 * @returns The definitions, or `undefined` when the content is not an entry.
 */
export const parseFlagsEntryDefinitions = (
  entryContent: string
): FlagDefinitions | undefined => {
  if (!entryContent.startsWith(FLAGS_ENTRY_VALUES_START)) return undefined;

  const definitionsIndex = entryContent.indexOf(
    `\n${FLAGS_ENTRY_DEFINITIONS_START}`
  );

  if (definitionsIndex === -1) return {};

  return parseEntryObject<FlagDefinitions>(
    entryContent,
    FLAGS_ENTRY_DEFINITIONS_START,
    definitionsIndex + 1
  );
};
