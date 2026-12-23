import type { DictionarySelector } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { Plugins } from './getContent';

/**
 * Content returned by `getIntlayer`: read synchronously, or awaited.
 *
 * Objects carry a `then` so `await` resolves them to the plain content (and
 * TypeScript sees the `await` as meaningful). Primitives cannot carry one and
 * stay as they are.
 */
export type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;

/**
 * Builds the plugin set used to transform a dictionary for a locale. Framework
 * bindings pass their own `getPlugins`, so an awaited read resolving another
 * locale than the synchronous one is transformed for that locale.
 */
export type PluginsForLocale = (
  locale: LocalesValues | undefined
) => Plugins[] | undefined;

/**
 * Wrappers already built, per content object. The transform cache hands back
 * the same content for the same read, so reusing its wrapper keeps
 * `getIntlayer` referentially stable (memoization dependencies, `===`).
 *
 * A read with an explicit locale resolves to its own content once awaited,
 * while a read without one resolves the locale again: the two cannot share a
 * wrapper, even for the same content.
 */
const settledContentWrappers = new WeakMap<object, object>();
const deferredContentWrappers = new WeakMap<object, object>();

/**
 * Locale requested by a `getIntlayer` / `getDictionary` argument: the argument
 * itself, or the `locale` of a selector object.
 */
export const getRequestedLocale = (
  localeOrSelector: LocalesValues | DictionarySelector | undefined
): LocalesValues | undefined =>
  (typeof localeOrSelector === 'object' && localeOrSelector !== null
    ? localeOrSelector.locale
    : localeOrSelector) as LocalesValues | undefined;

/**
 * Returns the same argument targeting `locale`: the locale itself, or the
 * selector object with its `locale` set.
 */
export const withRequestedLocale = <
  const Argument extends LocalesValues | DictionarySelector | undefined,
>(
  localeOrSelector: Argument,
  locale: LocalesValues
): Argument =>
  (typeof localeOrSelector === 'object' && localeOrSelector !== null
    ? { ...(localeOrSelector as DictionarySelector), locale }
    : locale) as Argument;

/**
 * Makes synchronously read content awaitable, without copying it.
 *
 * The content is wrapped in a proxy forwarding every read to it, except
 * `then`: awaiting the proxy calls `loadAwaitedContent` and resolves to plain,
 * unwrapped content, so promise resolution never loops on it.
 *
 * Left unwrapped: primitives and `null`, which cannot be proxied, and content
 * declaring its own `then` field, which would otherwise be shadowed.
 *
 * @param content - Content read synchronously.
 * @param loadAwaitedContent - Loads the content an `await` resolves to.
 *                             Omitted when the read is already final (explicit
 *                             locale): awaiting resolves to `content` itself.
 */
export const toAwaitableContent = <Content>(
  content: Content,
  loadAwaitedContent?: () => Promise<Content>
): AwaitableContent<Content> => {
  if (
    content === null ||
    (typeof content !== 'object' && typeof content !== 'function') ||
    'then' in content
  ) {
    return content as AwaitableContent<Content>;
  }

  const wrappers = loadAwaitedContent
    ? deferredContentWrappers
    : settledContentWrappers;

  const cachedWrapper = wrappers.get(content);
  if (cachedWrapper) return cachedWrapper as AwaitableContent<Content>;

  const loadContent = loadAwaitedContent ?? (() => Promise.resolve(content));

  const then: PromiseLike<Content>['then'] = (onFulfilled, onRejected) =>
    loadContent().then(onFulfilled, onRejected);

  const wrapper = new Proxy(content, {
    // The target is the receiver so getters keep running against the content.
    get: (target, property) =>
      property === 'then' ? then : Reflect.get(target, property, target),
  });

  wrappers.set(content, wrapper);

  return wrapper as AwaitableContent<Content>;
};
