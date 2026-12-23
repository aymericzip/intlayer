import { posix } from 'node:path';
import {
  DYNAMIC_DICTIONARIES_JSON_SUBDIR,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import type {
  QualifiedLeafMap,
  QualifiedLeafTree,
} from '@intlayer/core/dictionaryManipulator';
import type { DictionarySelector } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';

/** Specifier application modules import the preload runtime from. */
export const DICTIONARY_PRELOAD_RUNTIME_ID = 'virtual:intlayer/await-preloads';

/**
 * The subset of an output chunk the dictionary chunk lookups read. Matches
 * both an output bundle chunk and the `RenderedChunk`s `renderChunk` receives
 * (whose file names still hold hash placeholders).
 */
export type BundleChunk = {
  fileName: string;
  /** Chunks this one statically imports. */
  imports: readonly string[];
  moduleIds: readonly string[];
  /** Module a facade chunk re-exports, for a dynamically imported module. */
  facadeModuleId?: string | null;
};

/** A collection or variant read a module preloads as it evaluates. */
export type PreloadedRead = {
  key: string;
  /** Locale or selector of the call site, when it is known at build time. */
  localeOrSelector?: LocalesValues | DictionarySelector;
};

/** Preloaded reads of each module, by module id. */
export type PreloadedReadsByModule = ReadonlyMap<
  string,
  readonly PreloadedRead[]
>;

/** Chunk file names per locale. */
export type DictionaryChunksByLocale = Record<string, string[]>;

/** Whether a bundle entry is a chunk (rather than an asset). */
export const isBundleChunk = (output: unknown): output is BundleChunk =>
  typeof output === 'object' &&
  output !== null &&
  Array.isArray((output as BundleChunk).imports) &&
  Array.isArray((output as BundleChunk).moduleIds) &&
  (output as { type?: string }).type !== 'asset';

/** Strips the query and normalizes the separators of a module id. */
export const toPosixModuleId = (moduleId: string): string =>
  normalizePath(moduleId.split('?', 1)[0] ?? moduleId);

/**
 * Collects the chunks evaluated with the given ones: themselves plus their
 * static imports, recursively.
 *
 * @param rootFileNames - Chunks the walk starts from.
 * @param chunks - Output chunks keyed by file name.
 * @param getExtraFileNames - Further chunks a chunk evaluates (e.g. its
 *                            unconditional `import()`s).
 */
export const collectStaticClosure = (
  rootFileNames: Iterable<string>,
  chunks: Readonly<Record<string, unknown>>,
  getExtraFileNames: (chunk: BundleChunk) => string[] = () => []
): Set<string> => {
  const closure = new Set<string>();
  const pending = [...rootFileNames];

  while (pending.length > 0) {
    const fileName = pending.pop() as string;
    if (closure.has(fileName)) continue;
    closure.add(fileName);

    const output = chunks[fileName];
    if (!isBundleChunk(output)) continue;

    pending.push(...output.imports, ...getExtraFileNames(output));
  }

  return closure;
};

/** Identifies the preloaded entry points owned by a statically imported chunk. */
export const getPreloadedKeysInChunk = (
  chunk: BundleChunk,
  dictionariesRoot: string,
  preloadedKeys: ReadonlySet<string>
): string[] =>
  chunk.moduleIds.flatMap((moduleId) => {
    const normalizedId = toPosixModuleId(moduleId);
    if (!normalizedId.startsWith(dictionariesRoot)) return [];
    const relativeId = normalizedId.slice(dictionariesRoot.length);
    if (relativeId.includes('/') || !relativeId.endsWith('.mjs')) return [];
    const key = relativeId.slice(0, -'.mjs'.length);
    return preloadedKeys.has(key) ? [key] : [];
  });

/**
 * A per-locale JSON module of a dynamic dictionary, with the chunk holding it.
 * `segments` follow the key: `[locale.json]` for a plain dictionary (and for a
 * collection's metadata index), `[…entry segments, locale.json]` for an entry
 * of a collection or a variant.
 */
type DictionaryJsonModule = {
  key: string;
  segments: string[];
  chunk: BundleChunk;
};

/**
 * Lists the `json/<key>/…/<locale>.json` modules of the dynamic dictionaries
 * in a bundle. A facade holds no module: `intlayerChunk` points its imports at
 * the chunk holding the dictionary, which is listed through its own modules.
 *
 * @param chunks - Output chunks keyed by file name.
 * @param dynamicDictionariesDir - Dictionaries root (any separator).
 */
const findDictionaryJsonModules = (
  chunks: Readonly<Record<string, unknown>>,
  dynamicDictionariesDir: string
): DictionaryJsonModule[] => {
  const jsonRoot = `${normalizePath(dynamicDictionariesDir)}/${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;
  const modules: DictionaryJsonModule[] = [];

  for (const chunk of Object.values(chunks)) {
    if (!isBundleChunk(chunk)) continue;

    for (const moduleId of chunk.moduleIds) {
      const posixId = toPosixModuleId(moduleId);
      if (!posixId.startsWith(jsonRoot) || !posixId.endsWith('.json')) {
        continue;
      }

      const [key, ...segments] = posixId.slice(jsonRoot.length).split('/');
      if (!key || segments.length === 0) continue;

      modules.push({ key, segments, chunk });
    }
  }

  return modules;
};

/** A plain dictionary's per-locale JSON module, with the chunk holding it. */
type PlainDictionaryJson = { key: string; locale: string; chunk: BundleChunk };

/** Keys of the collections and variants (`<key>/<dimension>/…`) listed. */
const getQualifiedKeys = (modules: DictionaryJsonModule[]): Set<string> =>
  new Set(
    modules.filter(({ segments }) => segments.length > 1).map(({ key }) => key)
  );

/**
 * Keeps the plain `<key>/<locale>.json` modules. Qualified ones
 * (`<key>/<dimension>/…`) are left out, so are their metadata indexes, read
 * only for `metadataOnly` listings.
 *
 * @param modules - From {@link findDictionaryJsonModules}.
 * @param qualifiedKeys - From {@link getQualifiedKeys}.
 */
const selectPlainDictionaryJsonModules = (
  modules: DictionaryJsonModule[],
  qualifiedKeys: ReadonlySet<string>
): PlainDictionaryJson[] =>
  modules.flatMap(({ key, segments, chunk }) =>
    segments.length === 1 && !qualifiedKeys.has(key)
      ? [{ key, locale: segments[0]!.slice(0, -'.json'.length), chunk }]
      : []
  );

/**
 * Lists, per locale, the chunks a preloaded dictionary entry point evaluated
 * within `closure` will request: the chunk holding the JSON, and its imports.
 *
 * Only keys whose entry point received the preload preamble count, and only
 * plain `<key>/<locale>.json` chunks: a qualified key reads its entries one at
 * a time, so nothing fetches them up front.
 *
 * @param params.closure - File names of the chunks being evaluated.
 * @param params.chunks - Output chunks keyed by file name.
 * @param params.dynamicDictionariesDir - Dictionaries root (any separator).
 * @param params.preloadedKeys - Keys whose entry point got the preamble.
 * @param params.loadedFileNames - Chunks already loaded, left out.
 * @returns Sorted file names per locale, without duplicates.
 */
export const collectDictionaryChunksByLocale = (params: {
  closure: ReadonlySet<string>;
  chunks: Readonly<Record<string, unknown>>;
  dynamicDictionariesDir: string;
  preloadedKeys: ReadonlySet<string>;
  loadedFileNames: ReadonlySet<string>;
}): DictionaryChunksByLocale => {
  const { closure, chunks, preloadedKeys, loadedFileNames } = params;
  const dictionariesRoot = `${normalizePath(params.dynamicDictionariesDir)}/`;

  // Keys whose entry point evaluates within the closure.
  const evaluatedKeys = new Set<string>();
  for (const fileName of closure) {
    const output = chunks[fileName];
    if (!isBundleChunk(output)) continue;

    for (const key of getPreloadedKeysInChunk(
      output,
      dictionariesRoot,
      preloadedKeys
    )) {
      evaluatedKeys.add(key);
    }
  }

  if (evaluatedKeys.size === 0) return {};

  const chunksByLocale: DictionaryChunksByLocale = {};

  const modules = findDictionaryJsonModules(
    chunks,
    params.dynamicDictionariesDir
  );

  for (const { key, locale, chunk } of selectPlainDictionaryJsonModules(
    modules,
    getQualifiedKeys(modules)
  )) {
    if (!evaluatedKeys.has(key)) continue;

    const files = (chunksByLocale[locale] ??= []);
    for (const file of [chunk.fileName, ...chunk.imports]) {
      if (!loadedFileNames.has(file) && !files.includes(file)) {
        files.push(file);
      }
    }
  }

  for (const files of Object.values(chunksByLocale)) files.sort();

  return chunksByLocale;
};

/**
 * A collection's or a variant's entry point, each loader replaced by the
 * specifier it imports (`./json/<key>/…/<locale>.json`).
 */
export type QualifiedEntrySpecifiers = QualifiedLeafMap<string>;

/**
 * Browser URLs of the dynamic dictionary chunks, by key: by locale for a
 * plain dictionary, along its entry point's loader tree for a collection or a
 * variant.
 */
export type DictionaryChunksByKey = Record<
  string,
  DictionaryChunksByLocale | QualifiedLeafMap<string[]>
>;

/** The chunk holding a dictionary JSON module, then its imports, as URLs. */
const getChunkUrls = (chunk: BundleChunk, base: string): string[] =>
  [...new Set([chunk.fileName, ...chunk.imports])]
    .map((file) => `${base}${file}`)
    .sort();

/** Replaces every specifier of a loader tree, dropping the unresolved ones. */
const mapSpecifierTree = (
  tree: QualifiedLeafTree<string>,
  getUrls: (specifier: string) => string[] | undefined
): QualifiedLeafTree<string[]> => {
  const mappedTree: QualifiedLeafTree<string[]> = {};

  for (const [segment, child] of Object.entries(tree)) {
    const mappedChild =
      typeof child === 'string'
        ? getUrls(child)
        : mapSpecifierTree(child, getUrls);
    if (mappedChild) mappedTree[segment] = mappedChild;
  }

  return mappedTree;
};

/**
 * Lists, for every dynamic dictionary of a client bundle, the chunks the
 * browser loads to read it: the chunk holding the JSON, then its static
 * imports. A plain dictionary maps them per locale. A collection or a variant
 * maps them along its entry point's loader tree (`readQualifiedEntry`), alias
 * entries included, for the server to walk like the browser walks its
 * loaders; it is left out when its entry point cannot be read.
 *
 * @param chunks - Output chunks keyed by file name.
 * @param dynamicDictionariesDir - Dictionaries root (any separator).
 * @param base - Public base the file names are prefixed with.
 * @param readQualifiedEntry - Reads a collection's or a variant's entry point.
 * @returns Sorted URLs per key, then locale or entry.
 */
export const collectDictionaryChunksByKey = (
  chunks: Readonly<Record<string, unknown>>,
  dynamicDictionariesDir: string,
  base: string,
  readQualifiedEntry: (
    key: string
  ) => QualifiedEntrySpecifiers | undefined = () => undefined
): DictionaryChunksByKey => {
  const chunksByKey: DictionaryChunksByKey = {};
  const modules = findDictionaryJsonModules(chunks, dynamicDictionariesDir);
  const qualifiedKeys = getQualifiedKeys(modules);

  for (const { key, locale, chunk } of selectPlainDictionaryJsonModules(
    modules,
    qualifiedKeys
  )) {
    const chunksByLocale = (chunksByKey[key] ??=
      {}) as DictionaryChunksByLocale;
    chunksByLocale[locale] = [
      ...new Set([
        ...(chunksByLocale[locale] ?? []),
        ...getChunkUrls(chunk, base),
      ]),
    ].sort();
  }

  if (qualifiedKeys.size === 0) return chunksByKey;

  const dictionariesRoot = normalizePath(dynamicDictionariesDir);
  const chunkByModuleId = new Map(
    modules.map(({ key, segments, chunk }) => [
      [
        dictionariesRoot,
        DYNAMIC_DICTIONARIES_JSON_SUBDIR,
        key,
        ...segments,
      ].join('/'),
      chunk,
    ])
  );
  const getUrls = (specifier: string): string[] | undefined => {
    const chunk = chunkByModuleId.get(posix.join(dictionariesRoot, specifier));
    return chunk ? getChunkUrls(chunk, base) : undefined;
  };

  for (const key of qualifiedKeys) {
    const specifiers = readQualifiedEntry(key);
    if (!specifiers) continue;

    const { [QUALIFIER_DYNAMIC_TYPES_KEY]: qualifierTypes, ...trees } =
      specifiers;

    chunksByKey[key] = {
      ...mapSpecifierTree(trees as QualifiedLeafTree<string>, getUrls),
      [QUALIFIER_DYNAMIC_TYPES_KEY]: qualifierTypes,
    } as QualifiedLeafMap<string[]>;
  }

  return chunksByKey;
};
