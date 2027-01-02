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
 * `getIntlayer` referentially stable (memoization dependencies, `===`, React
 * `use()`).
 *
 * Only reads resolving to their own content are kept: React records the
 * resolved value on the wrapper, and the value of a deferred read belongs to
 * one request.
 */
const settledContentWrappers = new WeakMap<object, object>();

/** Fields React `use()` records on the thenable it reads. */
const THENABLE_STATE_FIELDS = ['status', 'value', 'reason'] as const;

/**
 * Reports content `use()` cannot read: one of its fields hides the state React
 * records, which would suspend the component forever.
 */
const throwUnusableContent = (): never => {
  throw new Error(
    'use(getIntlayer()) cannot read a dictionary declaring a `status`, `value` or `reason` field. Use `useIntlayer` instead.'
  );
};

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
 * Fields added to the proxy are kept beside the content: React `use()` writes
 * its tracking state on the thenable, and the content is shared by every read.
 *
 * Left unwrapped: primitives and `null`, which cannot be proxied, and content
 * declaring its own `then` field, which would otherwise be shadowed.
 *
 * @param content - Content read synchronously.
 * @param loadAwaitedContent - Loads the content an `await` resolves to.
 *                             Omitted when the read is already final (known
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

  if (!loadAwaitedContent) {
    const cachedWrapper = settledContentWrappers.get(content);
    if (cachedWrapper) return cachedWrapper as AwaitableContent<Content>;
  }

  const loadContent = loadAwaitedContent ?? (() => Promise.resolve(content));

  const addedFields = new Map<PropertyKey, unknown>();

  const then: PromiseLike<Content>['then'] = (onFulfilled, onRejected) => {
    // `use()` takes a string `status` for its own state and only subscribes
    // with one no-op given twice; `await` always gives two distinct functions.
    if (onFulfilled && onFulfilled === onRejected && 'status' in content) {
      throwUnusableContent();
    }

    return loadContent().then(onFulfilled, onRejected);
  };

  const wrapper = new Proxy(content, {
    // The target is the receiver so getters keep running against the content.
    get: (target, property) => {
      if (property === 'then') return then;

      return addedFields.has(property)
        ? addedFields.get(property)
        : Reflect.get(target, property, target);
    },
    set: (target, property, value) => {
      if (
        property === 'status' &&
        value === 'pending' &&
        THENABLE_STATE_FIELDS.some((field) => field in target)
      ) {
        throwUnusableContent();
      }

      if (property in target) return Reflect.set(target, property, value);

      addedFields.set(property, value);

      return true;
    },
  });

  if (!loadAwaitedContent) settledContentWrappers.set(content, wrapper);

  return wrapper as AwaitableContent<Content>;
};
