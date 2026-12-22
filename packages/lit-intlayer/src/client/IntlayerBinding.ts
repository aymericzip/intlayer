import {
  getDictionarySelectorCacheKey,
  loadingContentPlaceholder,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import {
  getFlagStore,
  isDictionaryDrivenByFlag,
  readDictionaryFlagVariant,
} from '@intlayer/core/flags';
import {
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  isServerEnvironment,
  readForRender,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import type {
  DictionarySelector,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { getIntlayerClient } from './installIntlayer';

/**
 * Proxy type returned by every `use*` hook in `lit-intlayer`.
 *
 * Wraps the translated content object with a reactive `.observe()` method so
 * Lit elements participate in the reactive update cycle via a
 * {@link IntlayerBinding} `ReactiveController`.
 *
 * ```ts
 * private content = useIntlayer('app').observe(this);
 * private content = useDictionary(_hash).observe(this);
 * private content = useDictionaryDynamic(_dyn, 'app').observe(this);
 * ```
 */
export type IntlayerLitProxy<T> = T & {
  observe: (host: ReactiveControllerHost) => IntlayerLitProxy<T>;
};

/**
 * `ReactiveController` that keeps a Lit element in sync with Intlayer locale
 * and variant changes and, optionally, async dictionary load events.
 *
 * Registered automatically by `.observe(this)` — you should never need to
 * instantiate it directly.
 *
 * @param host         - The Lit element to update.
 * @param onConnect    - Called inside `hostConnected` (after locale subscription
 *                       is set up). Useful for triggering an immediate update
 *                       when the dictionary is already cached.
 * @param onDisconnect - Called inside `hostDisconnected`. Useful for removing
 *                       the host from a dictionary's update-host registry.
 * @param onUpdate     - Called inside `hostUpdate`, before each render.
 */
export class IntlayerBinding implements ReactiveController {
  private host: ReactiveControllerHost;
  private unsubscribeLocale: (() => void) | null = null;
  private unsubscribeVariant: (() => void) | null = null;
  private readonly onConnect?: () => void;
  private readonly onDisconnect?: () => void;
  private readonly onUpdate?: () => void;

  constructor(
    host: ReactiveControllerHost,
    onConnect?: () => void,
    onDisconnect?: () => void,
    onUpdate?: () => void
  ) {
    this.host = host;
    this.onConnect = onConnect;
    this.onDisconnect = onDisconnect;
    this.onUpdate = onUpdate;
    this.host.addController(this);
  }

  hostConnected(): void {
    const client = getIntlayerClient();
    const requestUpdate = () => this.host.requestUpdate();

    // Content is read for both the locale and the ambient variant
    this.unsubscribeLocale = client.subscribe(requestUpdate);
    this.unsubscribeVariant = client.subscribeVariant(requestUpdate);
    this.onConnect?.();
  }

  hostDisconnected(): void {
    this.unsubscribeLocale?.();
    this.unsubscribeLocale = null;
    this.unsubscribeVariant?.();
    this.unsubscribeVariant = null;
    this.onDisconnect?.();
  }

  hostUpdate(): void {
    this.onUpdate?.();
  }
}

/** The client context a content proxy reads for. */
export type ContentReadContext = {
  contextLocale: LocalesValues;
  contextVariant: ProviderVariant | undefined;
  /** Variant chosen by the feature flag driving the dictionary. */
  flagVariant?: string;
  /** Live version of the key (`intlayer live`), when one is followed. */
  liveVersion?: number;
  /** The call-site locale or selector, a function argument already called. */
  callArgument?: LocalesValues | DictionarySelector;
};

/**
 * Reads the content of a context: `{ content }` when available right away,
 * else `undefined`, calling `onLoad` once the content lands.
 */
export type ContentReader = (
  context: ContentReadContext,
  onLoad: (content: unknown) => void
) => { content: unknown } | undefined;

/**
 * Wraps content read for the client's locale and variant (read again whenever
 * either changes) in an {@link IntlayerLitProxy}. Chain `.observe(this)` so
 * the host re-renders on locale changes and once loading content lands; while
 * the first content loads, every access renders `''`. Shared by `useDictionary`,
 * `useIntlayer` and `useDictionaryDynamic`.
 *
 * @param readContent - Reads the content for a context.
 * @param dictionaryKey - Key whose live content (`intlayer live`) the hosts
 * follow, read again on each change.
 * @param localeOrSelector - The call-site locale or selector. A function is
 * called again before each host update, and the content read again when its
 * result changes.
 */
export const createContentProxy = <Content>(
  readContent: ContentReader,
  dictionaryKey?: string,
  localeOrSelector?: MaybeGetter<LocalesValues | DictionarySelector>
): IntlayerLitProxy<Content> => {
  const client = getIntlayerClient();
  const hosts = new Set<ReactiveControllerHost>();

  let current: { content: unknown } | undefined;
  let readLocale: LocalesValues | undefined;
  let readVariant: ProviderVariant | undefined;
  let readLiveVersion = INITIAL_LIVE_VERSION;
  let liveVersion = INITIAL_LIVE_VERSION;
  let stopFollowingKey: (() => void) | undefined;
  let hasRead = false;
  let readFlagVariant: string | undefined;
  // Until a host has updated, flags are decided like the server render
  let isFlagFollowingStarted = false;
  let stopFollowingFlags: (() => void) | undefined;
  let callArgument = readMaybeGetter(localeOrSelector);
  let readArgumentIdentity: unknown;
  // Set before each host update: a function argument is called again then
  let isArgumentStale = false;

  /** Value-based identity of the call argument, to skip same-value reads. */
  const getArgumentIdentity = (): unknown =>
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' &&
    typeof callArgument === 'object' &&
    callArgument !== null
      ? `${callArgument.locale ?? ''}|${getDictionarySelectorCacheKey(callArgument)}`
      : callArgument;

  const getFlagVariant = (): string | undefined =>
    process.env.INTLAYER_FLAG_CONTENT === 'false' || dictionaryKey === undefined
      ? undefined
      : readDictionaryFlagVariant(
          dictionaryKey,
          isFlagFollowingStarted,
          client.locale as string
        );

  const getContent = (): { content: unknown } | undefined => {
    const flagVariant = getFlagVariant();

    if (isArgumentStale) {
      isArgumentStale = false;
      callArgument = readMaybeGetter(localeOrSelector);
    }

    const argumentIdentity = getArgumentIdentity();

    if (
      !hasRead ||
      readArgumentIdentity !== argumentIdentity ||
      readLocale !== client.locale ||
      readVariant !== client.variant ||
      readLiveVersion !== liveVersion ||
      readFlagVariant !== flagVariant
    ) {
      hasRead = true;
      readLocale = client.locale;
      readVariant = client.variant;
      readLiveVersion = liveVersion;
      readFlagVariant = flagVariant;
      readArgumentIdentity = argumentIdentity;

      // A pending read keeps the previous content on screen until it lands
      const settled = readForRender(
        () =>
          readContent(
            {
              contextLocale: client.locale,
              contextVariant: client.variant,
              flagVariant,
              liveVersion,
              callArgument,
            },
            (content) => {
              current = { content };
              for (const host of hosts) host.requestUpdate();
            }
          ),
        liveVersion
      );

      if (settled) current = settled;
    }

    return current;
  };

  // Follows the live content of the key while a host is connected, from
  // after the update that hydrates it. Dropped when live sync is off.
  const followKey = (): void => {
    if (
      process.env.INTLAYER_LIVE_SYNC === 'false' ||
      dictionaryKey === undefined ||
      stopFollowingKey ||
      isServerEnvironment()
    ) {
      return;
    }

    const updateVersion = () => {
      const version = getLiveDictionaryVersion(dictionaryKey);

      if (version === liveVersion) return;

      liveVersion = version;
      for (const host of hosts) host.requestUpdate();
    };

    stopFollowingKey = subscribeLiveDictionary(dictionaryKey, updateVersion);
    queueMicrotask(updateVersion);
  };

  const unfollowKey = (): void => {
    if (hosts.size > 0) return;

    stopFollowingKey?.();
    stopFollowingKey = undefined;
  };

  // Follows the flag driving the dictionary while a host is connected, from
  // after the update that hydrates it. Dropped without content flags.
  const followFlags = (): void => {
    if (
      process.env.INTLAYER_FLAG_CONTENT === 'false' ||
      dictionaryKey === undefined ||
      stopFollowingFlags ||
      isServerEnvironment() ||
      !isDictionaryDrivenByFlag(dictionaryKey)
    ) {
      return;
    }

    const requestUpdates = () => {
      for (const host of hosts) host.requestUpdate();
    };

    stopFollowingFlags = getFlagStore().subscribe(requestUpdates);
    queueMicrotask(() => {
      isFlagFollowingStarted = true;
      requestUpdates();
    });
  };

  const unfollowFlags = (): void => {
    if (hosts.size > 0) return;

    stopFollowingFlags?.();
    stopFollowingFlags = undefined;
  };

  getContent();

  const proxy: IntlayerLitProxy<Content> = new Proxy({} as any, {
    get(_target, property) {
      if (property === 'observe') {
        return (host: ReactiveControllerHost) => {
          hosts.add(host);
          new IntlayerBinding(
            host,
            // Content that landed before the host connected
            () => {
              hosts.add(host);
              followKey();
              followFlags();
              if (current) host.requestUpdate();
            },
            () => {
              hosts.delete(host);
              unfollowKey();
              unfollowFlags();
            },
            // The function argument may read host state that just changed
            typeof localeOrSelector === 'function'
              ? () => {
                  isArgumentStale = true;
                }
              : undefined
          );

          return proxy;
        };
      }

      if (property === 'then') return undefined;

      // Lit detects directives / template results via `_$`-prefixed keys
      const isLitMarker =
        typeof property === 'string' && property.startsWith('_$');

      const loaded = getContent();

      if (!loaded) {
        return isLitMarker ? undefined : loadingContentPlaceholder[property];
      }

      const content = loaded.content as any;

      // Content that is itself a Lit value (a root `.content.md` compiles to
      // a Markdown node) renders as that value, not as its text
      if (isLitMarker) {
        return typeof content === 'object' && content !== null
          ? content[property]
          : undefined;
      }

      if (property === Symbol.toPrimitive) {
        return () => content?.[Symbol.toPrimitive]?.() ?? '';
      }
      if (property === 'toString') {
        return () => String(content?.toString?.() ?? '');
      }

      return content?.[property];
    },
  });

  return proxy;
};
