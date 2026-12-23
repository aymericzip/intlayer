import {
  escapeFieldKey,
  getNodeContent,
  isNodeOfType,
  TRANSLATION,
} from '@intlayer/types/nodeType';
import { getLibraryRootDictionaryKey } from './callerMatching';

/** A dictionary and the path of a field inside its content. */
export type DictionaryTarget = {
  dictionaryKey: string;
  fieldPath: string[];
};

/** A usage-derived target, with the library that produced it. */
export type UsageTarget = DictionaryTarget & {
  /** Caller library, e.g. `'lingui'` — selects its whole-file catalog. */
  library?: string;
  /**
   * `true` when `dictionaryKey` is the first segment of the message id (root
   * scope, `path-first-segment` callers) rather than a declared namespace.
   */
  isNamespaceFromMessageId?: boolean;
};

/** A target matched against the built dictionaries. */
export type ResolvedDictionaryTarget<TDictionary> = DictionaryTarget & {
  /** Every built dictionary (one per source file / locale) under the key. */
  dictionaries: TDictionary[];
  /**
   * `true` when `fieldPath` exists in the content. `fieldPath` then holds the
   * actual property names, flat dotted keys joined (`['profile.title']`).
   */
  isFieldResolved: boolean;
  /**
   * `true` when the field was found in another dictionary than the one the
   * usage names — read at runtime through i18next's `fallbackNS`.
   */
  isFallbackNamespace?: boolean;
};

/** Lists the key of every built dictionary. */
export type DictionaryKeyLister = () => string[] | Promise<string[]>;

/**
 * Libraries whose runtime resolves a key missing from its namespace through
 * the instance's `fallbackNS` (i18next, react-i18next and next-i18next, which
 * shares react-i18next's callers).
 */
const FALLBACK_NAMESPACE_LIBRARIES = new Set(['i18next', 'react-i18next']);

/**
 * Dictionary produced by a JSON source holding a whole namespace-less catalog
 * (`./locales/{{locale}}.json`), which i18next's default namespace resolves to.
 */
const WHOLE_FILE_DICTIONARY_KEY = 'index';

/**
 * Minimal shape read from a built dictionary.
 */
type DictionaryWithContent = { content?: unknown };

/**
 * Dictionaries loaded by key; `null`/`undefined`/empty when none is built.
 */
export type DictionaryLoader<TDictionary> = (
  dictionaryKey: string
) =>
  | TDictionary[]
  | null
  | undefined
  | Promise<TDictionary[] | null | undefined>;

/** Unwrap an intlayer translation node down to one locale's value. */
const unwrapTranslationNode = (node: unknown): unknown => {
  if (!isNodeOfType(node, TRANSLATION)) return node;

  const translations = getNodeContent(node, TRANSLATION);

  if (!translations || typeof translations !== 'object') return node;

  return Object.values(translations)[0];
};

/**
 * Walk `segments` through `content`, letting one property consume several
 * segments when its name is their dotted join — catalogs mix nested objects
 * and flat dotted keys (`{ settings: { 'profile.title': … } }`).
 *
 * @returns The property names actually traversed, as read (`$price` for the
 *   key `$$price`), or `null` when absent.
 */
export const findContentPath = (
  content: unknown,
  segments: string[]
): string[] | null => {
  if (segments.length === 0) return [];

  const node = unwrapTranslationNode(content);

  if (!node || typeof node !== 'object') return null;

  const record = node as Record<string, unknown>;

  for (let length = 1; length <= segments.length; length++) {
    const propertyName = segments.slice(0, length).join('.');
    const contentKey = escapeFieldKey(propertyName);

    if (!Object.hasOwn(record, contentKey)) continue;

    const rest = findContentPath(record[contentKey], segments.slice(length));

    if (rest) return [propertyName, ...rest];
  }

  return null;
};

/**
 * Every dictionary/path pair a usage may read, most specific first.
 *
 * The analyzer guesses the dictionary from the source alone: a root-scope id
 * (`t('shared.footer.github')`) names its first segment. The runtime adapters
 * fall back to the whole-file catalog (`index`, lingui's `messages`) when that
 * segment is no dictionary, with or without the segment kept in the path.
 */
export const getUsageTargetCandidates = ({
  dictionaryKey,
  fieldPath,
  library,
}: UsageTarget): DictionaryTarget[] => {
  const libraryRootKey = library
    ? getLibraryRootDictionaryKey(library)
    : undefined;
  const rootKeys = [WHOLE_FILE_DICTIONARY_KEY, libraryRootKey].filter(
    (rootKey): rootKey is string => Boolean(rootKey)
  );

  const candidates: DictionaryTarget[] = [{ dictionaryKey, fieldPath }];

  if (rootKeys.includes(dictionaryKey)) {
    // A single-segment id parked in the root catalog may be its own
    // dictionary (`mockBanner` split out of `messages`).
    const [firstSegment, ...rest] = fieldPath.flatMap((segment) =>
      segment.split('.')
    );

    if (firstSegment) {
      candidates.push({ dictionaryKey: firstSegment, fieldPath: rest });
    }
  } else {
    for (const rootKey of rootKeys) {
      candidates.push(
        { dictionaryKey: rootKey, fieldPath: [dictionaryKey, ...fieldPath] },
        { dictionaryKey: rootKey, fieldPath }
      );
    }
  }

  return candidates;
};

/** Whether `library` resolves missing keys through i18next's `fallbackNS`. */
export const isFallbackNamespaceLibrary = (library?: string): boolean =>
  library !== undefined && FALLBACK_NAMESPACE_LIBRARIES.has(library);

/**
 * Cheap text pre-filter: whether a source file may read keys through
 * `fallbackNS` — every i18next-family import source names `i18next`.
 */
export const mayReadFallbackNamespaces = (text: string): boolean =>
  text.includes('i18next');

/**
 * The key path i18next looks up in its fallback namespaces for a usage: the
 * whole message id, without the namespace it names. `null` when the usage's
 * library has no `fallbackNS`, or the usage reads no field.
 */
export const getFallbackNamespacePath = ({
  dictionaryKey,
  fieldPath,
  library,
  isNamespaceFromMessageId,
}: UsageTarget): string[] | null => {
  if (!isFallbackNamespaceLibrary(library)) return null;

  const keyPath = isNamespaceFromMessageId
    ? [dictionaryKey, ...fieldPath]
    : fieldPath;

  return keyPath.length > 0 ? keyPath : null;
};

/** The actual content path of `fieldPath` in the first dictionary holding it. */
const findFieldInDictionaries = (
  dictionaries: DictionaryWithContent[],
  fieldPath: string[]
): string[] | null => {
  for (const dictionary of dictionaries) {
    const contentPath = findContentPath(dictionary.content, fieldPath);

    if (contentPath) return contentPath;
  }

  return null;
};

/**
 * Match a usage against the built dictionaries: the first candidate whose
 * field exists wins. Otherwise, for i18next-family usages and when
 * `listDictionaryKeys` is given, every other dictionary holding the key —
 * what the runtime reaches through `fallbackNS`, which the editor cannot
 * read. Otherwise the first candidate whose dictionary exists (the field is
 * then missing, but the dictionary is still a useful target).
 *
 * @param target - Dictionary key + field path guessed from the source.
 * @param loadDictionaries - Built dictionaries by key.
 * @param listDictionaryKeys - Every built dictionary key; enables the
 * fallback-namespace search.
 * @returns The matches, own namespace first; empty when nothing is built.
 */
export const resolveDictionaryTargets = async <
  TDictionary extends DictionaryWithContent,
>(
  target: UsageTarget,
  loadDictionaries: DictionaryLoader<TDictionary>,
  listDictionaryKeys?: DictionaryKeyLister
): Promise<ResolvedDictionaryTarget<TDictionary>[]> => {
  const candidates = getUsageTargetCandidates(target);
  let dictionaryOnlyMatch: ResolvedDictionaryTarget<TDictionary> | null = null;

  for (const candidate of candidates) {
    const dictionaries =
      (await loadDictionaries(candidate.dictionaryKey)) ?? [];

    if (dictionaries.length === 0) continue;

    const contentPath = findFieldInDictionaries(
      dictionaries,
      candidate.fieldPath
    );

    if (contentPath) {
      return [
        {
          dictionaryKey: candidate.dictionaryKey,
          fieldPath: contentPath,
          dictionaries,
          isFieldResolved: true,
        },
      ];
    }

    dictionaryOnlyMatch ??= {
      ...candidate,
      dictionaries,
      isFieldResolved: false,
    };
  }

  const fallbackPath = listDictionaryKeys
    ? getFallbackNamespacePath(target)
    : null;

  if (fallbackPath && listDictionaryKeys) {
    const searchedKeys = new Set(
      candidates.map((candidate) => candidate.dictionaryKey)
    );
    const fallbackMatches: ResolvedDictionaryTarget<TDictionary>[] = [];

    for (const dictionaryKey of await listDictionaryKeys()) {
      if (searchedKeys.has(dictionaryKey)) continue;

      searchedKeys.add(dictionaryKey);

      const dictionaries = (await loadDictionaries(dictionaryKey)) ?? [];
      const contentPath = findFieldInDictionaries(dictionaries, fallbackPath);

      if (contentPath) {
        fallbackMatches.push({
          dictionaryKey,
          fieldPath: contentPath,
          dictionaries,
          isFieldResolved: true,
          isFallbackNamespace: true,
        });
      }
    }

    if (fallbackMatches.length > 0) return fallbackMatches;
  }

  return dictionaryOnlyMatch ? [dictionaryOnlyMatch] : [];
};

/**
 * The best match of {@link resolveDictionaryTargets}: the own-namespace
 * field, else the first fallback-namespace one, else the existing dictionary.
 */
export const resolveDictionaryTarget = async <
  TDictionary extends DictionaryWithContent,
>(
  target: UsageTarget,
  loadDictionaries: DictionaryLoader<TDictionary>,
  listDictionaryKeys?: DictionaryKeyLister
): Promise<ResolvedDictionaryTarget<TDictionary> | null> =>
  (
    await resolveDictionaryTargets(target, loadDictionaries, listDictionaryKeys)
  )[0] ?? null;

/**
 * The usages that read `dictionaryKey` only through i18next's `fallbackNS`:
 * their key is missing from the namespace they name, but declared in
 * `dictionaryKey`. Each comes back re-targeted at `dictionaryKey`, its field
 * path as declared there — for references and unused-content tracking.
 *
 * @param usages - Usages of one source file.
 * @param dictionaryKey - The dictionary the usages may fall back to.
 * @param loadDictionaries - Built dictionaries by key.
 */
export const getFallbackNamespaceUsages = async <
  TUsage extends UsageTarget,
  TDictionary extends DictionaryWithContent,
>(
  usages: TUsage[],
  dictionaryKey: string,
  loadDictionaries: DictionaryLoader<TDictionary>
): Promise<TUsage[]> => {
  const targetDictionaries = (await loadDictionaries(dictionaryKey)) ?? [];

  if (targetDictionaries.length === 0) return [];

  const fallbackUsages: TUsage[] = [];

  for (const usage of usages) {
    const fallbackPath = getFallbackNamespacePath(usage);

    if (!fallbackPath) continue;

    const contentPath = findFieldInDictionaries(
      targetDictionaries,
      fallbackPath
    );

    if (!contentPath) continue;

    // Found in its own namespace: the runtime never reaches the fallback.
    const ownTarget = await resolveDictionaryTarget(usage, loadDictionaries);

    if (ownTarget?.isFieldResolved) continue;

    fallbackUsages.push({ ...usage, dictionaryKey, fieldPath: contentPath });
  }

  return fallbackUsages;
};
