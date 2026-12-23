import {
  interpolateMessage,
  type MessageValues,
  parseTaggedMessage,
  resolveMessageNodeToString,
  shieldTagMarkup,
  type TaggedMessageToken,
} from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { isContentNode } from '@intlayer/types/nodeType';
import { configDefaultLocale, runtimeOptions } from './configuration';
import type {
  FormatXMLElementFn,
  InterpolationValues,
  MessageFormatter,
  MessageObject,
} from './types';

/** Reads the raw message (string, node or subtree) of an id for a locale. */
export type MessageLookup = (id: string, locale: string) => unknown;

/**
 * Whether a looked-up value can be rendered as a message: a string, an
 * interpreted callable, or an intlayer node (compiled runtime ICU) — not a
 * plain subtree.
 */
const isRenderableMessage = (message: unknown): boolean =>
  typeof message === 'string' ||
  typeof message === 'function' ||
  Array.isArray(message) ||
  isContentNode(message);

/**
 * Renders a tag tree through the tag functions of `values`, as
 * intl-messageformat does with `ignoreTag: false`: each function receives the
 * chunks of its tag. A tag without a function keeps only its content.
 */
const renderTaggedTokens = (
  tokens: TaggedMessageToken[],
  values: NonNullable<InterpolationValues>
): string[] =>
  tokens.map((token) => {
    if (typeof token === 'string') return token;

    const chunks = renderTaggedTokens(token.children, values);
    const renderTag = values[token.tag];

    return typeof renderTag === 'function'
      ? String((renderTag as FormatXMLElementFn<string>)(chunks))
      : chunks.join('');
  });

/**
 * Formats a resolved message string with tag functions when `init()` set
 * `ignoreTag: false` and the values hold one; otherwise tags stay literal
 * text, svelte-i18n's default.
 */
const formatTags = (
  resolveMessage: (values: MessageValues) => string,
  values: NonNullable<InterpolationValues>
): string => {
  const hasTagFunction = Object.values(values).some(
    (value) => typeof value === 'function'
  );

  if (runtimeOptions.ignoreTag !== false || !hasTagFunction) {
    return resolveMessage(values as MessageValues);
  }

  // Shielded: tags come from the message only, values render as text
  const message = resolveMessage(shieldTagMarkup(values) as MessageValues);

  return renderTaggedTokens(parseTaggedMessage(message), values).join('');
};

/**
 * Builds the `$_` function for the active locale on top of a lookup.
 *
 * Resolution follows svelte-i18n: the requested locale, then the
 * `fallbackLocale` from `init()`, then `handleMissingMessage`, then the
 * `default` message, then the id itself. Intlayer dictionaries arrive already
 * converted to nodes, so no message parser is involved here.
 *
 * @param activeLocale - The current `$locale` value.
 * @param lookup - Where messages are read from (registry, bound dictionary…).
 */
export const createMessageFormatter =
  (
    activeLocale: string | null | undefined,
    lookup: MessageLookup
  ): MessageFormatter =>
  (
    idOrMessage: string | MessageObject,
    options?: Omit<MessageObject, 'id'>
  ) => {
    const message: MessageObject =
      typeof idOrMessage === 'string'
        ? { ...options, id: idOrMessage }
        : { ...options, ...idOrMessage };

    const { id, values = {}, default: defaultMessage } = message;
    const targetLocale = message.locale ?? activeLocale ?? configDefaultLocale;
    const { fallbackLocale } = runtimeOptions;

    const candidateLocales =
      fallbackLocale && fallbackLocale !== targetLocale
        ? [targetLocale, fallbackLocale]
        : [targetLocale];

    for (const candidateLocale of candidateLocales) {
      const content = lookup(id, candidateLocale);

      if (isRenderableMessage(content)) {
        return formatTags(
          (resolvedValues) =>
            resolveMessageNodeToString(
              content,
              resolvedValues,
              candidateLocale as LocalesValues
            ),
          values
        );
      }
    }

    const handledMessage = runtimeOptions.handleMissingMessage?.({
      locale: targetLocale,
      id,
      defaultValue: defaultMessage,
    });
    if (typeof handledMessage === 'string') return handledMessage;

    return defaultMessage === undefined
      ? id
      : formatTags(
          (resolvedValues) =>
            interpolateMessage(
              defaultMessage,
              resolvedValues,
              targetLocale as LocalesValues
            ),
          values
        );
  };
