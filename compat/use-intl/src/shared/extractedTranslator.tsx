import {
  createMessageResolver,
  icuToIntlayerFormatter,
  type MessageValues,
  parseTaggedMessage,
  shieldTagMarkup,
} from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { ReactNode } from 'react';
import {
  renderMarkupTokens,
  renderRichTokens,
  splitRichValues,
} from './namespaceTranslator';

/** The source message of an extracted call, as a string or an object. */
type ExtractedMessage =
  | string
  | {
      message: string;
      values?: Record<string, unknown>;
      formats?: unknown;
      description?: string;
    };

/** Resolves ICU source messages. Only bundled by apps calling `useExtracted`. */
const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);

/** The message and values of `t('Hello {name}', values)` or `t({ message, values })`. */
const getMessageArguments = (
  messageOrParams: ExtractedMessage,
  values?: Record<string, unknown>
): { message: string; values: Record<string, unknown> | undefined } =>
  typeof messageOrParams === 'string'
    ? { message: messageOrParams, values }
    : { message: messageOrParams.message, values: messageOrParams.values };

/**
 * The translator `useExtracted` / `getExtracted` return: each call formats
 * its source message (ICU) with the given values for `locale`, the way
 * use-intl's uncompiled `useExtracted` does.
 *
 * @param locale - The locale numbers, dates and plurals are formatted for.
 */
export const createExtractedTranslator = (locale: LocalesValues) => {
  const formatMessage = (
    messageOrParams: ExtractedMessage,
    values?: Record<string, unknown>
  ): string => {
    const { message, values: messageValues } = getMessageArguments(
      messageOrParams,
      values
    );
    return resolveIcuMessage(
      message,
      (messageValues ?? {}) as MessageValues,
      locale
    );
  };

  return Object.assign(formatMessage, {
    /** Maps `<tag>chunks</tag>` through the renderers in `values`. */
    rich: (
      messageOrParams: ExtractedMessage,
      values?: Record<string, unknown>
    ): ReactNode => {
      const { message, values: messageValues } = getMessageArguments(
        messageOrParams,
        values
      );
      const { scalarValues, renderers } = splitRichValues(messageValues);
      return (
        <>
          {renderRichTokens(
            parseTaggedMessage(
              resolveIcuMessage(message, shieldTagMarkup(scalarValues), locale)
            ),
            renderers
          )}
        </>
      );
    },

    /** Maps `<tag>chunks</tag>` through the string renderers in `values`. */
    markup: (
      messageOrParams: ExtractedMessage,
      values?: Record<string, unknown>
    ): string => {
      const { message, values: messageValues } = getMessageArguments(
        messageOrParams,
        values
      );
      const { scalarValues, renderers } = splitRichValues(messageValues);
      return renderMarkupTokens(
        parseTaggedMessage(
          resolveIcuMessage(message, shieldTagMarkup(scalarValues), locale)
        ),
        renderers
      );
    },

    /** Always `true`: the source message is its own fallback. */
    has: (_message: ExtractedMessage): boolean => true,
  });
};

export type ExtractedTranslator = ReturnType<typeof createExtractedTranslator>;
