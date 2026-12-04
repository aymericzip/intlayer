import { readdirSync } from 'node:fs';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { colorizeNumber, getAppLogger } from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin } from 'vite';
import {
  applyTextEdits,
  collectFacadeRedirectEdits,
  type DictionaryFacadeRedirect,
  readDictionaryFacade,
  shiftSourceMapMappings,
} from './dictionaryFacades';

/**
 * Module-graph accessor Rolldown passes to a chunk-name function.
 *
 * Declared structurally rather than imported from `rolldown` so this plugin
 * keeps working against the Rolldown bundled inside Vite, whose types are not
 * re-exported.
 */
export type ChunkingContext = {
  getModuleInfo: (moduleId: string) => ModuleGraphNode | null;
};

export type ModuleGraphNode = {
  id: string;
  isEntry: boolean;
  /** Ids of the modules that statically `import` this one. */
  importers: string[];
  /** Ids of the modules that reach this one through `import()`. */
  dynamicImporters: string[];
};

/** A per-locale dictionary chunk, identified from its module id. */
export type DictionaryModule = {
  key: string;
  locale: string;
};

/**
 * Builds the parser that recognises a per-locale dictionary chunk emitted in
 * `dynamic` import mode.
 *
 * The layout is read relative to `dynamicDictionariesDir` rather than matched
 * anywhere in the path, so an application file that happens to sit under its own
 * `json/<something>/<something>.json` cannot be mistaken for a dictionary.
 * Everything between the key and the locale is a qualifier dimension
 * (collections, variants), which is why the middle segments are skipped instead
 * of being required to be absent.
 *
 * @param dynamicDictionariesDir - Absolute, POSIX-normalized dictionaries root.
 * @returns Parser returning the key and locale, or `null` for any other module.
 */
export const createDictionaryModuleParser = (
  dynamicDictionariesDir: string
): ((moduleId: string) => DictionaryModule | null) => {
  const prefix = `${dynamicDictionariesDir}/${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;

  return (moduleId) => {
    // Vite appends query suffixes (`?import`, `?url`) to module ids.
    const posixId = normalizePath(moduleId.split('?', 1)[0] ?? moduleId);
    if (!posixId.startsWith(prefix)) return null;

    const segments = posixId.slice(prefix.length).split('/');
    // `<key>/…qualifier segments…/<locale>.json` — at least a key and a file.
    if (segments.length < 2) return null;

    const fileName = segments[segments.length - 1]!;
    if (!fileName.endsWith('.json')) return null;

    return {
      key: segments[0]!,
      locale: fileName.slice(0, -'.json'.length),
    };
  };
};

/** Whether a directory holds at least one subdirectory (`false` if absent). */
const hasSubdirectory = (directory: string): boolean => {
  try {
    return readdirSync(directory, { withFileTypes: true }).some((entry) =>
      entry.isDirectory()
    );
  } catch {
    return false;
  }
};

/**
 * Builds the predicate recognising a chunk of a qualified dictionary
 * (collection / variant): an entry chunk nested by dimension
 * (`json/<key>/<…segments>/<locale>.json`), or the metadata index a collection
 * writes where a plain key keeps its chunk (`json/<key>/<locale>.json`).
 *
 * Those chunks must stay apart: a qualified key is read one entry at a time, so
 * grouping its entries by boundary would make every page download all of them.
 *
 * @param dynamicDictionariesDir - Absolute, POSIX-normalized dictionaries root.
 * @param hasNestedEntries - Whether a key directory holds entry subdirectories.
 * @returns Predicate answering `true` for any chunk of a qualified key.
 */
export const createQualifiedChunkDetector = (
  dynamicDictionariesDir: string,
  hasNestedEntries: (keyDirectory: string) => boolean = hasSubdirectory
): ((moduleId: string) => boolean) => {
  const prefix = `${dynamicDictionariesDir}/${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;
  const qualifiedByKey = new Map<string, boolean>();

  return (moduleId) => {
    const posixId = normalizePath(moduleId.split('?', 1)[0] ?? moduleId);
    if (!posixId.startsWith(prefix)) return false;

    const segments = posixId.slice(prefix.length).split('/');
    if (segments.length < 2) return false;

    // Qualifier segments between the key and the locale file.
    if (segments.length > 2) return true;

    const key = segments[0]!;
    const cachedQualified = qualifiedByKey.get(key);
    if (cachedQualified !== undefined) return cachedQualified;

    const isQualified = hasNestedEntries(`${prefix}${key}`);
    qualifiedByKey.set(key, isQualified);

    return isQualified;
  };
};

/** Characters that are unsafe in a chunk file name. */
const UNSAFE_NAME_CHARACTERS = /[^a-zA-Z0-9]+/g;

/**
 * Short, stable digest of a module id, appended to a boundary name so two
 * boundaries sharing a basename (`index.tsx` and `index.tsx`) do not collapse
 * into a single chunk.
 */
const digest = (value: string): string => {
  let hash = 5381;
  for (let index = 0; index < value.length; index++) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36).slice(0, 6);
};

/** Turns a boundary module id into a readable chunk-name fragment. */
export const toBoundaryName = (moduleId: string): string => {
  const fileName = normalizePath(moduleId).split('/').pop() ?? 'chunk';
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .replace(UNSAFE_NAME_CHARACTERS, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'chunk'}-${digest(moduleId)}`;
};

/**
 * Whether a module is a root of the graph: an entry, or a module nothing
 * imports. Its static closure is evaluated at startup.
 */
const isGraphRootNode = (node: ModuleGraphNode): boolean =>
  node.isEntry ||
  (node.importers.length === 0 && node.dynamicImporters.length === 0);

/**
 * Walks up the import graph from a dictionary JSON to the code-split boundaries
 * that reach it.
 *
 * A module pulled in through `import()` — a `React.lazy` section, a split
 * route — begins its own chunk, so it is the unit whose dictionaries should
 * travel together: one request per Suspense boundary rather than one per
 * dictionary. The walk deliberately starts from the JSON's importers rather
 * than the JSON itself, because *every* dictionary is reached through
 * `import()` and would otherwise be read as its own boundary.
 *
 * A module both `import()`ed and statically imported is not a boundary: it is
 * evaluated whenever a static importer is, so the walk climbs through those
 * (up to the startup chunk when the entry reaches it). Its own `import()` may
 * then fetch that importer's group too, a small overfetch traded for not
 * splitting startup text into many tiny chunks.
 *
 * @returns Boundary ids reaching this dictionary, empty when the graph is
 *          unavailable (the module was pruned, or resolution failed).
 */
export const resolveBoundaries = (
  jsonModuleId: string,
  context: ChunkingContext
): string[] => {
  const jsonNode = context.getModuleInfo(jsonModuleId);
  if (!jsonNode) return [];

  return climbToBoundaries(
    [...jsonNode.dynamicImporters, ...jsonNode.importers],
    context
  );
};

/**
 * Climbs static importers from the given modules up to the boundaries that
 * evaluate them: entries, and modules reached only through `import()`.
 *
 * @returns Sorted boundary ids.
 */
const climbToBoundaries = (
  startModuleIds: string[],
  context: ChunkingContext
): string[] => {
  const visited = new Set<string>();
  const boundaries = new Set<string>();
  const queue: string[] = [...startModuleIds];

  while (queue.length > 0) {
    const currentId = queue.pop() as string;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const node = context.getModuleInfo(currentId);
    if (!node) continue;

    // Only static importers make a module run with another chunk: one reached
    // solely through `import()` (or nothing) starts its own chunk.
    const isBoundary = node.isEntry || node.importers.length === 0;

    if (isBoundary) {
      boundaries.add(currentId);
      continue;
    }

    queue.push(...node.importers);
  }

  return [...boundaries].sort();
};

/** Memoized boundary dominators, shared across one build's chunking calls. */
export type BoundaryDominatorCache = Map<string, ReadonlySet<string>>;

/** Per-build facts kept beside a {@link BoundaryDominatorCache}. */
type BoundaryGraphMemo = {
  /** Parent boundaries: `climbToBoundaries` must run once per boundary. */
  parentsByBoundary: Map<string, string[]>;
  /** Cached boundaries no graph root reaches (cached with no dominator). */
  unreachableBoundaries: Set<string>;
};

const boundaryGraphMemos = new WeakMap<
  BoundaryDominatorCache,
  BoundaryGraphMemo
>();

const getBoundaryGraphMemo = (
  cache: BoundaryDominatorCache
): BoundaryGraphMemo => {
  let memo = boundaryGraphMemos.get(cache);

  if (!memo) {
    memo = { parentsByBoundary: new Map(), unreachableBoundaries: new Set() };
    boundaryGraphMemos.set(cache, memo);
  }

  return memo;
};

/**
 * Boundaries that are always loaded before the given boundary: every chain of
 * `import()` leading to it passes through each of them.
 *
 * Solved as the classic iterative dominator fixpoint over the boundary's
 * uncached ancestors, cached ones being fixed inputs, so `import()` cycles,
 * including a chunk importing itself as TanStack Router's split routes do,
 * leave the result exact. A boundary no graph root reaches gets no dominator,
 * which only means fewer groups are merged. Every ancestor solved on the way
 * is cached.
 *
 * @param boundaryId - Boundary module id.
 * @param context - Module graph accessor.
 * @param cache - Per-build memo.
 */
export const resolveBoundaryDominators = (
  boundaryId: string,
  context: ChunkingContext,
  cache: BoundaryDominatorCache = new Map()
): ReadonlySet<string> => {
  const cachedDominators = cache.get(boundaryId);
  if (cachedDominators) return cachedDominators;

  const memo = getBoundaryGraphMemo(cache);

  const getParents = (currentId: string): string[] => {
    const knownParents = memo.parentsByBoundary.get(currentId);
    if (knownParents) return knownParents;

    const node = context.getModuleInfo(currentId);
    // An entry, or a module never `import()`ed, is a graph root.
    const parentIds =
      !node || node.isEntry || node.dynamicImporters.length === 0
        ? []
        : climbToBoundaries(node.dynamicImporters, context);
    memo.parentsByBoundary.set(currentId, parentIds);

    return parentIds;
  };

  // Uncached ancestors to solve; the walk stops at cached ones.
  const unsolvedIds: string[] = [];
  const visitedIds = new Set<string>([boundaryId]);
  const pendingIds = [boundaryId];

  while (pendingIds.length > 0) {
    const currentId = pendingIds.pop() as string;
    unsolvedIds.push(currentId);

    for (const parentId of getParents(currentId)) {
      if (visitedIds.has(parentId) || cache.has(parentId)) continue;
      visitedIds.add(parentId);
      pendingIds.push(parentId);
    }
  }

  // Dominators including the boundary itself; `null` is the universal set,
  // the value of a boundary no root has reached yet.
  const dominatorsByBoundary = new Map<string, Set<string> | null>();

  const getDominators = (ancestorId: string): Set<string> | null => {
    if (dominatorsByBoundary.has(ancestorId)) {
      return dominatorsByBoundary.get(ancestorId) ?? null;
    }
    if (memo.unreachableBoundaries.has(ancestorId)) return null;

    return new Set([ancestorId, ...(cache.get(ancestorId) ?? [])]);
  };

  for (const ancestorId of unsolvedIds) {
    dominatorsByBoundary.set(
      ancestorId,
      getParents(ancestorId).length === 0 ? new Set([ancestorId]) : null
    );
  }

  let hasChanged = true;

  while (hasChanged) {
    hasChanged = false;

    for (const ancestorId of unsolvedIds) {
      const parentIds = getParents(ancestorId);
      if (parentIds.length === 0) continue;

      // Intersection over the reached parents; unreached ones are universal.
      const [firstReached, ...otherReached] = parentIds
        .map(getDominators)
        .filter((dominators): dominators is Set<string> => dominators !== null);

      if (!firstReached) continue;

      const commonDominators = new Set<string>([ancestorId]);

      for (const dominatorId of firstReached) {
        if (otherReached.every((dominators) => dominators.has(dominatorId))) {
          commonDominators.add(dominatorId);
        }
      }

      const previousDominators = dominatorsByBoundary.get(ancestorId);

      // Values only shrink once set, so a size change is a change.
      if (
        !previousDominators ||
        previousDominators.size !== commonDominators.size
      ) {
        dominatorsByBoundary.set(ancestorId, commonDominators);
        hasChanged = true;
      }
    }
  }

  for (const ancestorId of unsolvedIds) {
    const dominators = dominatorsByBoundary.get(ancestorId);
    const strictDominators = new Set(dominators ?? []);
    strictDominators.delete(ancestorId);

    if (!dominators) memo.unreachableBoundaries.add(ancestorId);
    cache.set(ancestorId, strictDominators);
  }

  return cache.get(boundaryId) ?? new Set();
};

/** How a dictionary's group was chosen, for the build summary. */
export type DictionaryGroupKind = 'boundary' | 'entry' | 'shared';

/** Locale-independent group a dictionary belongs to. */
export type DictionaryGroupScope = {
  kind: DictionaryGroupKind;
  /** Chunk-name fragment placed between `intlayer-` and the locale. */
  scope: string;
};

/**
 * Picks the group of a dictionary from the boundaries that reach it.
 *
 * First, a boundary always loaded after another member of the set is dropped:
 * that member needs the dictionary itself and loads first, so the dictionary
 * is fetched with it anyway (e.g. an entry lazily importing the app root, whose
 * routes are lazy too). Then, on the remaining set:
 *
 * - One boundary → that boundary's group.
 * - Reached from exactly one graph root (entry) → the entry's group: the entry's
 *   static closure is evaluated at startup, so the dictionary is fetched then
 *   anyway, and lazy boundaries only ever load after it.
 * - Otherwise → a group keyed by the *set* of boundaries (the roots alone when
 *   several entries reach it). A page therefore only downloads dictionaries
 *   that every member of its group's set needs, never another page's content.
 *
 * Small set groups are deliberately not merged: merging two sets makes the
 * pages of one download the content of the other, which is the exact defect
 * a single global shared chunk had. The cost is more, smaller requests, which
 * HTTP/2 multiplexing absorbs far better than unused bytes.
 *
 * @param reachingBoundaries - Sorted boundary ids from `resolveBoundaries`.
 * @param context - Module graph accessor.
 * @param dominatorCache - Per-build memo for `resolveBoundaryDominators`.
 * @returns The group scope, or `null` when no boundary reaches the dictionary.
 */
export const resolveDictionaryGroupScope = (
  reachingBoundaries: string[],
  context: ChunkingContext,
  dominatorCache: BoundaryDominatorCache = new Map()
): DictionaryGroupScope | null => {
  if (reachingBoundaries.length === 0) return null;

  const reachingSet = new Set(reachingBoundaries);
  const undominatedBoundaries = reachingBoundaries.filter(
    (boundaryId) =>
      ![...resolveBoundaryDominators(boundaryId, context, dominatorCache)].some(
        (dominatorId) => reachingSet.has(dominatorId)
      )
  );
  // Boundaries dominating each other (an import cycle) cancel out: keep all.
  const boundaries =
    undominatedBoundaries.length > 0
      ? undominatedBoundaries
      : reachingBoundaries;

  const rootBoundaries = boundaries.filter((boundaryId) => {
    const node = context.getModuleInfo(boundaryId);
    return node !== null && isGraphRootNode(node);
  });

  if (boundaries.length === 1) {
    return {
      kind: rootBoundaries.length === 1 ? 'entry' : 'boundary',
      scope: toBoundaryName(boundaries[0]!),
    };
  }

  if (rootBoundaries.length === 1) {
    return { kind: 'entry', scope: toBoundaryName(rootBoundaries[0]!) };
  }

  const setMembers = rootBoundaries.length > 1 ? rootBoundaries : boundaries;

  return {
    kind: 'shared',
    scope: `shared-${digest(setMembers.map(normalizePath).join('\n'))}`,
  };
};

/**
 * Groups dynamically imported dictionaries by the code-split boundary that
 * consumes them, so each lazily loaded page or section fetches its content in
 * a single request instead of one per dictionary.
 *
 * Without this, `importMode: 'dynamic'` emits a chunk per dictionary per
 * locale. A page assembled from many components then issues dozens of ~3 KB
 * requests, and because each is discovered only once its consumer has
 * executed, they land in the last wave of the request waterfall — page text
 * arrives after everything else.
 *
 * Switching to `importMode: 'static'` would collapse those requests but inline
 * every locale into the bundle, which does not scale past a handful of
 * languages. Grouping keeps the per-locale split and removes the fragmentation.
 *
 * Dictionaries reached from more than one boundary go to the entry's chunk when
 * an entry reaches them, and otherwise to a chunk keyed by the set of boundaries
 * reaching them (see `resolveDictionaryGroupScope`). No page ships another
 * page's content and the bytes are not duplicated across chunks.
 *
 * Because a boundary's dictionaries share one chunk, warming that chunk warms
 * the whole boundary in a single request — which is why the top-level-await
 * preload (`intlayerPreload`) costs one request per boundary rather than one
 * per dictionary, without any page loading content belonging to another.
 *
 * Collections and variants are left out: their entries (and a collection's
 * metadata index) keep one chunk each, since a page reads only the entries its
 * selector targets.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const intlayerChunk = (intlayerConfig: IntlayerConfig): Plugin => {
  const dynamicDictionariesDir = normalizePath(
    intlayerConfig.system.dynamicDictionariesDir
  );

  const parseDictionaryModule = createDictionaryModuleParser(
    dynamicDictionariesDir
  );

  const appLogger = getAppLogger(intlayerConfig);

  /** Dictionary modules assigned to each group, for the build summary. */
  const grouped = new Map<string, string[]>();
  /** Locale-independent scope of each group, keyed by group kind. */
  const scopesByKind = new Map<DictionaryGroupKind, Set<string>>();
  /** Dictionaries the graph walk could not attribute to any boundary. */
  const unresolved: string[] = [];
  /** Boundary dominators, memoized for the build's chunking calls. */
  const dominatorCache: BoundaryDominatorCache = new Map();
  /** Facade chunks whose imports were pointed at their group. */
  let facadeRedirectCount = 0;

  /** Records a dictionary against its group and returns the group name. */
  const assign = (
    groupScope: DictionaryGroupScope,
    locale: string,
    dictionaryKey: string
  ): string => {
    const groupName = `intlayer-${groupScope.scope}-${locale}`;
    const members = grouped.get(groupName) ?? [];
    members.push(dictionaryKey);
    grouped.set(groupName, members);

    const kindScopes = scopesByKind.get(groupScope.kind) ?? new Set<string>();
    kindScopes.add(groupScope.scope);
    scopesByKind.set(groupScope.kind, kindScopes);

    return groupName;
  };

  const isQualifiedChunk = createQualifiedChunkDetector(dynamicDictionariesDir);

  /** Plain dictionary chunks only: qualified ones keep their own chunk. */
  const isGroupableDictionaryModule = (moduleId: string): boolean =>
    parseDictionaryModule(moduleId) !== null && !isQualifiedChunk(moduleId);

  return {
    name: 'vite-intlayer-chunk-plugin',

    /**
     * Grouping only exists to undo build-time fragmentation, so the dev server —
     * which serves modules unbundled — is skipped.
     *
     * The build is deliberately *not* gated on the configured `importMode`: a
     * `.content` file can set `importMode: 'dynamic'` on a single dictionary
     * under a `static` or `fetch` global mode, and those dictionaries fragment
     * exactly like a fully dynamic build. Modules that reach the graph are the
     * honest signal, so the group's `test` does the gating instead — it simply
     * matches nothing when no dictionary resolves to dynamic.
     */
    apply: (_viteConfig, env) =>
      intlayerConfig.build.chunkGrouping && env.command === 'build',

    config: () => {
      return {
        // Scoped to the client build. Dictionary chunks only exist to be
        // fetched by a browser, and `build` at the top level would apply to
        // every environment — re-chunking the server bundle too, where
        // reordering a dependency's modules can break their initialisation.
        environments: {
          client: {
            build: {
              rolldownOptions: {
                output: {
                  codeSplitting: {
                    groups: [
                      {
                        // `name` is a function, so Rolldown needs a static
                        // label for its bundler timing report.
                        debugName: 'intlayer-dictionaries',
                        name: (moduleId: string, context: ChunkingContext) => {
                          const dictionary = parseDictionaryModule(moduleId);
                          if (!dictionary || isQualifiedChunk(moduleId)) {
                            return null;
                          }

                          const groupScope = resolveDictionaryGroupScope(
                            resolveBoundaries(moduleId, context),
                            context,
                            dominatorCache
                          );
                          if (!groupScope) {
                            unresolved.push(moduleId);
                            return null;
                          }

                          return assign(
                            groupScope,
                            dictionary.locale,
                            dictionary.key
                          );
                        },
                        test: isGroupableDictionaryModule,
                        // Dictionaries are small individually; the point is to
                        // group them, so the surrounding build's size floor must
                        // not dissolve these chunks back into their parents.
                        minSize: 0,
                        minShareCount: 1,
                        priority: 50,
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      };
    },

    /**
     * Points every `import()` of a grouped dictionary at the chunk holding it,
     * instead of the one-line facade the bundler emits for each dictionary and
     * locale — one request per dictionary otherwise survives the grouping.
     *
     * The facades stay in the output, unreferenced, so anything this pass does
     * not rewrite still resolves. Source maps are shifted to match.
     */
    generateBundle: {
      order: 'post',
      handler(_outputOptions, bundle) {
        const redirects = new Map<string, DictionaryFacadeRedirect>();

        for (const output of Object.values(bundle)) {
          if (output.type !== 'chunk' || output.moduleIds.length > 0) continue;
          if (!output.facadeModuleId) continue;
          if (!isGroupableDictionaryModule(output.facadeModuleId)) continue;

          let program: unknown;
          try {
            program = this.parse(output.code);
          } catch {
            continue;
          }

          const redirect = readDictionaryFacade(
            output,
            program,
            isGroupableDictionaryModule
          );
          if (redirect && bundle[redirect.targetFileName]) {
            redirects.set(redirect.facadeFileName, redirect);
          }
        }

        if (redirects.size === 0) return;

        for (const output of Object.values(bundle)) {
          if (output.type !== 'chunk' || redirects.has(output.fileName)) {
            continue;
          }

          if (
            !output.dynamicImports.some((fileName) =>
              redirects.has(fileName)
            ) &&
            !output.code.includes('__vite__mapDeps')
          )
            continue;
          let program: unknown;
          try {
            program = this.parse(output.code);
          } catch {
            continue;
          }
          const edits = collectFacadeRedirectEdits(
            output.code,
            output.fileName,
            redirects,
            program
          );
          if (edits.length === 0) continue;

          const originalCode = output.code;
          output.code = applyTextEdits(originalCode, edits);

          // Rollup writes `chunk.map` later; Rolldown already emitted the map
          // as an asset next to the chunk.
          if (output.map) {
            output.map.mappings = shiftSourceMapMappings(
              output.map.mappings,
              originalCode,
              edits
            );
          }

          const mapAsset =
            bundle[output.sourcemapFileName ?? `${output.fileName}.map`];
          if (
            mapAsset?.type === 'asset' &&
            typeof mapAsset.source === 'string'
          ) {
            const sourceMap = JSON.parse(mapAsset.source) as {
              mappings: string;
            };
            sourceMap.mappings = shiftSourceMapMappings(
              sourceMap.mappings,
              originalCode,
              edits
            );
            mapAsset.source = JSON.stringify(sourceMap);
          }
        }

        facadeRedirectCount += redirects.size;
      },
    },

    /**
     * Reports what the grouping actually did. Silence here means the group
     * never matched — the usual cause is an `importMode` that emits no
     * per-dictionary chunks at all.
     */
    closeBundle() {
      const groupCount = grouped.size;
      if (groupCount === 0 && unresolved.length === 0) return;

      const dictionaryCount = [...grouped.values()].reduce(
        (total, members) => total + members.length,
        0
      );

      const countScopes = (kind: DictionaryGroupKind): number =>
        scopesByKind.get(kind)?.size ?? 0;

      appLogger(
        `Grouped ${colorizeNumber(dictionaryCount)} dictionary chunks into ${colorizeNumber(groupCount)} chunks (per locale: ${colorizeNumber(countScopes('entry'))} entry, ${colorizeNumber(countScopes('boundary'))} boundary, ${colorizeNumber(countScopes('shared'))} shared-set groups).`
      );

      if (facadeRedirectCount > 0) {
        appLogger(
          `Pointed ${colorizeNumber(facadeRedirectCount)} dictionary imports at their grouped chunk, skipping their facade chunk.`,
          { isVerbose: true }
        );
      }

      if (unresolved.length > 0) {
        appLogger(
          `${unresolved.length} dictionaries had no resolvable boundary and kept their own chunk.`,
          { level: 'warn' }
        );
      }

      grouped.clear();
      scopesByKind.clear();
      dominatorCache.clear();
      unresolved.length = 0;
      facadeRedirectCount = 0;
    },
  };
};
