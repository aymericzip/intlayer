import {
  QUALIFIER_DYNAMIC_METADATA_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import type {
  Dictionary,
  DictionaryMetadata,
  DictionaryQualifierType,
  DictionarySelector,
} from '@intlayer/types/dictionary';
import {
  COMPOSITE_ID_SEPARATOR,
  compareItemSegments,
  matchQualifiedEntryIds,
  resolveEffectiveVariantId,
  serializeItem,
  serializeVariantChain,
} from './qualifiedDictionary';

/**
 * Marker properties of a qualified dynamic loader map: the ordered qualifier
 * dimensions, and the per-locale metadata index loaders. Defined in
 * `@intlayer/config` so the code generator and the build plugins can read them
 * without pulling the runtime in, and re-exported here where their consumers
 * live.
 */
export { QUALIFIER_DYNAMIC_METADATA_KEY, QUALIFIER_DYNAMIC_TYPES_KEY };

/** Cache-key suffix of a metadata index chunk (never a valid composite id). */
const METADATA_INDEX_CACHE_SEGMENT = '#metadata';

/**
 * A lazily-imported per-locale dictionary chunk loader. `loaded` holds its
 * chunk once a preload settled, so a read returns it without waiting.
 */
export type DynamicDictionaryLoader = (() => Promise<Dictionary>) & {
  loaded?: Dictionary;
};

/**
 * Nested tree of per-entry values: one nesting level per declared dimension
 * (in canonical order), leaves are `Leaf`.
 */
export type QualifiedLeafTree<Leaf> = {
  [segment: string]: QualifiedLeafTree<Leaf> | Leaf;
};

/**
 * Shape of a qualified loader map, whatever its leaves hold: loaders in a
 * generated entry point, chunk URLs in the table a server render announces.
 */
export type QualifiedLeafMap<Leaf> = {
  [QUALIFIER_DYNAMIC_TYPES_KEY]: DictionaryQualifierType[];
  /** Per-locale metadata index (absent in older builds). */
  [QUALIFIER_DYNAMIC_METADATA_KEY]?: Record<string, Leaf>;
  [locale: string]:
    | QualifiedLeafTree<Leaf>
    | DictionaryQualifierType[]
    | Record<string, Leaf>
    | undefined;
};

/**
 * Nested tree of chunk loaders: one nesting level per declared dimension (in
 * canonical order), leaves are loaders.
 */
export type QualifiedDynamicLoaderTree =
  QualifiedLeafTree<DynamicDictionaryLoader>;

/**
 * Default export shape of a generated dynamic entry point for a qualified key.
 * One nesting level per dimension under each locale, plus the dimension marker.
 *
 * ```ts
 * {
 *   __intlayerQualifierTypes: ['variant', 'item'],
 *   en: { promo: { '1': () => import('./json/x/promo/1/en.json'), … }, … },
 *   fr: { … },
 * }
 * ```
 */
export type QualifiedDynamicLoaderMap =
  QualifiedLeafMap<DynamicDictionaryLoader>;

/**
 * Type guard discriminating a qualified dynamic loader map (collections /
 * variants, possibly combined) from a plain dynamic loader map.
 */
export const isQualifiedDynamicLoaderMap = (
  value: unknown
): value is QualifiedDynamicLoaderMap =>
  typeof value === 'object' &&
  value !== null &&
  QUALIFIER_DYNAMIC_TYPES_KEY in value;

/** One targeted chunk: its stable cache key and lazy loader. */
export type CollectedChunk = {
  cacheKey: string;
  loader: DynamicDictionaryLoader;
  /** The chunk, already loaded by the entry point's preload. */
  preloaded?: Dictionary;
};

/** The chunks a dynamic read targets. */
export type CollectedChunks = {
  /** True when the `item` axis is open (collection result → array). */
  itemAxisOpen: boolean;
  /** True when a required coordinate is absent (result → [] or null). */
  missed: boolean;
  /** The chunks the selector targets (in collection order for the item axis). */
  chunks: CollectedChunk[];
  /** True when the single chunk is the metadata index, not entry chunks. */
  readsMetadataIndex?: boolean;
};

/** The leaves a read targets in a {@link QualifiedLeafMap}. */
export type CollectedLeaves<Leaf> = {
  /** True when the `item` axis is open (collection result → array). */
  itemAxisOpen: boolean;
  /** True when a required coordinate is absent (result → [] or null). */
  missed: boolean;
  /** Targeted leaves, with their entry segments (in collection order). */
  leaves: { segments: string[]; leaf: Leaf }[];
  /** True when the single leaf is the metadata index, not entry leaves. */
  readsMetadataIndex?: boolean;
};

/**
 * Walks a qualified map following the selector and collects the leaves it
 * targets.
 *
 * Walks one dimension at a time (canonical order `variant → item`): `variant`
 * descends by the serialized id, falling back to `default` when the selected
 * variant has no entry of its own, and `item` either narrows to the selected
 * index or — when no item is given — expands into every sibling entry (the
 * collection axis). Semantics mirror `resolveQualifiedDictionary` so dynamic
 * and static modes behave alike.
 */
export const collectQualifiedLeaves = <Leaf>(
  leafMap: QualifiedLeafMap<Leaf>,
  locale: string,
  selector: DictionarySelector | undefined
): CollectedLeaves<Leaf> => {
  const qualifierTypes = leafMap[QUALIFIER_DYNAMIC_TYPES_KEY];
  const localeTree = leafMap[locale] as QualifiedLeafTree<Leaf> | undefined;

  const itemAxisOpen =
    qualifierTypes.includes('item') && selector?.item === undefined;

  // Listing a collection's metadata reads the per-locale index instead of
  // every entry. A pinned entry keeps reading its own leaf, which carries its
  // metadata and is usually loaded for its content anyway.
  const metadataIndexLeaf =
    selector?.metadataOnly && itemAxisOpen
      ? leafMap[QUALIFIER_DYNAMIC_METADATA_KEY]?.[locale]
      : undefined;

  if (metadataIndexLeaf !== undefined) {
    return {
      itemAxisOpen,
      missed: false,
      readsMetadataIndex: true,
      leaves: [{ segments: [], leaf: metadataIndexLeaf }],
    };
  }

  if (!localeTree) return { itemAxisOpen, missed: true, leaves: [] };

  const leaves: CollectedLeaves<Leaf>['leaves'] = [];

  const walk = (
    node: QualifiedLeafTree<Leaf> | Leaf,
    dimensions: DictionaryQualifierType[],
    segments: string[]
  ): boolean => {
    if (dimensions.length === 0) {
      leaves.push({ segments, leaf: node as Leaf });
      return true;
    }

    const [dimension, ...rest] = dimensions;
    const tree = node as QualifiedLeafTree<Leaf>;

    if (dimension === 'item' && selector?.item === undefined) {
      // Open collection axis: fan out into every sibling entry, ordered.
      for (const segment of Object.keys(tree).sort(compareItemSegments)) {
        walk(tree[segment]!, rest, [...segments, segment]);
      }
      return true;
    }

    // A pinned item descends by its serialized id. A variant with no entry of
    // its own falls back to the `default` entry, so only the entries that
    // actually differ need to be emitted.
    const segment =
      dimension === 'item' && selector?.item !== undefined
        ? serializeItem(selector.item)
        : resolveEffectiveVariantId(
            serializeVariantChain(selector?.variant),
            (variantId) => tree[variantId] !== undefined
          );

    const child = tree[segment];
    if (child === undefined) return false;

    return walk(child, rest, [...segments, segment]);
  };

  const found = walk(localeTree, qualifierTypes, []);

  return { itemAxisOpen, missed: !found, leaves };
};

/**
 * Walks the loader tree following the selector and collects the chunk loaders
 * it targets (see {@link collectQualifiedLeaves}).
 */
export const collectQualifiedChunks = (
  loaderMap: QualifiedDynamicLoaderMap,
  key: string,
  locale: string,
  selector: DictionarySelector | undefined
): CollectedChunks => {
  const { leaves, ...collected } = collectQualifiedLeaves(
    loaderMap,
    locale,
    selector
  );

  return {
    ...collected,
    chunks: leaves.map(({ segments, leaf }) => ({
      cacheKey: collected.readsMetadataIndex
        ? `${key}.${locale}.${METADATA_INDEX_CACHE_SEGMENT}`
        : `${key}.${locale}.${segments.join(COMPOSITE_ID_SEPARATOR)}`,
      loader: leaf,
      preloaded: leaf.loaded,
    })),
  };
};

/**
 * Reads the metadata a selector targets out of a loaded metadata index, with
 * the same entry matching as static mode.
 *
 * @param metadataIndex - The loaded index chunk (`metadata` maps composite ids).
 * @param qualifierTypes - The key's dimensions, in canonical order.
 * @param selector - The selector splitting the dimensions.
 */
export const readMetadataIndex = (
  metadataIndex: Dictionary | undefined,
  qualifierTypes: DictionaryQualifierType[],
  selector: DictionarySelector | undefined
): DictionaryMetadata[] => {
  const indexMetadata = (metadataIndex?.metadata ?? {}) as Record<
    string,
    DictionaryMetadata
  >;

  return matchQualifiedEntryIds(
    Object.keys(indexMetadata),
    qualifierTypes,
    selector
  ).matchedIds.map((compositeId) => indexMetadata[compositeId]!);
};
