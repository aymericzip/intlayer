import {
  createMessageResolver,
  icuToIntlayerFormatter,
  type MessageValues,
} from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { IntlError, IntlErrorCode } from '../core/errors';

/** Resolves ICU messages; only bundled by code importing `format-message`. */
const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);

/** The options use-intl passes to its message formatter. */
type FormatMessageOptions = { locale: string; [option: string]: unknown };

/** use-intl's message formatter: `(key, message, values, options)`. */
export type FormatMessage = ((
  key: string,
  message: unknown,
  values: Record<string, unknown> | undefined,
  options: FormatMessageOptions
) => string) & { raw: boolean };

/**
 * Creates use-intl's `formatMessage`: formats a string ICU message with its
 * values for `options.locale`.
 *
 * @param supportsRaw - Whether `t.raw()` is allowed with this formatter.
 * @throws `INVALID_MESSAGE` for an array, `INSUFFICIENT_PATH` for an object.
 */
export const createFormatMessage = (supportsRaw: boolean): FormatMessage =>
  Object.assign(
    (
      key: string,
      message: unknown,
      values: Record<string, unknown> | undefined,
      options: FormatMessageOptions
    ): string => {
      if (Array.isArray(message)) {
        throw new IntlError(
          IntlErrorCode.INVALID_MESSAGE,
          `Message at \`${key}\` resolved to an array, but only strings are supported. Precompiled messages are not used with intlayer: dictionaries are converted at build time.`
        );
      }
      if (typeof message === 'object' && message !== null) {
        throw new IntlError(
          IntlErrorCode.INSUFFICIENT_PATH,
          `Message at \`${key}\` resolved to \`object\`, but only strings are supported. Use a \`.\` to retrieve nested messages.`
        );
      }

      return resolveIcuMessage(
        String(message),
        (values ?? {}) as MessageValues,
        options.locale as LocalesValues
      );
    },
    { raw: supportsRaw }
  );
