import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';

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
  const jsonRoot = `${dictionariesRoot}${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;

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

  const addChunk = (locale: string, output: BundleChunk): void => {
    const files = chunksByLocale[locale] ?? [];

    for (const file of [output.fileName, ...output.imports]) {
      if (!loadedFileNames.has(file) && !files.includes(file)) {
        files.push(file);
      }
    }
    chunksByLocale[locale] = files;
  };

  for (const output of Object.values(chunks)) {
    // A facade holds no module: `intlayerChunk` points its imports at the
    // chunk holding the dictionary, which is listed through its own modules.
    if (!isBundleChunk(output)) continue;

    for (const moduleId of output.moduleIds) {
      const posixId = toPosixModuleId(moduleId);
      if (!posixId.startsWith(jsonRoot) || !posixId.endsWith('.json')) {
        continue;
      }

      const segments = posixId.slice(jsonRoot.length).split('/');
      if (segments.length !== 2) continue;

      const [key, fileName] = segments as [string, string];
      if (!evaluatedKeys.has(key)) continue;

      addChunk(fileName.slice(0, -'.json'.length), output);
    }
  }

  for (const files of Object.values(chunksByLocale)) files.sort();

  return chunksByLocale;
};
