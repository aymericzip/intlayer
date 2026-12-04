import { createRequire } from 'node:module';
import { posix } from 'node:path';
import { IMPORT_MODE } from '@intlayer/config/defaultValues';
import {
  buildDictionaryPreloadRuntime,
  resolvePreloadModuleId,
} from '@intlayer/config/dictionaryPreload';
import { normalizePath } from '@intlayer/config/utils';
import { getDictionaries } from '@intlayer/dictionaries-entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import MagicString from 'magic-string';
import type { Plugin } from 'vite';
import {
  type BundleChunk,
  collectDictionaryChunksByLocale,
  collectStaticClosure,
  DICTIONARY_PRELOAD_RUNTIME_ID,
  getPreloadedKeysInChunk,
  isBundleChunk,
  toPosixModuleId,
} from './dictionaryChunks';

export { DICTIONARY_PRELOAD_RUNTIME_ID } from './dictionaryChunks';

/** Resolved id of {@link DICTIONARY_PRELOAD_RUNTIME_ID}. */
const RESOLVED_RUNTIME_ID = `\0${DICTIONARY_PRELOAD_RUNTIME_ID}`;

/** Local name the wrapper is imported under in a transformed module. */
export const AWAIT_PRELOADS_IDENTIFIER = '__intlayerAwaitDictionaryPreloads';

/**
 * Prefix of the string the transform passes as the wrapper's second argument,
 * followed by the index of the imported module id. `renderChunk` swaps it for
 * the target's dictionary chunks once they are known.
 */
const DICTIONARY_CHUNKS_MARKER_PREFIX = '__intlayerDictionaryChunks:';

/** Matches a marker, in whatever quotes the code generator left it. */
const DICTIONARY_CHUNKS_MARKER_PATTERN = new RegExp(
  `(["'\`])${DICTIONARY_CHUNKS_MARKER_PREFIX}(\\d+)\\1`,
  'g'
);

/** Locale resolver id, resolved once from this package. */
let preloadModuleId: string | undefined;

/**
 * Absolute id of the locale resolver the runtime imports — resolved from this
 * package for the same reason as the preamble's (see `intlayerPreload`).
 */
const getPreloadModuleId = (): string => {
  preloadModuleId ??= normalizePath(
    resolvePreloadModuleId(createRequire(import.meta.url))
  );
  return preloadModuleId;
};

/** Cheap pre-filter: only modules with an `import(` are parsed. */
const DYNAMIC_IMPORT_HINT = /\bimport\s*\(/;

/** The ESTree node shape the walk reads. */
type EstreeNode = {
  type: string;
  start: number;
  end: number;
  [field: string]: unknown;
};

const isEstreeNode = (value: unknown): value is EstreeNode =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as EstreeNode).type === 'string';

/** Collects every `import()` expression of a program, in source order. */
export const collectImportExpressions = (program: unknown): EstreeNode[] => {
  const importExpressions: EstreeNode[] = [];

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const element of value) visit(element);
      return;
    }
    if (!isEstreeNode(value)) return;

    if (value.type === 'ImportExpression') importExpressions.push(value);

    for (const [field, child] of Object.entries(value)) {
      if (field !== 'type' && typeof child === 'object') visit(child);
    }
  };

  visit(program);

  return importExpressions.sort((first, second) => first.start - second.start);
};

/** The specifier of an `import()`, when it is a static string. */
export const getStaticImportSpecifier = (
  importExpression: EstreeNode
): string | undefined => {
  const source = importExpression.source;
  if (!isEstreeNode(source)) return undefined;

  if (source.type === 'Literal' && typeof source.value === 'string') {
    return source.value;
  }

  const quasis = source.quasis;
  if (
    source.type === 'TemplateLiteral' &&
    Array.isArray(source.expressions) &&
    source.expressions.length === 0 &&
    Array.isArray(quasis) &&
    isEstreeNode(quasis[0])
  ) {
    const cooked = (quasis[0].value as { cooked?: unknown } | undefined)
      ?.cooked;
    return typeof cooked === 'string' ? cooked : undefined;
  }

  return undefined;
};

/** End offset of the leading directive prologue (`'use client'`, …). */
const getDirectivePrologueEnd = (program: EstreeNode): number => {
  let prologueEnd = 0;

  for (const statement of (program.body as unknown[]) ?? []) {
    if (
      !isEstreeNode(statement) ||
      statement.type !== 'ExpressionStatement' ||
      typeof statement.directive !== 'string'
    ) {
      break;
    }
    prologueEnd = statement.end;
  }

  return prologueEnd;
};

/**
 * Wraps every `import()` of a module so it resolves only once the dictionary
 * preloads its target started have settled.
 *
 * Nested imports (`import(import.meta.env.X ? …)`) never occur in practice;
 * only the outermost expressions are wrapped, which keeps the edit ranges
 * disjoint.
 *
 * @param code - Module source (plain JavaScript).
 * @param program - ESTree `Program` of `code`, with UTF-16 offsets.
 * @param moduleId - Module id, used as the source map's source.
 * @param markersByStart - Second argument to pass to the wrapper, keyed by the
 *                         start offset of the `import()` it wraps.
 * @returns The rewritten code and its source map, or `null` when the module
 *          holds no `import()`.
 */
export const wrapDynamicImports = (
  code: string,
  program: unknown,
  moduleId: string,
  markersByStart: ReadonlyMap<number, string> = new Map()
): { code: string; map: ReturnType<MagicString['generateMap']> } | null => {
  if (!isEstreeNode(program)) return null;

  const importExpressions = collectImportExpressions(program);
  if (importExpressions.length === 0) return null;

  const magicString = new MagicString(code);
  let lastWrappedEnd = -1;

  for (const importExpression of importExpressions) {
    if (importExpression.start < lastWrappedEnd) continue;

    magicString.appendLeft(
      importExpression.start,
      `${AWAIT_PRELOADS_IDENTIFIER}(`
    );
    const marker = markersByStart.get(importExpression.start);
    magicString.prependRight(
      importExpression.end,
      marker ? `, ${JSON.stringify(marker)})` : ')'
    );
    lastWrappedEnd = importExpression.end;
  }

  const runtimeImport = `import { awaitDictionaryPreloads as ${AWAIT_PRELOADS_IDENTIFIER} } from '${DICTIONARY_PRELOAD_RUNTIME_ID}';\n`;
  const prologueEnd = getDirectivePrologueEnd(program);

  if (prologueEnd > 0) {
    magicString.appendRight(prologueEnd, `\n${runtimeImport}`);
  } else {
    magicString.prepend(runtimeImport);
  }

  return {
    code: magicString.toString(),
    map: magicString.generateMap({
      source: moduleId,
      includeContent: true,
      hires: 'boundary',
    }),
  };
};

/** Locates an exact module id before considering a unique query-free match. */
const findTargetChunk = (targetId: string, outputs: BundleChunk[]) => {
  const exactId = normalizePath(targetId);
  const matchesExact = (id: string | null | undefined): boolean =>
    !!id && normalizePath(id) === exactId;
  const exact =
    outputs.find((chunk) => matchesExact(chunk.facadeModuleId)) ??
    outputs.find((chunk) => chunk.moduleIds.some(matchesExact));
  if (exact) return exact;

  const baseId = toPosixModuleId(targetId);
  const matchesBase = (id: string | null | undefined): boolean =>
    !!id && toPosixModuleId(id) === baseId;
  const candidates = outputs.filter(
    (chunk) =>
      matchesBase(chunk.facadeModuleId) || chunk.moduleIds.some(matchesBase)
  );
  return candidates.length === 1 ? candidates[0] : undefined;
};

/** The files a target downloads eagerly and the chunks owning its readers. */
export type DictionaryChunkPlan = {
  chunksByLocale: Record<string, string[]>;
  entryChunkPaths: string[];
};

/** Collects preloads and the full static closure's dictionary owners for an import. */
export const buildDictionaryChunkDependencies = (
  importerChunk: BundleChunk,
  targetId: string,
  chunks: Readonly<Record<string, unknown>>,
  dynamicDictionariesDir: string,
  preloadedKeys: ReadonlySet<string>
): DictionaryChunkPlan | undefined => {
  const targetChunk = findTargetChunk(
    targetId,
    Object.values(chunks).filter(isBundleChunk)
  );
  if (!targetChunk) return undefined;

  const importerClosure = collectStaticClosure(
    [importerChunk.fileName],
    chunks
  );
  const targetClosure = collectStaticClosure([targetChunk.fileName], chunks);

  // Entry points evaluated by the importer already started their loads.
  const newlyEvaluated = new Set(
    [...targetClosure].filter((fileName) => !importerClosure.has(fileName))
  );

  const chunksByLocale = collectDictionaryChunksByLocale({
    closure: newlyEvaluated,
    chunks,
    dynamicDictionariesDir,
    preloadedKeys,
    loadedFileNames: new Set([...importerClosure, ...targetClosure]),
  });

  const importerDirectory = posix.dirname(importerChunk.fileName);
  const relativeToImporter = (file: string) => {
    const relativePath = posix.relative(importerDirectory, file);
    return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
  };
  const dictionariesRoot = `${normalizePath(dynamicDictionariesDir)}/`;
  // An entry evaluated by the importer (or by a hover) may still be loading.
  const entryChunkPaths = [...targetClosure]
    .filter((fileName) => {
      const chunk = chunks[fileName];
      return (
        isBundleChunk(chunk) &&
        getPreloadedKeysInChunk(chunk, dictionariesRoot, preloadedKeys).length >
          0
      );
    })
    .map(relativeToImporter)
    .sort();
  if (!entryChunkPaths.length) return undefined;

  return {
    chunksByLocale: Object.fromEntries(
      Object.entries(chunksByLocale)
        .filter(([, files]) => files.length > 0)
        .map(([locale, files]) => [locale, files.map(relativeToImporter)])
    ),
    entryChunkPaths,
  };
};

/**
 * Name of the table a chunk declares with every dictionary chunk path its
 * wrapped imports name, so a path shared by many imports is emitted once.
 */
export const DICTIONARY_CHUNK_PATHS_IDENTIFIER =
  '__intlayerDictionaryChunkPaths';

/**
 * Serializes a plan as the wrapper's second argument: the importing module's
 * URL, the chunk's path table, then indexes into that table.
 *
 * @param plan - Plan of one import, or `undefined` when it loads nothing.
 * @param getPathIndex - Index of a path in the chunk's table, adding it.
 */
export const serializeDictionaryChunkPlan = (
  plan: DictionaryChunkPlan | undefined,
  getPathIndex: (path: string) => number
): string => {
  if (!plan) return 'void 0';

  const chunkIndexesByLocale = Object.fromEntries(
    Object.entries(plan.chunksByLocale).map(([locale, paths]) => [
      locale,
      paths.map(getPathIndex),
    ])
  );

  return `[import.meta.url, ${DICTIONARY_CHUNK_PATHS_IDENTIFIER}, ${JSON.stringify(chunkIndexesByLocale)}, ${JSON.stringify(plan.entryChunkPaths.map(getPathIndex))}]`;
};

/**
 * Makes a lazily loaded module resolve together with its dictionaries.
 *
 * In production, a dynamic import of a statically identified target receives
 * the target's dictionary chunks per locale and the JS chunks owning its
 * loader maps. The active locale's assets start downloading beside the route.
 * Once the JS evaluates, the caller waits for those loader maps to be ready,
 * including loads that a hover or shared dependency already started.
 *
 * Only application code is wrapped: `node_modules` and Intlayer's generated
 * files are left alone (the entry points' own loaders must never wait on
 * themselves). Client only, and only when a dictionary loads dynamically.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param preloadedKeys - Keys whose entry point got the preload preamble,
 *   filled by `intlayerPreload`.
 */
export const intlayerAwaitPreloads = (
  intlayerConfig: IntlayerConfig,
  preloadedKeys: ReadonlySet<string> = new Set()
): Plugin => {
  const { dynamicDictionariesDir } = intlayerConfig.system;
  const intlayerDirectories = [
    dynamicDictionariesDir,
    intlayerConfig.system.fetchDictionariesDir,
    intlayerConfig.system.dictionariesDir,
    intlayerConfig.system.mainDir,
  ].map((directory) => `${normalizePath(directory)}/`);

  /** Imported module ids, indexed by their marker. */
  const targetIds: string[] = [];
  const targetIndexById = new Map<string, number>();
  let hasDynamicDictionaries: boolean | undefined;

  /** Built on first use: the import modes need the dictionaries on disk. */
  const getHasDynamicDictionaries = (): boolean => {
    if (hasDynamicDictionaries !== undefined) return hasDynamicDictionaries;

    const configuredImportMode =
      intlayerConfig.build.importMode ??
      intlayerConfig.dictionary?.importMode ??
      IMPORT_MODE;

    hasDynamicDictionaries = (
      Object.values(getDictionaries(intlayerConfig)) as Dictionary[]
    ).some(
      (dictionary) =>
        (dictionary.importMode ?? configuredImportMode) === 'dynamic'
    );

    return hasDynamicDictionaries;
  };

  return {
    name: 'vite-intlayer-await-preloads-plugin',

    apply: (_config, env) =>
      intlayerConfig.build.dictionariesPreload && env.command === 'build',

    resolveId: (source) =>
      source === DICTIONARY_PRELOAD_RUNTIME_ID ? RESOLVED_RUNTIME_ID : null,

    load: (moduleId) =>
      moduleId === RESOLVED_RUNTIME_ID
        ? buildDictionaryPreloadRuntime(getPreloadModuleId())
        : null,

    // Post order: framework compilers (Svelte, Vue, Solid) and route splitting
    // plugins (TanStack Router) have emitted plain JavaScript by now, whatever
    // the plugin order the application declares.
    transform: {
      order: 'post',
      async handler(code, moduleId, options) {
        if (options?.ssr || moduleId.startsWith('\0')) return null;
        if (!DYNAMIC_IMPORT_HINT.test(code)) return null;

        const posixId = toPosixModuleId(moduleId);
        if (posixId.includes('/node_modules/')) return null;
        if (
          intlayerDirectories.some((directory) => posixId.startsWith(directory))
        ) {
          return null;
        }

        if (!getHasDynamicDictionaries()) return null;

        let program: unknown;
        try {
          program = this.parse(code);
        } catch {
          return null;
        }

        const markersByStart = new Map<number, string>();

        for (const importExpression of collectImportExpressions(program)) {
          const specifier = getStaticImportSpecifier(importExpression);
          if (!specifier) continue;

          const resolved = await this.resolve(specifier, moduleId);
          if (!resolved || resolved.external) continue;

          let targetIndex = targetIndexById.get(resolved.id);
          if (targetIndex === undefined) {
            targetIndex = targetIds.push(resolved.id) - 1;
            targetIndexById.set(resolved.id, targetIndex);
          }

          markersByStart.set(
            importExpression.start,
            `${DICTIONARY_CHUNKS_MARKER_PREFIX}${targetIndex}`
          );
        }

        return wrapDynamicImports(code, program, moduleId, markersByStart);
      },
    },

    /**
     * Swaps each marker for its target's dictionary chunks, as indexes into a
     * path table declared once per chunk. File names still hold hash
     * placeholders here, which the bundler resolves afterwards.
     */
    renderChunk(code, chunk, _outputOptions, meta) {
      if (!code.includes(DICTIONARY_CHUNKS_MARKER_PREFIX)) return null;

      const chunks: Readonly<Record<string, unknown>> =
        (meta as { chunks?: Record<string, unknown> } | undefined)?.chunks ??
        {};
      const magicString = new MagicString(code);
      const pathIndexes = new Map<string, number>();

      const getPathIndex = (path: string): number => {
        const existingIndex = pathIndexes.get(path);
        if (existingIndex !== undefined) return existingIndex;

        pathIndexes.set(path, pathIndexes.size);
        return pathIndexes.size - 1;
      };

      for (const match of code.matchAll(DICTIONARY_CHUNKS_MARKER_PATTERN)) {
        const targetId = targetIds[Number(match[2])];
        const plan = targetId
          ? buildDictionaryChunkDependencies(
              chunk as unknown as BundleChunk,
              targetId,
              chunks,
              dynamicDictionariesDir,
              preloadedKeys
            )
          : undefined;

        magicString.overwrite(
          match.index!,
          match.index! + match[0].length,
          serializeDictionaryChunkPlan(plan, getPathIndex)
        );
      }

      if (pathIndexes.size > 0) {
        magicString.prepend(
          `const ${DICTIONARY_CHUNK_PATHS_IDENTIFIER} = ${JSON.stringify([...pathIndexes.keys()])};\n`
        );
      }

      return {
        code: magicString.toString(),
        map: magicString.generateMap({ hires: 'boundary' }),
      };
    },
  };
};
