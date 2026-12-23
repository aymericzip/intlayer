import { getClientDictionaryChunkUrls } from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  getCurrentInstance,
  type MaybeRefOrGetter,
  toValue,
  useSSRContext,
} from 'vue';
import {
  injectIntlayerProvider,
  type MaybeRefOrGetterArgument,
  useDictionary as useClientDictionary,
} from '../client/useDictionary';

/** The part of Nuxt's SSR context read here. */
type NuxtSsrContext = {
  /** Head manager (unhead). */
  head?: {
    push?: (input: {
      link: { rel: string; href: string; tagPosition: 'bodyClose' }[];
    }) => unknown;
  };
  /** Public paths, prefixing the file names of a relative-base client. */
  runtimeConfig?: { app?: { baseURL?: string; cdnURL?: string } };
};

/**
 * Adds `<link rel="modulepreload">` for the browser chunks of `dictionaryKey`
 * to the head of the current server render, once per render. Uses the head
 * manager the framework puts on the SSR context (Nuxt); a no-op without one.
 */
const announceDictionaryChunks = (
  dictionaryKey: string,
  localeOrSelector: unknown
): void => {
  if (!getCurrentInstance()) return;

  const ssrContext = useSSRContext<NuxtSsrContext>();
  const push = ssrContext?.head?.push;
  if (!ssrContext || typeof push !== 'function') return;

  const { app } = ssrContext.runtimeConfig ?? {};
  const intlayer = injectIntlayerProvider();
  const urls = getClientDictionaryChunkUrls({
    dictionaryKey,
    localeOrSelector,
    contextLocale: intlayer?.locale.value,
    contextVariant: toValue(intlayer?.variant),
    publicRoot: app?.cdnURL || app?.baseURL,
    render: ssrContext,
  });
  if (urls.length === 0) return;

  const links = urls.map((href) => ({
    rel: 'modulepreload',
    href,
    // At the end of the body: requested after the framework's own
    // modulepreloads, which on HTTP/1.1 (six connections) it would
    // otherwise push back by a round trip
    tagPosition: 'bodyClose' as const,
  }));

  push.call(ssrContext.head, { link: links });
};

/**
 * Server-rendering counterpart of `useDictionaryDynamic`, emitted by the
 * optimizer in the server bundle so dynamic-mode dictionaries render
 * synchronously from static JSON.
 *
 * It also announces the browser chunks of the dictionary in the rendered
 * locale (`<link rel="modulepreload">`), so the browser downloads them
 * alongside the page's JavaScript instead of once hydration asks for them.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: MaybeRefOrGetter<T>,
  localeOrSelector?: MaybeRefOrGetterArgument<A>
) => {
  announceDictionaryChunks(
    toValue(dictionary).key,
    toValue<A | null | undefined>(localeOrSelector)
  );

  return useClientDictionary(dictionary, localeOrSelector);
};
