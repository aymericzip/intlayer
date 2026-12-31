import type {
  DictionaryAPI,
  PushDictionariesBody,
  PushDictionariesResult,
} from '@intlayer/backend-contract/dictionary';
import { toCanonicalJson } from '@intlayer/db/core';
import { pushDictionariesInBatches } from '@intlayer/design-system/api';
import type { Dictionary } from '@intlayer/types/dictionary';
import type {
  ImportReport,
  JsonObject,
} from '#components/DataTransfer/importItems';

/** Dictionary of an export file. */
export type PortableDictionary = Omit<Dictionary, 'id'> & { id?: string };

/** Fields the server sets, or that only make sense in the source project. */
const SERVER_FIELDS = new Set([
  '_id',
  '__v',
  'localId',
  'projectIds',
  'creatorId',
  'environmentId',
  'version',
  'versionList',
  'sourceSync',
  'createdAt',
  'updatedAt',
]);

/** Dictionary without the fields set by the server. */
export const toPortableDictionary = (dictionary: object): JsonObject =>
  Object.fromEntries(
    Object.entries(dictionary).filter(([field]) => !SERVER_FIELDS.has(field))
  );

/** Reads a dictionary of a file: it needs a key and a content. */
export const parseDictionary = (
  entry: JsonObject
): PortableDictionary | undefined =>
  typeof entry.key === 'string' &&
  entry.key.trim() !== '' &&
  entry.content !== undefined &&
  entry.content !== null
    ? (toPortableDictionary(entry) as PortableDictionary)
    : undefined;

/** Items and variants share the key of their dictionary. */
const getIdentity = ({
  key,
  item,
  variant,
  locale,
}: Pick<Dictionary, 'key' | 'item' | 'variant' | 'locale'>): string =>
  toCanonicalJson([key, item ?? null, variant ?? null, locale ?? null]);

/**
 * Gives each imported dictionary the id of the one it updates: the same id, or
 * the same key, item and variant when the file comes from another project. The
 * others have no id, and are created.
 */
export const matchDictionaries = (
  imported: PortableDictionary[],
  stored: DictionaryAPI[]
): PushDictionariesBody['dictionaries'] => {
  const storedIds = new Set(stored.map(({ id }) => id));
  const idsByIdentity = new Map(
    stored.map((dictionary) => [getIdentity(dictionary), dictionary.id])
  );
  // Reserved first, so that a match by key never takes the id of another entry
  const usedIds = new Set(
    imported.flatMap(({ id }) => (id && storedIds.has(id) ? [id] : []))
  );

  return imported.map(({ id: importedId, ...dictionary }, index) => {
    const matchingId = idsByIdentity.get(getIdentity(dictionary));
    let id: string | undefined;

    if (importedId && storedIds.has(importedId)) {
      id = importedId;
    } else if (matchingId && !usedIds.has(matchingId)) {
      id = matchingId;
      usedIds.add(matchingId);
    }

    return {
      ...dictionary,
      ...(id && { id }),
      localId: `${dictionary.key}::remote::${id ?? `import-${index}`}`,
    } as PushDictionariesBody['dictionaries'][number];
  });
};

/**
 * Pushes the dictionaries of a file, in batches.
 *
 * @param imported - Dictionaries of the file.
 * @param stored - Every dictionary of the project.
 * @param pushBatch - Sends one batch.
 */
export const importDictionaries = async (
  imported: PortableDictionary[],
  stored: DictionaryAPI[],
  pushBatch: (
    batch: PushDictionariesBody['dictionaries']
  ) => Promise<PushDictionariesResult>
): Promise<ImportReport> => {
  const { data } = await pushDictionariesInBatches(
    matchDictionaries(imported, stored),
    pushBatch
  );
  const failures = (data?.error ?? []).map(({ key, message }) => ({
    name: key,
    message,
  }));

  return { savedCount: imported.length - failures.length, failures };
};
