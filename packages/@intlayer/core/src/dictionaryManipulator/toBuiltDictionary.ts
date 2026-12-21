import type {
  Dictionary,
  LocalDictionaryId,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';

/** Dictionary shapes written to the build output. */
export type BuildableDictionary = Dictionary | QualifiedDictionaryGroup;

/**
 * Fields of a merged dictionary kept in `.intlayer/dictionary`: what the
 * runtime reads, `importMode` for the build steps and `localIds` for the
 * cleanup of removed declarations.
 *
 * Authoring fields (`filePath`, `location`, `title`, `description`, `tags`,
 * `fill`…) stay in the unmerged dictionaries, read by `intlayer fill`, the
 * editor, the CMS and the LSP.
 */
const BUILT_DICTIONARY_FIELDS: ReadonlySet<string> = new Set([
  'key',
  'qualifierTypes',
  'content',
  'metadata',
  'importMode',
  'localIds',
  'revision',
  'nestedDictionaries',
]);

/**
 * Fields of a per-locale chunk (dynamic and fetch modes). Chunks are only read
 * by the runtime, so the build bookkeeping is left out too.
 */
const BUILT_DICTIONARY_CHUNK_FIELDS: ReadonlySet<string> = new Set([
  'key',
  'content',
  'metadata',
  'locale',
  'revision',
]);

/**
 * Copies the defined fields of `dictionary` listed in `fields`. Every field left
 * out is optional on both dictionary shapes, so the copy keeps the input type.
 */
const pickDictionaryFields = <T extends BuildableDictionary>(
  dictionary: T,
  fields: ReadonlySet<string>
): T =>
  Object.fromEntries(
    Object.entries(dictionary).filter(
      ([field, value]) => fields.has(field) && value !== undefined
    )
  ) as T;

/**
 * Strips the authoring metadata from a merged dictionary before it is written
 * to the build output, imported by the application bundle.
 *
 * A dictionary built from a single declaration is not merged and carries its
 * `localId`: it is written as `localIds`, like a merged one.
 *
 * @param dictionary - Merged dictionary or qualified group.
 * @returns The dictionary restricted to the built fields.
 *
 * @example
 * toBuiltDictionary({ key: 'home', content, filePath: 'src/home.content.ts', localId });
 * // { key: 'home', content, localIds: [localId] }
 */
export const toBuiltDictionary = <T extends BuildableDictionary>(
  dictionary: T
): T => {
  const builtDictionary = pickDictionaryFields(
    dictionary,
    BUILT_DICTIONARY_FIELDS
  );
  const sourceDictionary: BuildableDictionary = dictionary;

  if (
    builtDictionary.localIds === undefined &&
    'localId' in sourceDictionary &&
    sourceDictionary.localId
  ) {
    const localIds: LocalDictionaryId[] = [sourceDictionary.localId];

    return { ...builtDictionary, localIds };
  }

  return builtDictionary;
};

/**
 * Restricts a per-locale dictionary chunk to the fields the runtime reads.
 *
 * @param dictionary - Dictionary resolved for one locale.
 * @returns The chunk content written to `dynamic_dictionary/json`.
 */
export const toBuiltDictionaryChunk = <T extends Dictionary>(
  dictionary: T
): T => pickDictionaryFields(dictionary, BUILT_DICTIONARY_CHUNK_FIELDS);
