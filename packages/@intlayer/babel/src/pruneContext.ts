import type { NestedFieldReferences } from '@intlayer/core/dictionaryManipulator';
import {
  getContentNodeType,
  getNodeContent,
  TRANSLATION,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';

/**
 * Dictionary field usage result for a single dictionary key.
 *
 *   'all'        → could not determine statically which fields are used;
 *                  keep every field (no pruning possible).
 *   Set<string>  → the exact top-level content field names that were accessed.
 */
export type DictionaryFieldUsage = Set<string> | 'all';

/**
 * One node in the nested field-rename tree.
 *
 *   shortName – the compact alias assigned to this field name.
 *   children  – rename table for the next level of user-defined keys inside
 *               this field's value (empty when the value is a leaf / primitive).
 */
export type NestedRenameEntry = {
  shortName: string;
  children: NestedRenameMap;
};

/** A level of the field-rename tree, mapping original field names to entries. */
export type NestedRenameMap = Map<string, NestedRenameEntry>;

/**
 * One opaque consumption of a dictionary content value: the value at
 * `fieldPath` escapes static analysis (passed as-is to a child component or a
 * function argument), so its children must keep their original key names in
 * the compiled JSON.
 */
export type OpaqueFieldOccurrence = {
  /**
   * Original (pre-rename) user-defined field names from the content root to
   * the escaping value, e.g. `['sections', 'hero']` for
   * `<Card data={content.sections.hero} />`.
   */
  fieldPath: string[];

  /** Source locations (`filePath:line`) where the value escapes. */
  locations: string[];
};

/**
 * Shared mutable state created once by the vite plugin and passed by reference
 * to the usage-analyzer (writer) and the prune/minify plugins (readers).
 *
 * Hand-written call sites are analysed in `buildStart`; dictionaries the
 * compiler extracts in memory are analysed during `transform`, and their JSON
 * waits for that analysis (see {@link CompilerDictionaryUsage}).
 */
export type PruneContext = {
  /**
   * Maps every dictionary key seen in source files to the set of top-level
   * content fields statically accessed, or `'all'` when the access pattern
   * could not be determined.
   */
  dictionaryKeyToFieldUsageMap: Map<string, DictionaryFieldUsage>;

  /**
   * Dictionary keys for which the prune/minify step must be skipped entirely
   * because an edge case was detected during analysis or structure recognition.
   */
  dictionariesWithEdgeCases: Set<string>;

  /**
   * True if at least one source file failed to parse during the analysis phase.
   * The prune plugin uses this flag conservatively: any dictionary key without
   * a usage entry might have been referenced by the unparsable file.
   */
  hasUnparsableSourceFiles: boolean;

  /**
   * Maps dictionary keys to source files where a content reference escapes
   * static field analysis.
   */
  dictionaryKeysWithUntrackedBindings: Map<string, string[]>;

  /**
   * Maps each dictionary key to a nested field-rename tree built after the
   * usage analysis phase (only populated when `build.minify` is active and
   * the field usage for that dictionary is a finite `Set<string>`).
   */
  dictionaryKeyToFieldRenameMap: Map<string, NestedRenameMap>;

  /**
   * Maps each dictionary key to the content field paths whose values are
   * consumed "opaquely" (passed as-is to a child component or function
   * argument). When an opaque value has nested user-defined structure, its
   * children must not be renamed.
   *
   * The inner map is keyed by the dot-joined field path for de-duplication
   * only; the authoritative path is {@link OpaqueFieldOccurrence.fieldPath}.
   *
   * Structure: dictionaryKey → joinedFieldPath → { fieldPath, locations }
   */
  dictionaryKeysWithOpaqueFields: Map<
    string,
    Map<string, OpaqueFieldOccurrence>
  >;

  /**
   * Dictionary keys for which field-key renaming must be skipped even if a
   * finite field-usage set was determined.
   *
   * Includes dictionaries read through a shared array callback, where
   * entries may have different aliases, and bindings resolved by
   * the framework-specific extractor (Vue / Svelte SFCs), because the Babel
   * rename plugin cannot update the source-code property accesses for those
   * indirect patterns (Vue `.value.field` / Svelte `$store.field`).
   *
   * Pruning and basic minification still apply; only field-key renaming is
   * suppressed.
   */
  dictionariesSkippingFieldRename: Set<string>;

  /**
   * Plain variable bindings that require a framework-specific secondary pass.
   *
   * Populated during the Babel analysis phase for `.vue` and `.svelte` source
   * files where direct field access is not visible to Babel scope analysis:
   *   - Vue:    `content.value.fieldName` – the `.value` ref-accessor is hidden
   *   - Svelte: `$varName.fieldName`     – the `$` prefix creates a new identifier
   *
   * Structure: filePath → [{variableName, dictionaryKey}, …]
   */
  pendingFrameworkAnalysis: Map<
    string,
    { variableName: string; dictionaryKey: string }[]
  >;

  /**
   * Dictionaries read through a plain call (`getIntlayer`) inside a component
   * or hook. React Compiler memoizes such a call into a cache slot, so a rename
   * pass running after it can lose the binding.
   */
  dictionariesReadByPlainCallsInComponents: Set<string>;

  /**
   * Dictionaries extracted in memory by the compiler, analysed from compiled
   * code during `transform` rather than from disk in `buildStart`.
   */
  compilerDictionaryUsage: CompilerDictionaryUsage;

  /**
   * Dictionaries that compat calls left to the runtime registry
   * (`@intlayer/entry`) name. The optimized build keeps only these in the
   * registry.
   */
  dictionaryRegistryUsage: DictionaryRegistryUsage;
};

/**
 * Dictionaries read through the runtime dictionary registry by compat calls
 * the optimize pass does not rewrite (`$_('home.title')`,
 * `i18n.getFixedT(locale, 'home')`, `t('common:save')`).
 */
export type DictionaryRegistryUsage = {
  /**
   * Keys named by a call site. One that is not a dictionary sends the runtime
   * lookup through every dictionary, so the whole registry is kept.
   */
  dictionaryKeys: Set<string>;
  /**
   * Keys the runtime only falls back to, such as lingui's `messages`
   * catalog: kept when they exist, ignored when they do not.
   */
  fallbackDictionaryKeys: Set<string>;
  /** Source files with a dynamic id or namespace: the whole registry is kept. */
  filesWithDynamicReads: Set<string>;
};

/** Creates an empty {@link DictionaryRegistryUsage}. */
export const createDictionaryRegistryUsage = (): DictionaryRegistryUsage => ({
  dictionaryKeys: new Set(),
  fallbackDictionaryKeys: new Set(),
  filesWithDynamicReads: new Set(),
});

/**
 * Usage of dictionaries the Intlayer compiler extracts in memory.
 *
 * With `compiler.saveComponents: false` the `useIntlayer` call the compiler
 * injects never reaches the disk, so the `buildStart` scan cannot see it. Its
 * owner (the dictionary's `componentFilePath`) is analysed instead from the
 * compiled code during `transform`, and a dictionary JSON waits for every owner
 * before it is pruned or renamed.
 */
export type CompilerDictionaryUsage = {
  /** Dictionary key → absolute, POSIX-normalized paths of its owner sources. */
  ownersByDictionaryKey: Map<string, Set<string>>;

  /** Owner source → dictionary keys it owns (reverse of the map above). */
  ownedKeysBySource: Map<string, Set<string>>;

  /** Owner sources whose compiled code has been analysed. */
  analyzedOwners: Set<string>;

  /**
   * Keys whose prune / rename decision is final: a JSON of theirs has been
   * transformed, so a late analysis must not add a rename map any more.
   */
  sealedDictionaryKeys: Set<string>;

  /** Why a compiler dictionary keeps its field names, for the build summary. */
  renameVetoReasons: Map<string, CompilerRenameVetoReason>;
};

/** Why a compiler dictionary was not renamed. */
export type CompilerRenameVetoReason =
  /** Declared by several components: each would need the decision first. */
  | 'multiple-owners'
  /** Another source names the key; its accesses are decided at `buildStart`. */
  | 'named-elsewhere'
  /** Owned by a Vue / Svelte / Astro file, which is not analysed whole. */
  | 'sfc-owner'
  /** A JSON of the key was transformed before its owner was analysed. */
  | 'owner-not-analyzed'
  /** A call site reads the dictionary in a way the analyser cannot follow. */
  | 'untracked-usage'
  /**
   * Read through `getIntlayer` inside a component or hook: React Compiler
   * memoizes the call into a cache slot, hiding it from the rename pass.
   */
  | 'plain-call-in-component'
  /** Fetch mode, SFC indirection or unreadable content. */
  | 'not-renamable';

/** Creates an empty {@link CompilerDictionaryUsage}. */
export const createCompilerDictionaryUsage = (): CompilerDictionaryUsage => ({
  ownersByDictionaryKey: new Map(),
  ownedKeysBySource: new Map(),
  analyzedOwners: new Set(),
  sealedDictionaryKeys: new Set(),
  renameVetoReasons: new Map(),
});

/**
 * Whether every compiler owner of a dictionary has been analysed. Keys the
 * compiler does not own are always settled.
 */
export const areCompilerOwnersAnalyzed = (
  pruneContext: PruneContext,
  dictionaryKey: string
): boolean => {
  const { ownersByDictionaryKey, analyzedOwners } =
    pruneContext.compilerDictionaryUsage;
  const owners = ownersByDictionaryKey.get(dictionaryKey);

  if (!owners) return true;

  for (const owner of owners) {
    if (!analyzedOwners.has(owner)) return false;
  }

  return true;
};

/**
 * Freezes the prune / rename decision of a dictionary. A key whose owners were
 * not all analysed falls back to keeping every field under its original name.
 */
export const sealDictionaryUsage = (
  pruneContext: PruneContext,
  dictionaryKey: string
): void => {
  const { sealedDictionaryKeys } = pruneContext.compilerDictionaryUsage;

  if (sealedDictionaryKeys.has(dictionaryKey)) return;

  if (!areCompilerOwnersAnalyzed(pruneContext, dictionaryKey)) {
    pruneContext.compilerDictionaryUsage.renameVetoReasons.set(
      dictionaryKey,
      'owner-not-analyzed'
    );
    recordFieldUsage(pruneContext, dictionaryKey, 'all');
    pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
    pruneContext.dictionaryKeyToFieldRenameMap.delete(dictionaryKey);
  }

  sealedDictionaryKeys.add(dictionaryKey);
};

/**
 * Copies what an analysis recorded into a scratch context for the given keys
 * into the shared context. Other keys are left out, so an analysis of compiled
 * code cannot alter decisions already taken for hand-written dictionaries.
 */
export const mergeDictionaryAnalysis = (
  target: PruneContext,
  source: PruneContext,
  dictionaryKeys: ReadonlySet<string>
): void => {
  for (const dictionaryKey of dictionaryKeys) {
    const fieldUsage = source.dictionaryKeyToFieldUsageMap.get(dictionaryKey);
    if (fieldUsage) recordFieldUsage(target, dictionaryKey, fieldUsage);

    if (source.dictionariesWithEdgeCases.has(dictionaryKey)) {
      target.dictionariesWithEdgeCases.add(dictionaryKey);
    }

    if (source.dictionariesSkippingFieldRename.has(dictionaryKey)) {
      target.dictionariesSkippingFieldRename.add(dictionaryKey);
    }

    const untrackedPaths =
      source.dictionaryKeysWithUntrackedBindings.get(dictionaryKey);
    if (untrackedPaths) {
      const existingPaths =
        target.dictionaryKeysWithUntrackedBindings.get(dictionaryKey) ?? [];
      target.dictionaryKeysWithUntrackedBindings.set(dictionaryKey, [
        ...new Set([...existingPaths, ...untrackedPaths]),
      ]);
    }

    const opaqueFields =
      source.dictionaryKeysWithOpaqueFields.get(dictionaryKey);
    if (opaqueFields) {
      const targetOpaqueFields =
        target.dictionaryKeysWithOpaqueFields.get(dictionaryKey) ??
        new Map<string, OpaqueFieldOccurrence>();

      for (const [joinedFieldPath, occurrence] of opaqueFields) {
        const existingOccurrence = targetOpaqueFields.get(joinedFieldPath);
        targetOpaqueFields.set(joinedFieldPath, {
          fieldPath: [...occurrence.fieldPath],
          locations: [
            ...new Set([
              ...(existingOccurrence?.locations ?? []),
              ...occurrence.locations,
            ]),
          ],
        });
      }

      target.dictionaryKeysWithOpaqueFields.set(
        dictionaryKey,
        targetOpaqueFields
      );
    }
  }
};

export const createPruneContext = (): PruneContext => ({
  dictionaryKeyToFieldUsageMap: new Map(),
  dictionariesWithEdgeCases: new Set(),
  hasUnparsableSourceFiles: false,
  dictionaryKeysWithUntrackedBindings: new Map(),
  dictionaryKeyToFieldRenameMap: new Map(),
  dictionaryKeysWithOpaqueFields: new Map<
    string,
    Map<string, OpaqueFieldOccurrence>
  >(),
  dictionariesSkippingFieldRename: new Set(),
  pendingFrameworkAnalysis: new Map(),
  dictionariesReadByPlainCallsInComponents: new Set(),
  compilerDictionaryUsage: createCompilerDictionaryUsage(),
  dictionaryRegistryUsage: createDictionaryRegistryUsage(),
});

/**
 * Records `nest()` references in a prune context so nest targets stay
 * resolvable — and no larger than they need to be — after purge and minify.
 *
 * A nested node stores the ORIGINAL dot path of the field it reads
 * (`nest('common', 'period')` → `'period'`) and `getNesting` resolves it at
 * runtime against the compiled JSON. That drives three adjustments:
 *
 * - Nest targets never take part in field renaming, since the stored path
 *   would no longer match the renamed keys.
 * - A target already consumed by a call site keeps its analysed fields plus
 *   the nested ones, so neither consumer loses content.
 * - A target reached *only* through `nest()` is given a usage entry holding
 *   exactly the nested fields. Without one, the purge pass leaves the whole
 *   dictionary untouched; with one, it trims the dictionary down to what the
 *   nest references actually read. This matters most for `dynamic` / `fetch`
 *   dictionaries, whose full static snapshot would otherwise be pulled into
 *   the eager bundle just to satisfy a single nested field.
 *
 * Seeding is skipped when a source file failed to parse: that file could
 * reference the dictionary in a way the analysis never saw, which is the same
 * guard the purge pass applies to keys with no usage entry.
 *
 * @param pruneContext - Shared analysis state to update in place.
 * @param nestedDictionaryReferences - Nest-target key → referenced top-level
 *   fields, as returned by `getNestedDictionaryReferences`.
 */
export const preserveNestedDictionaryFields = (
  pruneContext: PruneContext,
  nestedDictionaryReferences: Map<string, NestedFieldReferences>
): void => {
  for (const [
    dictionaryKey,
    nestedFields,
  ] of nestedDictionaryReferences.entries()) {
    pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);

    const currentFieldUsage =
      pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);

    // A whole-dictionary reference (`nest('common')`) reads every field, so no
    // field set can describe it — leave the dictionary unpruned.
    if (nestedFields === 'all') {
      pruneContext.dictionaryKeyToFieldUsageMap.set(dictionaryKey, 'all');
      continue;
    }

    if (!currentFieldUsage) {
      if (pruneContext.hasUnparsableSourceFiles) continue;

      pruneContext.dictionaryKeyToFieldUsageMap.set(
        dictionaryKey,
        new Set(nestedFields)
      );
      continue;
    }

    // Already consumed by a call site that reads every field.
    if (currentFieldUsage === 'all') continue;

    for (const nestedField of nestedFields) {
      currentFieldUsage.add(nestedField);
    }
  }
};

/** Top-level field names per dictionary key, `null` for an unrecognised shape. */
export type DictionaryFieldNames = Map<string, ReadonlySet<string> | null>;

/**
 * Characters after which a field continues a shorter key: i18next's plural and
 * context suffixes (`clicks_one`), and the dotted keys of flat message files
 * (`"features.code"`), which the runtime reads before the nested path.
 */
const FIELD_CONTINUATION_PATTERN = /[_.]/g;

/** Separator of i18next's namespace-qualified keys (`common:actions.save`). */
const NAMESPACE_SEPARATOR = ':';

/**
 * Whether a translation key whose first segment is in `readFieldNames` may
 * read `fieldName`: the same name, or a continuation of it (`clicks` →
 * `clicks_one`, `features` → `features.code`).
 */
const isFieldReachable = (
  fieldName: string,
  readFieldNames: ReadonlySet<string>
): boolean =>
  readFieldNames.has(fieldName) ||
  [...fieldName.matchAll(FIELD_CONTINUATION_PATTERN)].some(({ index }) =>
    readFieldNames.has(fieldName.slice(0, index))
  );

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Names of the top-level fields of a dictionary `content`, whatever shape it
 * uses: a root translation node (fields inside each locale object) or a plain
 * field record. Escaped keys are returned as read (`$$price` → `$price`).
 * Returns `null` when the shape is not recognised.
 */
export const readTopLevelFieldNames = (content: unknown): string[] | null => {
  if (!isPlainRecord(content)) return null;

  const nodeType = getContentNodeType(content);

  if (nodeType === TRANSLATION) {
    const translations = getNodeContent(content, TRANSLATION);
    if (!isPlainRecord(translations)) return null;

    const fieldNames = new Set<string>();
    for (const localeContent of Object.values(translations)) {
      const localeFields = readTopLevelFieldNames(localeContent);
      if (!localeFields) return null;
      for (const fieldName of localeFields) fieldNames.add(fieldName);
    }
    return [...fieldNames];
  }

  // Runtime nodes such as Markdown render as one value. Their internal
  // properties are not user-defined fields.
  return nodeType ? [] : Object.keys(content).map(unescapeFieldKey);
};

/**
 * Reads the top-level field names of every dictionary. A qualified group
 * (collection / variant, `content` keyed by entry id) contributes the fields
 * of all its entries.
 *
 * @param dictionaries - Merged dictionaries, e.g. from `getDictionaries()`.
 */
export const getDictionaryFieldNames = (
  dictionaries: readonly { key: string; content?: unknown }[]
): DictionaryFieldNames => {
  const dictionaryFieldNames: DictionaryFieldNames = new Map();

  for (const dictionary of dictionaries) {
    const isQualifiedGroup =
      Array.isArray(
        (dictionary as { qualifierTypes?: unknown }).qualifierTypes
      ) && isPlainRecord(dictionary.content);

    const contents = isQualifiedGroup
      ? Object.values(dictionary.content as Record<string, unknown>)
      : [dictionary.content];

    const fieldNames = new Set<string>();
    let isRecognised = true;

    for (const content of contents) {
      const contentFieldNames = readTopLevelFieldNames(content);
      if (!contentFieldNames) {
        isRecognised = false;
        break;
      }
      for (const fieldName of contentFieldNames) fieldNames.add(fieldName);
    }

    dictionaryFieldNames.set(dictionary.key, isRecognised ? fieldNames : null);
  }

  return dictionaryFieldNames;
};

/**
 * Keys of the collections (dictionaries declaring `item`), whose read without
 * `item` returns an array of entries.
 *
 * @param dictionaries - Merged dictionaries, e.g. from `getDictionaries()`.
 */
export const getCollectionDictionaryKeys = (
  dictionaries: readonly { key: string }[]
): Set<string> =>
  new Set(
    dictionaries
      .filter((dictionary) => {
        const { qualifierTypes } = dictionary as { qualifierTypes?: unknown };

        return Array.isArray(qualifierTypes) && qualifierTypes.includes('item');
      })
      .map((dictionary) => dictionary.key)
  );

/** Names an array exposes (`map`, `length`…): never the field of an item. */
const ARRAY_MEMBER_NAMES: ReadonlySet<string> = new Set(
  Object.getOwnPropertyNames(Array.prototype)
);

/** Matches an index access (`items[0]`). */
const ARRAY_INDEX_PATTERN = /^\d+$/;

/**
 * Stops purging the collections read as a list. A read without `item`
 * returns an array, so the analysis records its members (`items.map`) rather
 * than the item fields its callbacks read, and a purge would drop those.
 *
 * @param pruneContext - Shared analysis state to update in place.
 * @param collectionDictionaryKeys - From {@link getCollectionDictionaryKeys}.
 */
export const preserveCollectionListReads = (
  pruneContext: PruneContext,
  collectionDictionaryKeys: ReadonlySet<string>
): void => {
  for (const dictionaryKey of collectionDictionaryKeys) {
    const fieldUsage =
      pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);
    if (!fieldUsage || fieldUsage === 'all') continue;

    const isReadAsList = [...fieldUsage].some(
      (fieldName) =>
        ARRAY_MEMBER_NAMES.has(fieldName) || ARRAY_INDEX_PATTERN.test(fieldName)
    );

    if (isReadAsList) {
      pruneContext.dictionaryKeyToFieldUsageMap.set(dictionaryKey, 'all');
    }
  }
};

/**
 * Keeps the fields a compat translation key may reach through another
 * namespace than the one it was called with.
 *
 * i18next resolves a key missing from its namespace in the runtime
 * `fallbackNS` (and an `ns:`-prefixed key in that namespace), which the build
 * cannot read. A recorded field absent from the dictionary it was recorded
 * against is therefore an orphan: it is added to the usage of every
 * dictionary declaring it, so purge keeps it wherever the runtime may look.
 * Those dictionaries also skip field renaming, since the runtime reads them
 * through string paths. A field also keeps its i18next plural and context
 * variants (`clicks` → `clicks_one`, `clicks_other`), and the flat dotted keys
 * it starts (`features` → `features.code`).
 *
 * @param pruneContext - Shared analysis state to update in place.
 * @param dictionaryFieldNames - Top-level field names of every dictionary,
 *   from {@link getDictionaryFieldNames}.
 */
export const preserveFallbackNamespaceFields = (
  pruneContext: PruneContext,
  dictionaryFieldNames: DictionaryFieldNames
): void => {
  const orphanFieldNames = new Set<string>();

  for (const [
    dictionaryKey,
    fieldUsage,
  ] of pruneContext.dictionaryKeyToFieldUsageMap) {
    if (fieldUsage === 'all') continue;

    const ownFieldNames = dictionaryFieldNames.get(dictionaryKey);

    // Unrecognised shape: the analysis cannot tell what the dictionary holds.
    if (ownFieldNames === null) continue;

    const reachableFieldNames = [...(ownFieldNames ?? [])].filter(
      (ownFieldName) => isFieldReachable(ownFieldName, fieldUsage)
    );
    for (const reachableFieldName of reachableFieldNames) {
      fieldUsage.add(reachableFieldName);
    }

    for (const fieldName of fieldUsage) {
      if (ownFieldNames?.has(fieldName)) continue;

      // `common:actions` reads `actions` from another namespace
      orphanFieldNames.add(
        fieldName.slice(fieldName.indexOf(NAMESPACE_SEPARATOR) + 1)
      );
    }
  }

  if (orphanFieldNames.size === 0) return;

  for (const [dictionaryKey, fieldNames] of dictionaryFieldNames) {
    if (!fieldNames) continue;

    const servedOrphanFieldNames = [...fieldNames].filter((fieldName) =>
      isFieldReachable(fieldName, orphanFieldNames)
    );
    if (servedOrphanFieldNames.length === 0) continue;

    pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);

    const fieldUsage =
      pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);

    // No usage entry: never pruned. `'all'`: nothing to add.
    if (!(fieldUsage instanceof Set)) continue;

    for (const fieldName of servedOrphanFieldNames) fieldUsage.add(fieldName);
  }
};

/**
 * Records the usage of a specific dictionary key's fields into `pruneContext`.
 * Merges with any previously recorded usage for the same key.
 */
export const recordFieldUsage = (
  pruneContext: PruneContext,
  dictionaryKey: string,
  fieldUsage: DictionaryFieldUsage
): void => {
  const existingUsage =
    pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);

  if (existingUsage === 'all') return; // already saturated

  if (fieldUsage === 'all') {
    pruneContext.dictionaryKeyToFieldUsageMap.set(dictionaryKey, 'all');
    return;
  }

  if (existingUsage instanceof Set) {
    // Merge in place — the set is owned by the map.
    for (const fieldName of fieldUsage) existingUsage.add(fieldName);
    return;
  }

  pruneContext.dictionaryKeyToFieldUsageMap.set(
    dictionaryKey,
    new Set(fieldUsage)
  );
};
