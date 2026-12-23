import {
  createDynamicContentStore,
  type DynamicLoaderMap,
  type DynamicReader,
  getDictionaryLocaleLoader,
  getDictionarySelectorCacheKey,
  isQualifiedDynamicLoaderMap,
  loadingContentPlaceholder,
  type QualifiedDynamicLoaderMap,
  readMaybeGetter,
  resolveDictionaryRead,
} from '@intlayer/core/dictionaryManipulator';
import { getLiveDictionaryVersion } from '@intlayer/core/live';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { readFlagVariant } from './dictionaryFlagVariant';
import { getIntlayerClient } from './installIntlayer';
import { registerLocaleContentLoad } from './localeContentLoads';
import {
  attachOnChange,
  subscribeContentChanges,
  type WithOnChange,
  withUnsubscribe,
} from './useDictionary';

/** Content cache shared by every dynamic read of the page. */
const dynamicContentStore = createDynamicContentStore<unknown>(
  (dictionary, argument) => getDictionary(dictionary, argument)
);

let isClientNotifyQueued = false;

/**
 * Notifies the client once for all the reads that land in the same tick: a
 * dictionary read from many call sites would otherwise re-render the page
 * once per call.
 */
const queueClientNotify = (): void => {
  if (isClientNotifyQueued) return;
  isClientNotifyQueued = true;

  queueMicrotask(() => {
    isClientNotifyQueued = false;
    getIntlayerClient().notify();
  });
};

/**
 * The loading placeholder with a working `.onChange()`: a subscription made
 * before the chunk lands receives the content once it does, instead of being
 * dropped by the placeholder's catch-all `get`.
 */
const createLoadingContent = <Content>(
  readForLocale: (
    locale: LocalesValues,
    callback: (content: unknown) => void
  ) => void,
  dictionaryKey: string
): WithOnChange<Content> => {
  const loadingContent: WithOnChange<Content> = new Proxy(
    loadingContentPlaceholder,
    {
      get: (target, property, receiver) =>
        property === 'onChange'
          ? (callback: (content: unknown) => void) =>
              withUnsubscribe(
                loadingContent,
                subscribeContentChanges(readForLocale, callback, dictionaryKey)
              )
          : Reflect.get(target, property, receiver),
    }
  );

  return loadingContent;
};

/**
 * Dynamically load and transform a dictionary (plain or qualified).
 *
 * The locale, selector, chunk selection and transform are resolved by the
 * shared dynamic content store, so only the chunk(s) the read targets are
 * loaded. The first call returns a placeholder and starts
 * a background load; the client then notifies subscribers so the render runs
 * again with real content.
 *
 * @param dictionaryLoaders - Locale-keyed loader map, or a qualified loader map.
 * @param key               - Dictionary key (used for cache namespacing).
 * @param localeOrSelector  - Optional locale or selector.
 */
export const useDictionaryDynamic = <
  const T extends Dictionary,
  const K extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<K> = DeclaredLocales,
>(
  dictionaryLoaders:
    | StrictModeLocaleMap<() => Promise<T>>
    | QualifiedDynamicLoaderMap,
  key: K,
  localeOrSelector?: MaybeGetter<A>
): WithOnChange<DeepTransformContent<T['content']>> => {
  const client = getIntlayerClient();
  const readContent = dynamicContentStore.createReader(
    dictionaryLoaders as DynamicLoaderMap,
    String(key)
  );

  // Resolved per locale, so a locale pinned at the call site stays pinned
  // while an unpinned one follows `setLocale`.
  const getContext = (contextLocale: LocalesValues) => ({
    // A function argument is called again on each read
    localeOrSelector: readMaybeGetter(localeOrSelector),
    contextLocale,
    contextVariant: client.variant,
    flagVariant: readFlagVariant(String(key), contextLocale),
    // A change in the CMS reads the content again
    liveVersion:
      process.env.INTLAYER_LIVE_SYNC !== 'false'
        ? getLiveDictionaryVersion(String(key))
        : undefined,
  });

  // A reader only delivers its latest read, so each subscription gets its
  // own: sharing `readContent` would drop the initial load's `notify()` and
  // the other subscriptions' pending loads.
  const subscriptionReaders = new WeakMap<
    (content: unknown) => void,
    DynamicReader<unknown>
  >();

  const readForLocale = (
    locale: LocalesValues,
    callback: (content: unknown) => void
  ): void => {
    let readSubscribedContent = subscriptionReaders.get(callback);

    if (!readSubscribedContent) {
      readSubscribedContent = dynamicContentStore.createReader(
        dictionaryLoaders as DynamicLoaderMap,
        String(key)
      );
      subscriptionReaders.set(callback, readSubscribedContent);
    }

    const nextSettled = readSubscribedContent(getContext(locale), callback);

    if (nextSettled) callback(nextSettled.content);
  };

  // The build loads the plain dictionaries on a locale switch; the entries of
  // a collection or a variant are known once read.
  if (
    !getDictionaryLocaleLoader() ||
    (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' &&
      isQualifiedDynamicLoaderMap(dictionaryLoaders))
  ) {
    const getRead = (contextLocale: LocalesValues) => ({
      loaderMap: dictionaryLoaders as DynamicLoaderMap,
      key: String(key),
      liveVersion: getContext(contextLocale).liveVersion,
      ...resolveDictionaryRead({
        ...getContext(contextLocale),
        dictionaryKey: String(key),
      }),
    });
    const { selector } = getRead(client.locale);

    registerLocaleContentLoad(
      `${String(key)}|${getDictionarySelectorCacheKey(selector)}`,
      (locale) => {
        const read = getRead(locale);

        return dynamicContentStore.peek(read)
          ? undefined
          : dynamicContentStore.load(read);
      }
    );
  }

  const settled = readContent(getContext(client.locale), queueClientNotify);

  if (!settled) {
    return createLoadingContent<DeepTransformContent<T['content']>>(
      readForLocale,
      String(key)
    );
  }

  return attachOnChange(
    settled.content,
    readForLocale,
    String(key)
  ) as WithOnChange<DeepTransformContent<T['content']>>;
};
