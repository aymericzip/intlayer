import { internationalization } from '@intlayer/config/built';
import type {
  Dictionary,
  DictionarySelector,
  QualifiedDictionaryGroup,
  ResolveQualifiedDictionaryContent,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { getLocalizedMetadata } from '../dictionaryManipulator/getLocalizedMetadata';
import {
  getDictionarySelectorCacheKey,
  parseDictionarySelector,
  resolveQualifiedDictionary,
} from '../dictionaryManipulator/qualifiedDictionary';
import { resolveLiveDictionary } from '../live/resolveLiveDictionary';
import {
  getDictionaryTransformCacheKey,
  readTransformCache,
  writeTransformCache,
} from './dictionaryTransformCache';
import type {
  DeepTransformContent,
  IInterpreterPluginState,
  NodeProps,
  Plugins,
} from './getContent';
import { getBasePlugins, getContent } from './getContent/getContent';
import { resolveInterpreterLocale } from './resolveInterpreterLocale';

/**
 * Dictionaries whose transform is running. Content is transformed eagerly, so a
 * dictionary reached again through a `nest()` cycle is transformed lazily
 * instead: its nodes then resolve on read, and the cycle unwinds.
 */
const transformsInProgress = new WeakSet<object>();

/**
 * Transforms a dictionary in a single pass, applying each plugin as needed.
 *
 * @param dictionary The dictionary (or qualified dictionary group) to transform.
 * @param localeOrSelector The locale, or a selector object (`{ item }`,
 *                         `{ variant }`, optionally with `locale`).
 * @param plugins An array of NodeTransformer that define how to transform recognized nodes.
 *                If omitted, we’ll use a default set of plugins.
 */
export const getDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): DeepTransformContent<
  ResolveQualifiedDictionaryContent<T, A>,
  IInterpreterPluginState,
  ExtractSelectorLocale<A>
> => {
  // The selector checks stay inline so bundlers can drop the whole
  // qualified-dictionary module when no dictionary declares a qualifier.
  const { locale: requestedLocale, selector } =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? parseDictionarySelector(localeOrSelector)
      : {
          locale: localeOrSelector as LocalesValues | undefined,
          selector: undefined,
        };
  const locale = resolveInterpreterLocale(requestedLocale);

  // Content changed in the CMS since the build, served by `intlayer live`.
  // Inline flag check, so bundlers drop live sync when it is off.
  const source = (
    process.env.INTLAYER_LIVE_SYNC !== 'false'
      ? resolveLiveDictionary(dictionary, locale)
      : dictionary
  ) as T;

  // Entries are scoped by plugin array inside the cache, so the key only
  // carries the locale and the selector.
  const cacheKey = getDictionaryTransformCacheKey(
    locale,
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? getDictionarySelectorCacheKey(selector)
      : ''
  );

  const cached = readTransformCache<any>(source, cacheKey, plugins);
  if (cached.hit) return cached.content;

  const appliedPlugins = plugins ?? getBasePlugins(locale);

  const resolved =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? resolveQualifiedDictionary(source, selector)
      : (source as Dictionary);

  const transformDictionary = (resolvedDictionary: Dictionary) => {
    // Metadata is plain data: read for the locale, never interpreted. Inline
    // flag check, so bundlers drop it when no dictionary declares metadata.
    if (
      process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' &&
      selector?.metadataOnly
    ) {
      return getLocalizedMetadata(
        resolvedDictionary.metadata,
        locale,
        internationalization.defaultLocale
      );
    }

    const props: NodeProps = {
      dictionaryKey: resolvedDictionary.key,
      dictionaryPath: resolvedDictionary.filePath,
      keyPath: [],
      plugins: appliedPlugins,
      // Attached by the build optimization so `nest()` resolves without the
      // global registry. Undefined in unoptimized builds, where the
      // registry-based resolver is used instead.
      nestedDictionaries: resolvedDictionary.nestedDictionaries,
      eager: !transformsInProgress.has(resolvedDictionary),
    };

    transformsInProgress.add(resolvedDictionary);

    try {
      return getContent(resolvedDictionary.content, props, appliedPlugins);
    } finally {
      if (props.eager) transformsInProgress.delete(resolvedDictionary);
    }
  };

  if (resolved === null)
    return writeTransformCache(source, cacheKey, null, plugins)!;

  if (Array.isArray(resolved)) {
    return writeTransformCache(
      source,
      cacheKey,
      resolved.map(transformDictionary),
      plugins
    ) as any;
  }

  return writeTransformCache(
    source,
    cacheKey,
    transformDictionary(resolved),
    plugins
  ) as any;
};
